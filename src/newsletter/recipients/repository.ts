import "server-only";

import { and, eq, isNotNull, sql } from "drizzle-orm";
import type {
  CountryLanguage,
  Languages,
} from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import {
  campaignSchedulerService,
  normalizeEmail,
} from "@/leads/campaigns/emails/services/scheduler";

import { newsletterSubscriptions } from "../db";
import { NewsletterSubscriptionStatus } from "../enum";
import { readNewsletterScope } from "../scope";
import type {
  NewsletterReaderPreferenceInput,
  NewsletterReaderPreferenceOutput,
  NewsletterRecipientsInput,
  NewsletterRecipientsOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export async function listNewsletterRecipients(
  data: NewsletterRecipientsInput,
  user: JwtPrivatePayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<ResponseType<NewsletterRecipientsOutput>> {
  try {
    const scope = await readNewsletterScope(
      data.platformNewsletter ? undefined : data.companyId,
      user,
      locale,
      logger,
      scopedTranslation.scopedT(locale).t("failed"),
    );
    if (!scope.success) {
      return scope;
    }
    const audience = scope.data
      ? (
          await db
            .select({
              email: newsletterSubscriptions.email,
              language: newsletterSubscriptions.language,
            })
            .from(newsletterSubscriptions)
            .where(
              and(
                eq(newsletterSubscriptions.companyId, scope.data.id),
                eq(
                  newsletterSubscriptions.status,
                  NewsletterSubscriptionStatus.SUBSCRIBED,
                ),
                eq(newsletterSubscriptions.marketingConsent, true),
                isNotNull(newsletterSubscriptions.confirmedAt),
              ),
            )
        ).map(({ email, language }) => ({
          email,
          key: normalizeEmail(email),
          language: language ?? getLanguageFromLocale(locale),
        }))
      : (await campaignSchedulerService.getConsentedNewsletterAudience()).map(
          (recipient) => ({
            ...recipient,
            language: getLanguageFromLocale(recipient.locale),
          }),
        );
    const search = normalizeEmail(data.search);
    const counts = new Map<Languages, number>();
    const selected = audience.flatMap((recipient) => {
      const { language } = recipient;
      counts.set(language, (counts.get(language) ?? 0) + 1);
      return !data.language || language === data.language
        ? [{ ...recipient, language }]
        : [];
    });
    const matching = selected.filter(({ key }) => key.includes(search));
    const limit = Math.max(
      1,
      Math.min(100, Math.trunc(data.paginationInfo?.limit ?? 50)),
    );
    const pageCount = Math.max(1, Math.ceil(matching.length / limit));
    const page = Math.max(
      1,
      Math.min(pageCount, Math.trunc(data.paginationInfo?.page ?? 1)),
    );
    const offset = (page - 1) * limit;
    return success({
      sender: scope.data
        ? { name: scope.data.name, email: scope.data.email }
        : undefined,
      audience: selected.length,
      byLanguage: [...counts].map(([language, count]) => ({ language, count })),
      paginationInfo: { totalCount: matching.length, pageCount },
      recipients: matching
        .toSorted((a, b) => a.key.localeCompare(b.key))
        .slice(offset, offset + limit)
        .map(({ email, language }) => ({ email, language })),
    });
  } catch (error) {
    logger.error("newsletter.recipients.failed", parseError(error));
    return fail({
      message: scopedTranslation.scopedT(locale).t("failed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}

export async function saveReaderPreference(
  data: NewsletterReaderPreferenceInput,
  user: JwtPrivatePayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<ResponseType<NewsletterReaderPreferenceOutput>> {
  const { t } = scopedTranslation.scopedT(locale);
  const companyId = data.companyId;
  if (!companyId) {
    return fail({
      message: t("companyRequired"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  const access = await CompanyAuthRepository.requireMember(
    user.id,
    companyId,
    CompanyMemberRole.MEMBER,
    logger,
    locale,
  );
  if (!access.success) {
    return access;
  }
  const email = normalizeEmail(data.email);
  const now = new Date();
  const preference = {
    marketingConsent: data.consent,
    status: data.consent
      ? NewsletterSubscriptionStatus.SUBSCRIBED
      : NewsletterSubscriptionStatus.UNSUBSCRIBED,
    confirmedAt: data.consent ? now : null,
    unsubscribedDate: data.consent ? null : now,
    updatedAt: now,
  };
  try {
    // Older runtimes can read any subscription by email while global uniqueness exists.
    const { rows } = await db.execute<{ ready: boolean }>(sql`
      SELECT to_regclass('public.newsletter_subscriptions_email_unique') IS NULL AS ready
    `);
    if (!rows[0]?.ready) {
      return fail({
        message: t("companyReadersUnavailable"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    await db.transaction(async (tx) => {
      const [added] = await tx
        .insert(newsletterSubscriptions)
        .values({
          companyId,
          email,
          language: getLanguageFromLocale(locale),
          source: "company",
          ...preference,
        })
        .onConflictDoNothing()
        .returning({ id: newsletterSubscriptions.id });
      if (!added) {
        await tx
          .update(newsletterSubscriptions)
          .set(preference)
          .where(
            and(
              eq(newsletterSubscriptions.companyId, companyId),
              eq(sql`lower(btrim(${newsletterSubscriptions.email}))`, email),
            ),
          );
      }
    });
    return success({ savedEmail: email });
  } catch (error) {
    logger.error("newsletter.reader.save_failed", parseError(error));
    return fail({
      message: t("failed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
