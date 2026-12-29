import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  campaignSchedulerService,
  normalizeEmail,
} from "@/leads/campaigns/emails/services/scheduler";

import type {
  NewsletterRecipientsInput,
  NewsletterRecipientsOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export async function listNewsletterRecipients(
  data: NewsletterRecipientsInput,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<ResponseType<NewsletterRecipientsOutput>> {
  try {
    const audience =
      await campaignSchedulerService.getConsentedNewsletterAudience();
    const search = normalizeEmail(data.search);
    const matching = audience.filter(({ key }) => key.includes(search));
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
      audience: audience.length,
      paginationInfo: { totalCount: matching.length, pageCount },
      recipients: matching
        .toSorted((a, b) => a.key.localeCompare(b.key))
        .slice(offset, offset + limit)
        .map(({ email, locale: recipientLocale }) => ({
          email,
          language: getLanguageFromLocale(recipientLocale),
        })),
    });
  } catch (error) {
    logger.error("newsletter.recipients.failed", parseError(error));
    return fail({
      message: scopedTranslation.scopedT(locale).t("failed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
