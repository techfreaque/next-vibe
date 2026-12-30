import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation as conversionTranslation } from "@/leads/growth/conversion-mail/i18n";

import { newsletterSubscriptions, platformNewsletterSubscription } from "./db";

export async function readNewsletterOperatorFacts(
  email: string,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<{
  source?: { label: string; value: string };
  confirmed?: boolean;
  unsubscribedAt?: Date;
}> {
  try {
    const [row] = await db
      .select({
        source: newsletterSubscriptions.source,
        confirmedAt: newsletterSubscriptions.confirmedAt,
        unsubscribedAt: newsletterSubscriptions.unsubscribedDate,
      })
      .from(newsletterSubscriptions)
      .where(
        and(
          platformNewsletterSubscription,
          eq(newsletterSubscriptions.email, email),
        ),
      )
      .limit(1);
    const { t } = conversionTranslation.scopedT(locale);
    return {
      confirmed: row ? row.confirmedAt !== null : undefined,
      unsubscribedAt: row?.unsubscribedAt ?? undefined,
      source:
        row?.source === "website"
          ? { label: t("section.source"), value: t("sourceKind.website") }
          : undefined,
    };
  } catch (error) {
    logger.error("Could not read newsletter notice facts", parseError(error));
    return {};
  }
}
