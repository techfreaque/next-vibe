import "server-only";

import { sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { countFigure, wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import type { EndpointLogger } from "next-vibe/logger/types";
import { formatQuantity } from "next-vibe/unified-ui/_shared/format-money";

import { queryPartnerBalances } from "../analytics/queries";
import { REFERRAL_CONFIG } from "../config";
import { REFERRAL_EARNING_CURRENCY, referralEarnings } from "../db";
import { REFERRAL_EARNINGS_LIST_ALIAS } from "../earnings/list/constants";
import { ReferralEarningStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import type {
  ReferralFiguresRequestOutput,
  ReferralFiguresResponseOutput,
} from "./definition";

interface PartnerTotals {
  signups: number;
  revenueCents: number;
  measuredPurchases: number;
  purchases: number;
  earnedCredits: number;
  availableCredits: number;
}

export class ReferralFiguresRepository {
  static async totals(userId: string): Promise<PartnerTotals> {
    // A purchase can produce more than one earning for an upstream partner.
    // Its original USD base is recorded on the earning, independently of its
    // commission rate. Legacy credit bases cannot establish purchase revenue.
    const [{ rows }, balances] = await Promise.all([
      db.execute<{
        revenue_cents: number;
        measured_purchases: number;
        total_purchases: number;
        earned_credits: number;
      }>(sql`
          WITH purchases AS (
            SELECT
              MAX(${referralEarnings.baseAmountUsdCents}) AS usd_cents,
              SUM(${referralEarnings.amountCents})
                FILTER (WHERE ${referralEarnings.currency} = ${REFERRAL_EARNING_CURRENCY}) AS earned
            FROM ${referralEarnings}
            WHERE ${referralEarnings.earnerUserId} = ${userId}
              AND ${referralEarnings.status} <> ${ReferralEarningStatus.CANCELED}
            GROUP BY ${referralEarnings.transactionId}
          )
          SELECT COALESCE(SUM(usd_cents), 0)::float8 AS revenue_cents,
            COUNT(usd_cents)::int AS measured_purchases,
            COUNT(*)::int AS total_purchases,
            COALESCE(SUM(earned), 0)::float8 AS earned_credits
          FROM purchases
        `),
      queryPartnerBalances([userId]),
    ]);
    const [totals] = rows;
    const balance = balances.get(userId);
    return {
      signups: balance?.referredUsers ?? 0,
      revenueCents: totals?.revenue_cents ?? 0,
      measuredPurchases: totals?.measured_purchases ?? 0,
      purchases: totals?.total_purchases ?? 0,
      earnedCredits: totals?.earned_credits ?? 0,
      availableCredits: Math.max(0, balance?.freeCents ?? 0),
    };
  }

  static async read(
    userId: string,
    data: ReferralFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ReferralFiguresResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const wants = (name: keyof ReferralFiguresResponseOutput): boolean =>
      wantsFigure(data.figures, name);
    try {
      const totals = await this.totals(userId);
      const { measuredPurchases, purchases, availableCredits } = totals;
      const known = measuredPurchases > 0 || purchases === 0;
      return success({
        signups: wants("signups")
          ? countFigure(totals.signups, {
              better: "higher",
              note: t("stats.fields.totalSignupsDescription"),
              link: {
                tool: "referral_codes_list_GET",
                label: t("stats.widget.openCodes"),
              },
            })
          : undefined,
        purchaseValue: wants("purchaseValue")
          ? {
              kind: "scalar",
              unit: {
                kind: "money",
                currency: "USD",
                precision: 2,
                scale: "minor",
              },
              // Purchases without a recorded amount are unknown, not zero.
              current: known
                ? { value: totals.revenueCents, state: "ready" }
                : { value: null, state: "missing" },
              baseline: null,
              better: "higher",
              note: purchases
                ? t("stats.widget.revenueCoverage", {
                    measured: formatQuantity(measuredPurchases, locale),
                    total: formatQuantity(purchases, locale),
                  })
                : t("stats.fields.totalRevenueDescription"),
            }
          : undefined,
        earned: wants("earned")
          ? countFigure(totals.earnedCredits, {
              better: "higher",
              note: t("stats.fields.totalEarnedDescription"),
              link: {
                tool: REFERRAL_EARNINGS_LIST_ALIAS,
                label: t("stats.fields.totalEarned"),
              },
            })
          : undefined,
        available: wants("available")
          ? countFigure(availableCredits, {
              note:
                availableCredits >= REFERRAL_CONFIG.MIN_PAYOUT_CENTS
                  ? t("stats.fields.availableBalanceDescription")
                  : t("stats.fields.availableBalanceDescriptionLow", {
                      minPayout: formatQuantity(
                        REFERRAL_CONFIG.MIN_PAYOUT_CENTS,
                        locale,
                      ),
                    }),
              link: {
                tool: "referral_payout_GET",
                label: t("stats.fields.availableBalance"),
              },
            })
          : undefined,
      });
    } catch (error) {
      logger.error("Failed to read referral figures", parseError(error));
      return fail({
        message: t("errors.serverError.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
