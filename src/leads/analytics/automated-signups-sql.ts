import "server-only";

import { PaymentStatus } from "@/payment/enum";

/** Sign-ups of one browser identifier within an hour that make a wave. */
const MIN_SIGNUPS = 10;
/** The hour must hold this many times the identifier's normal hourly rate. */
const RATE_FACTOR = 10;
/** Chrome versions behind the one most new accounts used the week before. */
const OUTDATED_BY = 4;
const BASELINE_HOURS = 28 * 24;

/**
 * Accounts created by an automated sign-up wave: `user_id, created_at`.
 * All of these must hold, a browser version alone would group strangers:
 * - the same user agent string with an outdated Chrome version,
 * - ten or more such sign-ups within one hour, ten times its usual rate,
 * - no page event was ever recorded for the visitor who signed up,
 * - the account never paid.
 * Reports only: it counts these accounts on a line of their own. It blocks
 * nobody and does not touch credits.
 *
 * Prod 2026-11-01 to 12-26, 12,154 accounts: finds the three waves (760) and
 * no other account.
 *
 * Returns SQL text, so the daily report's string queries can use it too.
 * `from` and `to` are SQL timestamp expressions in UTC, never user input.
 */
export function automatedSignupsSql(from: string, to: string): string {
  return `
    WITH accounts AS MATERIALIZED (
      SELECT u.id AS user_id, u.created_at, signup.ua, signup.last_engagement_at,
        substring(signup.ua FROM 'Chrome/([0-9]{1,4})')::int AS chrome
      FROM users u
      CROSS JOIN LATERAL (
        SELECT coalesce(nullif(l.user_agent, ''), l.metadata->>'userAgent') AS ua,
          l.last_engagement_at
        FROM user_lead_links link JOIN leads l ON l.id = link.lead_id
        WHERE link.user_id = u.id
        ORDER BY (link.link_reason = 'signup') DESC, link.created_at
        LIMIT 1
      ) signup
      WHERE u.created_at >= ${from} - interval '29 days'
        AND u.created_at < ${to} + interval '1 hour'
    ), current_chrome AS (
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
    )
    SELECT user_id, created_at FROM waves
    WHERE in_wave AND created_at >= ${from} AND created_at < ${to}
      AND NOT EXISTS (
        SELECT 1 FROM payment_transactions p
        WHERE p.user_id = waves.user_id
          AND p.status IN ('${PaymentStatus.SUCCEEDED}', '${PaymentStatus.REFUNDED}')
      )`;
}
