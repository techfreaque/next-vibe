import "server-only";

import { CreditTransactionType } from "@/credits/enum";
import { PaymentStatus } from "@/payment/enum";

/** Sign-ups of one browser identifier within an hour that make a wave. */
const MIN_SIGNUPS = 10;
/** The hour must hold this many times the identifier's normal hourly rate. */
const RATE_FACTOR = 10;
/** Chrome versions behind the one most new accounts used the week before. */
const OUTDATED_BY = 4;
const BASELINE_HOURS = 28 * 24;

/** Anchor prefix of a wave in `free_pool_claims.subnet`. */
export const SIGNUP_WAVE_PREFIX = "wave:";

/** `wave:2026-12-20:windows-chrome-141-2204ee` -> `Chrome 141, windows, 2026-12-20`. */
export function describeSignupWave(wave: string): string {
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

/** SQL text: the visitor who created the account, `ua` and `last_engagement_at`. */
function signupVisitorSql(userId: string): string {
  return `
        SELECT coalesce(nullif(l.user_agent, ''), l.metadata->>'userAgent') AS ua,
          l.last_engagement_at
        FROM user_lead_links link JOIN leads l ON l.id = link.lead_id
        WHERE link.user_id = ${userId}
        ORDER BY (link.link_reason = 'signup') DESC, link.created_at
        LIMIT 1`;
}

/**
 * SQL text: whether enough accounts signed up with the browser identifier of
 * this one in the hour before it. Without that there is no wave to look for,
 * and `signupWavesSql` reads a month of accounts to tell.
 */
export function signupCrowdSql(userId: string): string {
  return `
    SELECT count(*) >= ${MIN_SIGNUPS} AS crowd
    FROM users account
    CROSS JOIN LATERAL (${signupVisitorSql("account.id")}) visitor
    JOIN users other ON other.created_at > account.created_at - interval '1 hour'
      AND other.created_at <= account.created_at
    CROSS JOIN LATERAL (${signupVisitorSql("other.id")}) other_visitor
    WHERE account.id = ${userId} AND other_visitor.ua = visitor.ua`;
}

/**
 * Accounts created by an automated sign-up wave:
 * `user_id, created_at, wave, in_use`.
 * All of these must hold, a browser version alone would group strangers:
 * - the same user agent string with an outdated Chrome version,
 * - ten or more such sign-ups within one hour, ten times its usual rate,
 * - no page event was recorded for the visitor who signed up.
 * `in_use` marks accounts that paid or were used on two or more days: they are
 * people as far as anyone can tell, see `automatedSignupsSql`.
 *
 * An account whose free credits this rule already shares stays in its wave when
 * a page event follows. A wave that a person undid is not found again.
 *
 * Prod 2026-11-01 to 12-26, 12,154 accounts: finds the three waves (760) and
 * no other account.
 *
 * Returns SQL text, so the daily report's string queries can use it too.
 * `from` and `to` are SQL timestamp expressions in UTC, never user input.
 */
export function signupWavesSql(from: string, to: string): string {
  return `
    WITH accounts AS MATERIALIZED (
      SELECT u.id AS user_id, u.created_at, signup.ua, signup.last_engagement_at,
        substring(signup.ua FROM 'Chrome/([0-9]{1,4})')::int AS chrome
      FROM users u
      CROSS JOIN LATERAL (${signupVisitorSql("u.id")}) signup
      WHERE u.created_at >= ${from} - interval '29 days'
        AND u.created_at < ${to} + interval '1 hour'
    ), current_chrome AS MATERIALIZED (
      SELECT day, (
        SELECT mode() WITHIN GROUP (ORDER BY a.chrome) FROM accounts a
        WHERE a.created_at >= day - interval '7 days' AND a.created_at < day
      ) AS version
      FROM (SELECT DISTINCT date_trunc('day', created_at) AS day FROM accounts) days
    ), usual AS (
      SELECT user_id, created_at, ua, last_engagement_at, chrome, count(*) OVER (
        PARTITION BY ua ORDER BY created_at
        RANGE BETWEEN interval '28 days' PRECEDING AND interval '1 hour' PRECEDING
      ) AS signups_before
      FROM accounts
    ), hours AS (
      SELECT usual.user_id, usual.created_at, usual.ua, usual.signups_before,
        count(*) OVER (
          PARTITION BY usual.ua ORDER BY usual.created_at
          RANGE BETWEEN CURRENT ROW AND interval '1 hour' FOLLOWING
        ) AS signups_in_hour
      FROM usual JOIN current_chrome ON current_chrome.day = date_trunc('day', usual.created_at)
      WHERE usual.last_engagement_at IS NULL
        AND usual.chrome <= current_chrome.version - ${OUTDATED_BY}
    ), waves AS (
      SELECT user_id, created_at, bool_or(
        signups_in_hour >= ${MIN_SIGNUPS}
        AND signups_in_hour >= ${RATE_FACTOR} * signups_before / ${BASELINE_HOURS}.0
      ) OVER (
        PARTITION BY ua ORDER BY created_at
        RANGE BETWEEN interval '1 hour' PRECEDING AND CURRENT ROW
      ) AS in_wave
      FROM hours
    ), named AS MATERIALIZED (
      SELECT user_id, created_at, coalesce(in_wave, false) AS in_wave,
        '${SIGNUP_WAVE_PREFIX}' || to_char(created_at, 'YYYY-MM-DD') || ':' || CASE
          WHEN ua ~ 'Windows' THEN 'windows' WHEN ua ~ 'Android' THEN 'android'
          WHEN ua ~ 'Macintosh' THEN 'mac' WHEN ua ~ 'Linux' THEN 'linux'
          ELSE 'other' END
          || '-chrome-' || chrome || '-' || left(md5(ua), 6) AS wave
      FROM accounts LEFT JOIN waves USING (user_id, created_at)
      WHERE created_at >= ${from} AND created_at < ${to} AND chrome IS NOT NULL
    ), found AS MATERIALIZED (
      SELECT user_id, created_at, wave FROM named
      WHERE (in_wave AND NOT EXISTS (
        SELECT 1 FROM anti_farming_events e
        WHERE e.kind = 'signup_wave_undone' AND e.subnet = named.wave
      )) OR EXISTS (
        SELECT 1 FROM free_pool_claims c
        WHERE c.kind = 'related' AND c.subnet = named.wave
          AND c.pool_key = 'user:' || named.user_id
      )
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
