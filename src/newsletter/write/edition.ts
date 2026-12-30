import "server-only";

import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  getLanguageAndCountryFromLocale,
  getLanguageFromLocale,
} from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { emailCampaigns, leads } from "next-vibe/identity/lead/db";
import {
  EmailCampaignStage,
  EmailJourneyVariant,
  LeadSource,
  LeadStatus,
} from "next-vibe/identity/lead/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  campaignSchedulerService,
  normalizeEmail,
} from "@/leads/campaigns/emails/services/scheduler";
import { CampaignType } from "@/messenger/accounts/enum";
import { newsletterCampaigns } from "@/newsletter/db";

import type { NewsletterTestInput, NewsletterTestOutput } from "./definition";
import { scopedTranslation } from "./i18n";
import {
  hasVersionFor,
  mailLinks,
  type MailVersion,
  readNewsletterText,
} from "./mail-text";

/**
 * The texts of a newsletter, or why they cannot go out: headings that miss a
 * reader group, or a link to a model that does not exist.
 */
export function checkNewsletterText(
  data: Pick<NewsletterTestInput, "subject" | "body">,
  locale: CountryLanguage,
): ResponseType<MailVersion[]> {
  const { t } = scopedTranslation.scopedT(locale);
  const text = readNewsletterText(data.subject, data.body);
  if (!text.ok) {
    return fail({
      message: t("textIncomplete"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  const models: string[] = Object.values(ChatModelId);
  for (const link of text.versions.flatMap((entry) => mailLinks(entry.text))) {
    const model = new URL(link, coreEnv.NEXT_PUBLIC_APP_URL).searchParams.get(
      "model",
    );
    if (model !== null && !models.includes(model)) {
      return fail({
        message: t("linkModelUnknown", { model }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
  }
  return success(text.versions);
}

export async function prepareNewsletterEdition(
  data: NewsletterTestInput,
  confirmation: NonNullable<NewsletterTestInput["confirmation"]>,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<ResponseType<NewsletterTestOutput>> {
  const { t } = scopedTranslation.scopedT(locale);
  const { editionId, emails, language, recipientCount } = confirmation;
  const receipt = success({
    sentSubject: data.subject,
    queuedCount: recipientCount,
    queuedEditionId: editionId,
    captured: false,
  });
  const changed = fail({
    message: t("audienceChanged"),
    errorType: ErrorResponseTypes.CONFLICT,
  });

  const text = checkNewsletterText(data, locale);
  if (!text.success) {
    return text;
  }

  try {
    const selected = emails ? new Set(emails.map(normalizeEmail)) : null;
    const audience = (
      await campaignSchedulerService.getConsentedNewsletterAudience()
    ).filter(
      (recipient) =>
        (!selected || selected.has(recipient.key)) &&
        hasVersionFor(text.data, getLanguageFromLocale(recipient.locale)) &&
        (!language || getLanguageFromLocale(recipient.locale) === language),
    );
    return await db.transaction(async (tx) => {
      const now = new Date();
      const [issue] = await tx
        .insert(newsletterCampaigns)
        .values({
          id: editionId,
          name: data.subject,
          subject: data.subject,
          content: data.body,
          scheduledFor: now,
          recipientCount: String(recipientCount),
        })
        .onConflictDoNothing()
        .returning({ id: newsletterCampaigns.id });

      if (!issue) {
        const [existing] = await tx
          .select({ id: newsletterCampaigns.id })
          .from(newsletterCampaigns)
          .where(
            and(
              eq(newsletterCampaigns.id, editionId),
              isNull(newsletterCampaigns.companyId),
              eq(newsletterCampaigns.subject, data.subject),
              eq(newsletterCampaigns.content, data.body),
            ),
          )
          .for("update")
          .limit(1);
        if (!existing) {
          return changed;
        }
      }
      // The same newsletter can be released again for another language. Who
      // already has it, or waits for it, is not queued a second time.
      const known = new Set(
        issue
          ? []
          : (
              await tx
                .select({
                  address: sql<string>`lower(btrim(${emailCampaigns.metadata}->>'newsletterRecipient'))`,
                })
                .from(emailCampaigns)
                .where(
                  sql`${emailCampaigns.metadata}->>'newsletterEditionId' = ${editionId}`,
                )
            ).map(({ address }) => address),
      );
      if (audience.length && audience.every(({ key }) => known.has(key))) {
        return receipt;
      }

      if (
        audience.length !== recipientCount ||
        (selected && audience.length !== selected.size)
      ) {
        if (issue) {
          await tx
            .delete(newsletterCampaigns)
            .where(eq(newsletterCampaigns.id, editionId));
        }
        return changed;
      }

      // Freeze the selected addresses. Send-time consent is checked by the dispatcher.
      const queued = audience.filter(({ key }) => !known.has(key));
      for (let offset = 0; offset < queued.length; offset += 500) {
        const batch = queued.slice(offset, offset + 500);
        const addresses = batch.map(({ key }) => key);
        const normalized = sql<string>`lower(btrim(${leads.email}))`;
        const selectLeads = async (): Promise<{ key: string; id: string }[]> =>
          tx
            .selectDistinctOn([normalized], {
              key: normalized,
              id: leads.id,
            })
            .from(leads)
            .where(inArray(normalized, addresses))
            .orderBy(normalized, leads.createdAt, leads.id);
        const found = new Map(
          (await selectLeads()).map(({ key, id }) => [key, id]),
        );
        const missing = batch.filter(({ key }) => !found.has(key));
        if (missing.length) {
          await tx
            .insert(leads)
            .values(
              missing.map((recipient) => ({
                email: normalizeEmail(recipient.email),
                businessName: "",
                ...getLanguageAndCountryFromLocale(recipient.locale),
                source: LeadSource.WEBSITE,
                status: LeadStatus.NEWSLETTER_SUBSCRIBER,
              })),
            )
            .onConflictDoNothing();
          for (const { key, id } of await selectLeads()) {
            found.set(key, id);
          }
        }
        const rows = batch.flatMap(({ key, email }) => {
          const leadId = found.get(key);
          return leadId
            ? [
                {
                  leadId,
                  campaignType: CampaignType.NEWSLETTER,
                  journeyVariant: EmailJourneyVariant.NEWSLETTER_NOV_2026,
                  stage: EmailCampaignStage.INITIAL,
                  subject: data.subject,
                  templateName: "written-newsletter",
                  scheduledAt: now,
                  metadata: {
                    newsletterEditionId: editionId,
                    newsletterRecipient: email,
                  },
                },
              ]
            : [];
        });
        if (rows.length !== batch.length) {
          // A lost lead would make the confirmation overstate the size of the queue.
          tx.rollback();
        }
        await tx.insert(emailCampaigns).values(rows);
      }

      if (!issue) {
        await tx
          .update(newsletterCampaigns)
          .set({
            recipientCount: String(known.size + queued.length),
            updatedAt: now,
          })
          .where(eq(newsletterCampaigns.id, editionId));
      }
      return receipt;
    });
  } catch (error) {
    logger.error("newsletter.edition.queue_failed", parseError(error));
    return fail({
      message: t("queueFailed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
