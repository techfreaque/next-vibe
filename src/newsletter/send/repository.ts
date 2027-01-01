/**
 * The newsletter job. Each run mails the next few readers of the
 * newsletters a person released in `newsletter-write`, and nothing else. It
 * keeps to the pace in pace.ts and stops a newsletter whose bounces or
 * complaints are too high.
 */

import "server-only";

import { and, eq, inArray, isNotNull, isNull, lte, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { withRunLock } from "next-vibe/database/run-lock";
import { emailCampaigns, leads } from "next-vibe/identity/lead/db";
import { EmailCampaignStage, LeadStatus } from "next-vibe/identity/lead/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { BurstAlertMail } from "@/credits/anti-farming/burst-alert-mail";
import { scopedTranslation as emailCampaignsTranslation } from "@/leads/campaigns/email-campaigns/i18n";
import { EmailCampaignsRepository } from "@/leads/campaigns/email-campaigns/repository";
import {
  campaignSchedulerService,
  normalizeEmail,
} from "@/leads/campaigns/emails/services/scheduler";
import { CampaignType } from "@/messenger/accounts/enum";
import { MessageStatus } from "@/messenger/messages/enum";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";
import { SmtpRepository } from "@/messenger/providers/email/smtp-client/repository";
import { PLATFORM_SENDER } from "@/messenger/system-mailbox/platform-send";

import type { ReaderGroup } from "../write/reader-group";
import type {
  NewsletterSendRequestOutput,
  NewsletterSendResponseOutput,
} from "./definition";
import {
  type EditionState,
  loadEditionState,
  loadNewsletterSendTimes,
} from "./edition-mail";
import type { NewsletterSendT } from "./i18n";
import {
  mailsDue,
  openNow,
  planSending,
  type SendingLimits,
  sendingLimits,
} from "./pace";
import { loadReaderGroups } from "./reader-groups";

const HOUR = 60 * 60_000;

interface WaitingMail {
  id: string;
  leadId: string;
  editionId: string;
  subject: string;
  key: string;
  country: string | null;
}

/** Mails of released newsletters that still wait, without suppressed readers. */
async function loadWaitingMails(): Promise<WaitingMail[]> {
  const editionId = sql<string>`${emailCampaigns.metadata}->>'newsletterEditionId'`;
  const rows = await db
    .select({
      id: emailCampaigns.id,
      leadId: emailCampaigns.leadId,
      editionId,
      subject: emailCampaigns.subject,
      address: sql<string>`coalesce(${emailCampaigns.metadata}->>'newsletterRecipient', ${leads.email})`,
      visitedFrom: leads.geoCountry,
      chosen: leads.country,
      status: leads.status,
    })
    .from(emailCampaigns)
    .innerJoin(leads, eq(emailCampaigns.leadId, leads.id))
    .where(
      and(
        eq(emailCampaigns.campaignType, CampaignType.NEWSLETTER),
        eq(emailCampaigns.status, MessageStatus.PENDING),
        isNull(emailCampaigns.sentAt),
        lte(emailCampaigns.scheduledAt, new Date()),
        isNotNull(editionId),
        isNotNull(leads.email),
      ),
    );
  const suppressed: string[] = [
    LeadStatus.BOUNCED,
    LeadStatus.UNSUBSCRIBED,
    LeadStatus.INVALID,
  ];
  return rows.flatMap(({ address, visitedFrom, chosen, status, ...row }) =>
    suppressed.includes(status)
      ? []
      : [
          {
            ...row,
            key: normalizeEmail(address),
            country: visitedFrom ?? (chosen === "GLOBAL" ? null : chosen),
          },
        ],
  );
}

export function isOverLimit(
  state: Pick<EditionState, "sent" | "bounced" | "complained">,
  limits: Pick<
    NewsletterSendRequestOutput,
    "checkAfter" | "maxBouncePercent" | "maxComplaintPercent"
  >,
): boolean {
  return (
    state.sent >= limits.checkAfter &&
    ((state.bounced / state.sent) * 100 > limits.maxBouncePercent ||
      (state.complained / state.sent) * 100 > limits.maxComplaintPercent)
  );
}

export class NewsletterSendRepository {
  static async run(
    data: NewsletterSendRequestOutput,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: NewsletterSendT,
  ): Promise<ResponseType<NewsletterSendResponseOutput>> {
    try {
      const now = new Date();
      const [mails, groupOf] = await Promise.all([
        loadWaitingMails(),
        loadReaderGroups(),
      ]);
      const states = new Map<string, EditionState>();
      const paused: string[] = [];
      for (const editionId of new Set(mails.map((mail) => mail.editionId))) {
        const state = await loadEditionState(editionId);
        states.set(editionId, state);
        if (isOverLimit(state, data)) {
          const subject =
            mails.find((mail) => mail.editionId === editionId)?.subject ?? "";
          paused.push(subject);
          if (!data.dryRun) {
            await this.reportPause(
              editionId,
              subject,
              state,
              locale,
              logger,
              t,
            );
          }
        }
      }
      const running = [...states].filter(
        ([, state]) => !isOverLimit(state, data),
      );
      const runningIds = new Set(running.map(([id]) => id));
      const waiting = mails.flatMap((mail) => {
        const group = groupOf(mail.key);
        return group && runningIds.has(mail.editionId)
          ? [{ ...mail, group }]
          : [];
      });
      // Several newsletters share one pace. The newest decides how fast: its
      // first hour is the careful one.
      const startedAt = running.some(([, { startedAt: at }]) => !at)
        ? now
        : new Date(
            Math.max(
              ...running.map(([, { startedAt: at }]) => at?.getTime() ?? 0),
            ),
          );

      const { perHour } = await SmtpRepository.bulkCapacityFor(
        CampaignType.NEWSLETTER,
      );
      const limits = sendingLimits(data, perHour);
      if (data.dryRun) {
        return success({
          sent: 0,
          waiting: waiting.length,
          paused: paused.join(", ") || undefined,
          plan: await this.plan(waiting, now, startedAt, limits),
        });
      }

      // A reader who was blocked after the release never gets the mail.
      const refused = mails.filter((mail) => !groupOf(mail.key));
      if (refused.length) {
        await db
          .update(emailCampaigns)
          .set({
            status: MessageStatus.FAILED,
            error: "newsletter:blocked_or_disputed",
            updatedAt: now,
          })
          .where(
            and(
              inArray(
                emailCampaigns.id,
                refused.map(({ id }) => id),
              ),
              eq(emailCampaigns.status, MessageStatus.PENDING),
            ),
          );
      }

      // One run at a time over all servers: the next one counts its mails.
      const batch = await withRunLock("newsletter-send", async () => {
        const at = new Date();
        const [sent, { room }] = await Promise.all([
          loadNewsletterSendTimes(new Date(at.getTime() - HOUR)),
          SmtpRepository.bulkCapacityFor(CampaignType.NEWSLETTER),
        ]);
        const quota = Math.min(room, mailsDue(startedAt, sent, at, limits));
        const ids = openNow(waiting, at)
          .slice(0, quota)
          .map(({ id }) => id);
        return ids.length
          ? EmailCampaignsRepository.processStage(
              EmailCampaignStage.INITIAL,
              { batchSize: ids.length, dryRun: false, campaignIds: ids },
              emailCampaignsTranslation.scopedT(locale).t,
              logger,
            )
          : undefined;
      });
      if (!batch) {
        return success({
          sent: 0,
          waiting: waiting.length,
          paused: paused.join(", ") || undefined,
          plan: [],
        });
      }
      if (!batch.success) {
        return batch;
      }
      return success({
        sent: batch.data.emailsSent,
        waiting: waiting.length - batch.data.emailsSent,
        paused: paused.join(", ") || undefined,
        plan: [],
      });
    } catch (error) {
      logger.error("newsletter.send.failed", parseError(error));
      return fail({
        message: t("failed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async plan(
    waiting: (WaitingMail & { group: ReaderGroup })[],
    now: Date,
    startedAt: Date,
    limits: SendingLimits,
  ): Promise<NewsletterSendResponseOutput["plan"]> {
    const locales = new Map(
      waiting.length
        ? (await campaignSchedulerService.getConsentedNewsletterAudience()).map(
            ({ key, locale }) => [key, locale],
          )
        : [],
    );
    const readers = waiting.flatMap(({ key, country, group }) => {
      const locale = locales.get(key);
      return locale
        ? [
            {
              country,
              group,
              count: 1,
              language: getLanguageFromLocale(locale),
            },
          ]
        : [];
    });
    const buckets = new Map<string, (typeof readers)[number]>();
    for (const reader of readers) {
      const id = `${reader.country}:${reader.group}:${reader.language}`;
      const bucket = buckets.get(id);
      if (bucket) {
        bucket.count++;
      } else {
        buckets.set(id, reader);
      }
    }
    const first = startedAt.getTime() === now.getTime();
    return planSending(
      [...buckets.values()],
      now,
      limits,
      first ? undefined : startedAt,
      await loadNewsletterSendTimes(new Date(now.getTime() - HOUR)),
    ).map(({ hour, counts }) => ({
      hour: hour.toISOString().slice(0, 16),
      ...counts,
      total: counts.active + counts.churned + counts.never,
    }));
  }

  /** One mail per stopped newsletter, however often the job meets it. */
  private static async reportPause(
    editionId: string,
    subject: string,
    state: EditionState,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: NewsletterSendT,
  ): Promise<void> {
    const text = t("pausedMail", {
      subject,
      sent: state.sent,
      bounced: state.bounced,
      complained: state.complained,
    });
    logger.warn("newsletter.send.paused", { editionId, ...state });
    await EmailSendingRepository.sendEmail(
      {
        jsx: BurstAlertMail({ subject: t("pausedTitle"), body: text, locale }),
        text,
        writtenText: true,
        subject: t("pausedTitle"),
        templateId: "newsletter-paused",
        toEmail: PLATFORM_SENDER,
        toName: "",
        locale,
        campaignType: CampaignType.SYSTEM,
        onceKey: `newsletter-paused:${editionId}`,
      },
      logger,
      locale,
    );
  }
}
