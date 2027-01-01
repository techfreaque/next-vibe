import "server-only";

import { signedUpWithoutAppSql } from "next-vibe/identity/lead/app-seen";

import { CreditTransactionType } from "@/credits/enum";
import { PaymentStatus } from "@/payment/enum";

/** Anchor prefix of a wave in `free_pool_claims.subnet`. */
export const SIGNUP_WAVE_PREFIX = "wave:";

const UNOPENED_SUFFIX = ":unopened";

/** The wave of everybody who signed up on this day without our app ever running. */
export function unopenedWave(day: Date): `wave:${string}` {
  return `${SIGNUP_WAVE_PREFIX}${day.toISOString().slice(0, 10)}${UNOPENED_SUFFIX}`;
}

export function isUnopenedWave(wave: string): boolean {
  return wave.startsWith(SIGNUP_WAVE_PREFIX) && wave.endsWith(UNOPENED_SUFFIX);
}

/**
 * `wave:2027-01-02:unopened` -> `our app never ran, 2027-01-02`. Waves found by
 * browser version until 2026-12 are named after it.
 */
export function describeSignupWave(wave: string): string {
  if (isUnopenedWave(wave)) {
    return `our app never ran, ${wave.slice(SIGNUP_WAVE_PREFIX.length, -UNOPENED_SUFFIX.length)}`;
  }
  const parts = /^wave:([\d-]+):(\w+)-chrome-(\d+)-/.exec(wave);
  return parts ? `Chrome ${parts[3]}, ${parts[2]}, ${parts[1]}` : wave;
}

/**
 * SQL text: the account paid, or was used on two or more days (new chats or
 * credits spent). `userId` is a SQL expression, never user input.
 */
export function accountInRealUseSql(userId: string): string {
  return `(
    EXISTS (
      SELECT 1 FROM payment_transactions p WHERE p.user_id = ${userId}
        AND p.status IN ('${PaymentStatus.SUCCEEDED}', '${PaymentStatus.REFUNDED}')
    ) OR (
      SELECT count(*) FROM (
        SELECT t.created_at::date FROM chat_threads t WHERE t.user_id = ${userId}
        UNION
        SELECT t.created_at::date FROM credit_wallets w
          JOIN credit_transactions t ON t.wallet_id = w.id
          WHERE w.user_id = ${userId} AND t.type = '${CreditTransactionType.USAGE}'
        UNION
        SELECT t.created_at::date FROM user_lead_links link
          JOIN credit_wallets w ON w.lead_id = link.lead_id
          JOIN credit_transactions t ON t.wallet_id = w.id
          WHERE link.user_id = ${userId} AND t.type = '${CreditTransactionType.USAGE}'
      ) days
    ) >= 2
  )`;
}

/** SQL text: the unopened wave of the day in `createdAt`. */
const unopenedWaveSql = (createdAt: string): string =>
  `('${SIGNUP_WAVE_PREFIX}' || to_char(${createdAt}, 'YYYY-MM-DD') || '${UNOPENED_SUFFIX}')`;

/** SQL text: a person said that this wave is none. */
const undoneSql = (wave: string): string => `EXISTS (
    SELECT 1 FROM anti_farming_events undone
    WHERE undone.kind = 'signup_wave_undone' AND undone.subnet = ${wave}
  )`;

/**
 * SQL text: the account signed up without our app ever running for it, and
 * nothing since says that a person uses it. `userId` is a SQL expression,
 * never user input.
 */
export function automatedAccountSql(userId: string): string {
  return `(
    ${signedUpWithoutAppSql(userId)}
    AND NOT ${accountInRealUseSql(userId)}
    AND NOT ${undoneSql(
      unopenedWaveSql(
        `(SELECT marked.created_at FROM users marked WHERE marked.id = ${userId})`,
      ),
    )}
  )`;
}

/**
 * Accounts of automated sign-up waves: `user_id, created_at, wave, in_use`.
 * A wave is everybody who signed up on one day without our app ever running for
 * them: no socket, no call but those a script needs. Accounts already in a wave
 * stay until they are in use, the waves from before this rule included.
 * `in_use` marks accounts that paid or were used on two or more days: they are
 * people as far as anyone can tell, see `automatedSignupsSql`.
 *
 * Returns SQL text, so the daily report's string queries can use it too.
 * `from` and `to` are SQL timestamp expressions in UTC, never user input.
 */
export function signupWavesSql(from: string, to: string): string {
  return `
    WITH claimed AS MATERIALIZED (
      SELECT substring(pool_key FROM 6)::uuid AS user_id,
        (array_agg(subnet ORDER BY period DESC))[1] AS wave
      FROM free_pool_claims
      WHERE kind IN ('wave', 'related', 'personal')
        AND subnet LIKE '${SIGNUP_WAVE_PREFIX}%' AND pool_key LIKE 'user:%'
      GROUP BY pool_key
    ), found AS MATERIALIZED (
      SELECT account.id AS user_id, account.created_at,
        coalesce(claimed.wave, ${unopenedWaveSql("account.created_at")}) AS wave
      FROM users account LEFT JOIN claimed ON claimed.user_id = account.id
      WHERE account.created_at >= ${from} AND account.created_at < ${to}
        AND (claimed.wave IS NOT NULL OR (
          ${signedUpWithoutAppSql("account.id")}
          AND NOT ${undoneSql(unopenedWaveSql("account.created_at"))}
        ))
    )
    SELECT user_id, created_at, wave, ${accountInRealUseSql("found.user_id")} AS in_use
    FROM found`;
}

/**
 * The one definition of an automated sign-up, for reports and for sharing free
 * credits: in a wave and not in real use. Columns `user_id, created_at, wave`.
 */
export function automatedSignupsSql(from: string, to: string): string {
  return `SELECT user_id, created_at, wave FROM (${signupWavesSql(from, to)}) waves WHERE NOT in_use`;
}
