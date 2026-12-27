/**
 * Checkout Health - Repository
 * Compare the post-payment streak with the corresponding hours of the
 * previous four weeks. Count only real checkout rows for each provider.
 */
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
import type { EndpointLogger } from "next-vibe/logger/types";
import type { QueryResultRow } from "pg";

import type { AlertCandidate } from "@/finance/logic";
import { FinanceRepository } from "@/finance/repository";

import {
  paidStatusSql,
  paymentKindSql,
  REPORTABLE_PAYMENT_SQL,
  utcTs,
} from "../analytics/money-sql";
import { paymentTransactions, paymentWebhooks } from "../db";
import {
  CheckoutMode,
  PaymentProvider,
  type PaymentProviderValue,
  PaymentStatus,
} from "../enum";
import type {
  PaymentCheckoutHealthRequestOutput,
  PaymentCheckoutHealthResponseOutput,
} from "./definition";
import type { PaymentCheckoutHealthT } from "./i18n";
import { CHECKOUT_HEALTH, detectCheckoutStall, hoursSince } from "./logic";

interface ProviderCheckoutHealth extends QueryResultRow {
  provider: typeof PaymentProviderValue;
  last_paid_ms: number | null;
  opened: number;
  paid: number;
  streak_opened: number;
  streak_buyers: number;
  baseline_buyers: number;
  baseline_paid_buyers: number;
  bank_decline_codes: string[];
}

async function readCheckoutHealth(
  now: Date,
): Promise<ProviderCheckoutHealth[]> {
  const { windowHours, maturityMinutes, baselineDays } = CHECKOUT_HEALTH;
  const result = await db.execute<ProviderCheckoutHealth>(sql`
    WITH checkout AS MATERIALIZED (
      SELECT pt.id, pt.user_id, pt.provider, pt.provider_session_id, pt.created_at,
        CASE
          WHEN NOT (${paidStatusSql("pt")}) THEN NULL
          WHEN pg_input_is_valid(receipt.paid_at, 'timestamptz')
            THEN receipt.paid_at::timestamptz AT TIME ZONE 'UTC'
          WHEN pt.status = ${PaymentStatus.REFUNDED} THEN pt.created_at
          ELSE pt.updated_at
        END AS paid_at
      FROM ${paymentTransactions} pt
      LEFT JOIN ${paymentWebhooks} w ON pt.provider = ${PaymentProvider.WHOP}
        AND ${paidStatusSql("pt")}
        AND w.provider_event_id = 'whop_payment_' || pt.provider_payment_intent_id
        AND w.event_type = 'checkout.session.completed'
      LEFT JOIN LATERAL (
        SELECT CASE
          WHEN jsonb_typeof(w.data) = 'object' THEN w.data #>> '{data,paid_at}'
          WHEN jsonb_typeof(w.data) = 'string' AND pg_input_is_valid(w.data #>> '{}', 'jsonb')
            THEN (w.data #>> '{}')::jsonb #>> '{data,paid_at}'
        END AS paid_at
      ) receipt ON true
      WHERE ${REPORTABLE_PAYMENT_SQL}
        AND pt.mode <> ${CheckoutMode.SETUP} AND ${paymentKindSql("pt")} <> 'renewal'
        AND pt.provider_session_id IS NOT NULL
        AND NOT (pt.provider = ${PaymentProvider.WHOP} AND starts_with(pt.provider_session_id, 'pay_'))
        AND pt.created_at <= ${utcTs(now)}
    ), provider_totals AS (
      SELECT provider,
        max(paid_at) FILTER (WHERE paid_at <= ${utcTs(now)}) AS last_paid_at,
        count(*) FILTER (WHERE created_at >= ${utcTs(now)} - ${windowHours} * interval '1 hour')::int AS opened,
        count(*) FILTER (WHERE paid_at BETWEEN ${utcTs(now)} - ${windowHours} * interval '1 hour' AND ${utcTs(now)})::int AS paid
      FROM checkout GROUP BY provider
    ), windows AS (
      SELECT provider, day,
        greatest(last_paid_at, ${utcTs(now)} - ${windowHours} * interval '1 hour') - day * interval '1 day' AS starts_at,
        ${utcTs(now)} - ${maturityMinutes} * interval '1 minute' - day * interval '1 day' AS ends_at
      FROM provider_totals CROSS JOIN generate_series(0, ${baselineDays}) AS day
    ), buyer_windows AS (
      SELECT w.provider, w.day, count(*)::int AS opened,
        bool_or(c.paid_at <= c.created_at + ${maturityMinutes} * interval '1 minute') AS paid
      FROM windows w JOIN checkout c ON c.provider = w.provider
        AND c.created_at > w.starts_at AND c.created_at <= w.ends_at
      GROUP BY w.provider, w.day, coalesce(c.user_id, c.id)
    ), cohorts AS (
      SELECT provider,
        coalesce(sum(opened) FILTER (WHERE day = 0), 0)::int AS streak_opened,
        count(*) FILTER (WHERE day = 0)::int AS streak_buyers,
        count(*) FILTER (WHERE day > 0)::int AS baseline_buyers,
        count(*) FILTER (WHERE day > 0 AND paid)::int AS baseline_paid_buyers
      FROM buyer_windows GROUP BY provider
    ), declines AS (
      SELECT w.provider, array_agg(p.failure_code ORDER BY p.failure_code) AS codes
      FROM windows w JOIN checkout c ON c.provider = w.provider
        AND c.created_at > w.starts_at AND c.created_at <= w.ends_at
      JOIN ${paymentTransactions} p ON p.provider = w.provider
        AND p.user_id IS NOT DISTINCT FROM c.user_id
        AND (p.id = c.id OR p.metadata->>'checkoutSessionId' = c.provider_session_id)
      WHERE w.day = 0 AND p.status = ${PaymentStatus.FAILED} AND p.failure_code IS NOT NULL
        AND p.created_at <= ${utcTs(now)}
      GROUP BY w.provider
    )
    SELECT t.provider, (extract(epoch from t.last_paid_at) * 1000)::float8 AS last_paid_ms, t.opened, t.paid,
      coalesce(c.streak_opened, 0) AS streak_opened,
      coalesce(c.streak_buyers, 0) AS streak_buyers,
      coalesce(c.baseline_buyers, 0) AS baseline_buyers,
      coalesce(c.baseline_paid_buyers, 0) AS baseline_paid_buyers,
      coalesce(d.codes, '{}') AS bank_decline_codes
    FROM provider_totals t LEFT JOIN cohorts c USING (provider) LEFT JOIN declines d USING (provider)
    ORDER BY t.provider
  `);
  return result.rows;
}

export class PaymentCheckoutHealthRepository {
  static async check(
    data: PaymentCheckoutHealthRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
    t: PaymentCheckoutHealthT,
    now: Date = new Date(),
  ): Promise<ResponseType<PaymentCheckoutHealthResponseOutput>> {
    try {
      const providers = await readCheckoutHealth(now);
      let checkoutsStarted = 0;
      let checkoutsPaid = 0;
      let lastPaidAt: Date | null = null;
      const candidates: AlertCandidate[] = [];
      for (const provider of providers) {
        const paidAt =
          provider.last_paid_ms === null
            ? null
            : new Date(provider.last_paid_ms);
        if (paidAt && (!lastPaidAt || paidAt > lastPaidAt)) {
          lastPaidAt = paidAt;
        }
        checkoutsStarted += provider.opened;
        checkoutsPaid += provider.paid;
        const candidate = detectCheckoutStall({
          provider: provider.provider,
          now,
          checkoutsStarted: provider.streak_opened,
          buyersStarted: provider.streak_buyers,
          baselineBuyers: provider.baseline_buyers,
          baselinePaidBuyers: provider.baseline_paid_buyers,
          bankDeclineCodes: provider.bank_decline_codes,
          lastPaidAt: paidAt,
        });
        if (candidate) {
          candidates.push(candidate);
        }
      }

      let alertDelivery = "none";
      if (candidates.length > 0) {
        const thresholds = await FinanceRepository.loadThresholds();
        const reports = await FinanceRepository.raiseAlerts(
          candidates,
          thresholds,
          data.dryRun,
          now,
          undefined,
          logger,
          locale,
        );
        alertDelivery =
          reports.find(({ delivery }) => delivery !== "suppressed")?.delivery ??
          reports.at(0)?.delivery ??
          "none";
      }
      return success({
        checkoutsStarted,
        checkoutsPaid,
        hoursSinceLastPaid: hoursSince(lastPaidAt, now),
        alertDelivery,
      });
    } catch (error) {
      logger.error("Checkout health check failed", parseError(error));
      return fail({
        message: t("post.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
