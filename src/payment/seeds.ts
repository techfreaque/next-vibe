/**
 * Payment Seeds
 * Production: replays referral commissions of renewals paid before renewals
 * were recorded (renewal/backfill.ts) and refunds logged before refunds were
 * stored (refund/backfill.ts). Idempotent, a no-op once done.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

export async function dev(
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<void> {
  const { seedDemoDocuments } = await import("./demo-documents");
  await seedDemoDocuments(logger, locale);
  const { seedDemoHistory } = await import("./demo-history");
  await seedDemoHistory(logger);
}

export async function prod(
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<void> {
  try {
    const { backfillPaidRenewals } = await import("./renewal/backfill");
    const result = await backfillPaidRenewals(logger, locale, "referred");
    if (result.replayed > 0) {
      logger.info("Payment seeds: missed renewal commissions booked", {
        replayed: result.replayed,
        confirmed: result.confirmed,
      });
    }
  } catch (error) {
    logger.error("Payment production seeds failed", parseError(error));
  }
  try {
    const { backfillRefundsFromWebhooks } = await import("./refund/backfill");
    const refunds = await backfillRefundsFromWebhooks(logger, locale);
    if (
      refunds.recorded > 0 ||
      refunds.updated > 0 ||
      refunds.recoveredPayments > 0
    ) {
      logger.info("Payment seeds: logged refunds recorded", { ...refunds });
    }
  } catch (error) {
    logger.error("Payment refund backfill failed", parseError(error));
  }
}

// After users (100) and subscriptions (45): replays need both
export const priority = 10;
