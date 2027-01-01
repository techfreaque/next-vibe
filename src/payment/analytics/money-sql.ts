/**
 * Money SQL helpers for the payment analytics reports.
 * Payments are stored in major units in their own currency. Report totals are
 * The historical finance reports retain their published FX basis. Whop
 * collections use stored ECB reference rates as of each ledger movement.
 */

import "server-only";

import { type SQL, sql, type SQLWrapper } from "drizzle-orm";
import { users } from "next-vibe/identity/user/db";

import { FINANCE_CONFIG } from "@/finance/config";
import { humanUserSql, testEmailSql } from "@/users/audience-sql";

import { CheckoutMode, PaymentProvider, PaymentStatus } from "../enum";

/** Static rates shown next to every USD total so the conversion is visible. */
export const REVENUE_FX_RATES: ReadonlyArray<{
  currency: string;
  usdRate: number;
}> = Object.entries(FINANCE_CONFIG.fxToUsd)
  .filter(([code, rate]) => /^[a-z]{3}$/.test(code) && Number.isFinite(rate))
  .map(([code, rate]) => ({ currency: code.toUpperCase(), usdRate: rate }));

/**
 * `amount` (major units) in `currency` converted to approx. USD. Arguments are
 * raw SQL column references; the rates are static config, so inlining is safe.
 */
export function usdSql(amount: string, currency: string): SQL {
  const cases = REVENUE_FX_RATES.map(
    ({ currency: code, usdRate }) => `WHEN '${code}' THEN ${usdRate}`,
  ).join(" ");
  return sql.raw(
    `(${amount}::numeric * (CASE upper(${currency}) ${cases} ELSE 0 END))`,
  );
}

/** Convert the Whop merchant amount, whose currency can differ from the
 * customer's presentment currency. The matching EUR legs use one fixing date,
 * with the last eligible fixing retained across weekends and holidays. */
export function collectionUsdSql(
  amount: string,
  currency: string,
  provider: string,
  at: string,
): SQL {
  const code = sql`upper(${sql.raw(currency)})`;
  const day = sql`(${sql.raw(at)})::date`;
  return sql`
    CASE WHEN ${sql.raw(provider)} = ${PaymentProvider.WHOP} AND ${code} <> 'USD'
      THEN ${sql.raw(amount)}::numeric * (
        SELECT usd.rate / CASE WHEN ${code} = 'EUR' THEN 1 ELSE native.rate END
        FROM exchange_rates usd
        LEFT JOIN exchange_rates native
          ON native.base_currency = 'EUR' AND native.quote_currency = ${code}
          AND native.source = 'ECB' AND native.company_id IS NULL
          AND native.rate_date = usd.rate_date
        WHERE usd.base_currency = 'EUR' AND usd.quote_currency = 'USD'
          AND usd.source = 'ECB' AND usd.company_id IS NULL
          AND usd.rate_date <= ${day} AND (${code} = 'EUR' OR native.rate > 0)
        ORDER BY usd.rate_date DESC
        LIMIT 1
      )
      ELSE ${usdSql(amount, currency)} END`;
}

/** Timestamp literal comparable with UTC timestamp-without-time-zone columns. */
export function utcTs(date: Date): SQL {
  return sql`(${date.toISOString()}::timestamptz AT TIME ZONE 'UTC')`;
}

/** UTC payment time from a signed Whop checkout receipt, including older JSON strings. */
export function whopCheckoutPaidAtSql(data: SQLWrapper): SQL {
  const paidAt = sql`CASE
    WHEN jsonb_typeof(${data}) = 'object' THEN ${data} #>> '{data,paid_at}'
    WHEN jsonb_typeof(${data}) = 'string' AND pg_input_is_valid(${data} #>> '{}', 'jsonb')
      THEN (${data} #>> '{}')::jsonb #>> '{data,paid_at}'
  END`;
  return sql`CASE WHEN pg_input_is_valid(${paidAt}, 'timestamptz')
    THEN (${paidAt})::timestamptz AT TIME ZONE 'UTC'
  END`;
}

/** A row whose type names no plan is a pack when it was paid once. */
function packSql(row: string): string {
  return `COALESCE(${row}.metadata->>'type' = 'credit_pack'
    OR (COALESCE(${row}.metadata->>'type', '') NOT IN ('subscription', 'subscription_renewal') AND ${row}.mode = '${CheckoutMode.PAYMENT}'), false)`;
}

/**
 * What a payment row paid for, one of PAYMENT_KINDS.
 * metadata.type is written on every checkout; mode is the fallback for rows
 * without it (a NOWPayments subscription runs in PAYMENT mode, so mode alone
 * would file it as a pack). The provider starts a new membership for every plan
 * checkout, so only an earlier payment tells a new customer from a known one.
 */
export function paymentKindSql(alias: string): SQL {
  return sql.raw(`(CASE
    WHEN ${alias}.metadata->>'type' = 'subscription_renewal' THEN 'renewal'
    WHEN ${packSql(alias)} THEN 'pack'
    WHEN ${alias}.metadata->>'switchId' IS NOT NULL THEN 'planChange'
    WHEN EXISTS (
      SELECT 1 FROM payment_transactions earlier
      WHERE earlier.user_id = ${alias}.user_id AND earlier.created_at < ${alias}.created_at
        AND earlier.status IN ('${PaymentStatus.SUCCEEDED}', '${PaymentStatus.REFUNDED}')
        AND earlier.mode <> '${CheckoutMode.SETUP}' AND NOT ${packSql("earlier")}
    ) THEN 'boughtAgain'
    ELSE 'newSubscription'
  END)`);
}

/** Collected payment: succeeded, or refunded later (it was paid first). */
export function paidStatusSql(alias: string): SQL {
  return sql.raw(
    `${alias}.status IN ('${PaymentStatus.SUCCEEDED}', '${PaymentStatus.REFUNDED}')`,
  );
}

/** Free-text notes on ordinary Whop refunds stay in ordinary refund reporting. */
export function refundReasonIsFraud(refundAlias: string, provider: SQL): SQL {
  const refund = sql.raw(refundAlias);
  return sql`(${refund}.reason IN ('fraud', 'fraudulent')
    AND NOT (${provider} = ${PaymentProvider.WHOP} AND ${refund}.metadata->>'source' IS NOT DISTINCT FROM 'admin'))`;
}

/** An open crypto invoice can already hold a verified partial deposit.
 * The invoice remains open for fulfillment. Its cash amount comes from the
 * provider quantities on the same canonical checkout row. Once settled, the
 * finalized invoice amount takes precedence over its earlier partial states. */
export function collectedAmountSql(alias: string): SQL {
  const payment = sql.raw(alias);
  const records = sql`${payment}.metadata #> '{nowpayments,payments}'`;
  const decimal = "^[0-9]{1,30}([.][0-9]{1,30})?([eE][+-]?[0-9]{1,2})?$";
  return sql`
    CASE WHEN ${paidStatusSql(alias)} THEN ${payment}.amount::numeric
      WHEN ${payment}.provider = ${PaymentProvider.NOWPAYMENTS}
        AND jsonb_typeof(${records}) = 'object'
      THEN (
        SELECT CASE WHEN bool_or(item->>'status' = 'finished') THEN NULL
          ELSE round(sum(
            CASE WHEN item->>'status' = 'partially_paid'
              AND item->>'actuallyPaid' ~ ${decimal}
              AND item->>'payAmount' ~ ${decimal}
              AND NULLIF(item->>'payCurrency', '') IS NOT NULL
            THEN ${payment}.amount::numeric * (item->>'actuallyPaid')::numeric
              / NULLIF((item->>'payAmount')::numeric, 0)
            END
          ), 2) END
        FROM jsonb_each(${records}) AS receipts(payment_id, item)
      )
    END`;
}

/** Match the Users report's audience; including admins still excludes fixture accounts. */
export function reportingUserSql(column: string, includeAdmins = false): SQL {
  const audience = includeAdmins
    ? sql`NOT ${testEmailSql(users.email)}`
    : humanUserSql(users.id, users.email);
  return sql`${sql.raw(column)} IN (SELECT ${users.id} FROM ${users} WHERE ${audience})`;
}

/** Sales remain in the cash ledger after account deletion. Alias pt. */
export function reportingPaymentUserSql(includeAdmins = false): SQL {
  return sql`((pt.user_id IS NULL AND pt.deleted_user_ref IS NOT NULL)
    OR ${reportingUserSql("pt.user_id", includeAdmins)})`;
}

/** Real processor activity. SQL callers use the payment_transactions alias pt. */
export const REPORTABLE_PAYMENT_SQL = sql`
  (pt.metadata->>'type') IS DISTINCT FROM 'accounting_fixture'
  AND NOT starts_with(COALESCE(pt.provider_session_id, ''), 'cs_test_')
  AND NOT starts_with(COALESCE(pt.provider_session_id, ''), 'cs_fixture_')
  AND NOT starts_with(COALESCE(pt.provider_payment_intent_id, ''), 'pi_fixture_')`;
