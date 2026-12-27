/**
 * Whop conversion by device and report window. Each UTC buyer-day contributes
 * its first checkout. Only a signed receipt for that session can make it paid.
 */

import "server-only";

import { sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { DeviceType, EngagementTypes } from "next-vibe/identity/lead/enum";
import type { AnalyticsWindow } from "next-vibe/unified-ui/analytics/window";
import type { QueryResultRow } from "pg";

import { CHECKOUT_OPENED_META } from "../../checkout/opened-event";
import { PaymentProvider } from "../../enum";
import { paidStatusSql, reportingUserSql, utcTs } from "../money-sql";
import { CHECKOUT_CONVERSION_HOURS } from "./constants";

interface CheckoutCounts extends QueryResultRow {
  device: "mobile" | "desktop" | "tablet" | "unknown";
  current: boolean;
  opened: number;
  paid: number;
}

export async function readCheckoutConversion(
  win: AnalyticsWindow,
  cutoff: Date,
  now: Date,
  includeInternal: boolean,
): Promise<
  {
    device: CheckoutCounts["device"];
    current: { opened: number; paid: number };
    previous: { opened: number; paid: number } | null;
  }[]
> {
  const hasPrevious = win.previousFrom !== null && win.previousTo !== null;
  const from = utcTs(win.from);
  const maturity = sql`${CHECKOUT_CONVERSION_HOURS} * interval '1 hour'`;
  const result = await db.execute<CheckoutCounts>(sql`
    WITH first_checkout AS MATERIALIZED (
      SELECT DISTINCT ON (buyer.id, e.timestamp::date)
        buyer.id AS buyer_id, e.timestamp AS opened_at,
        e.metadata->>${CHECKOUT_OPENED_META.sessionId} AS session_id,
        COALESCE(e.metadata->>${CHECKOUT_OPENED_META.device}, l.device_type) AS device_type
      FROM lead_engagements e
      JOIN leads l ON l.id = e.lead_id
      JOIN users buyer ON buyer.id = CASE
        WHEN pg_input_is_valid(e.metadata->>${CHECKOUT_OPENED_META.userId}, 'uuid')
        THEN (e.metadata->>${CHECKOUT_OPENED_META.userId})::uuid
      END
      WHERE e.engagement_type = ${EngagementTypes.CHECKOUT_OPENED}
        AND e.metadata->>${CHECKOUT_OPENED_META.provider} = ${PaymentProvider.WHOP}
        AND NULLIF(e.metadata->>${CHECKOUT_OPENED_META.sessionId}, '') IS NOT NULL
        AND ${reportingUserSql("buyer.id", includeInternal)}
        AND (${
          win.previousFrom && win.previousTo
            ? sql`
          (e.timestamp >= ${utcTs(win.previousFrom)} AND e.timestamp < ${utcTs(win.previousTo)}) OR
        `
            : sql``
        }
          (e.timestamp >= ${from} AND e.timestamp < ${utcTs(cutoff)}))
      ORDER BY buyer.id, e.timestamp::date, e.timestamp, e.id
    ), outcomes AS (
      SELECT CASE o.device_type
        WHEN ${DeviceType.MOBILE} THEN 'mobile'
        WHEN ${DeviceType.DESKTOP} THEN 'desktop'
        WHEN ${DeviceType.TABLET} THEN 'tablet'
        ELSE 'unknown'
      END AS device, o.opened_at >= ${from} AS current,
      EXISTS (
        SELECT 1 FROM payment_transactions pt
        JOIN payment_webhooks w ON w.provider_event_id = 'whop_payment_' || pt.provider_payment_intent_id
          AND w.event_type = 'checkout.session.completed'
        CROSS JOIN LATERAL (
          SELECT CASE
            WHEN jsonb_typeof(w.data) = 'object' THEN w.data #>> '{data,paid_at}'
            WHEN jsonb_typeof(w.data) = 'string' AND pg_input_is_valid(w.data #>> '{}', 'jsonb')
              THEN (w.data #>> '{}')::jsonb #>> '{data,paid_at}'
          END AS paid_at
        ) receipt
        WHERE pt.provider = ${PaymentProvider.WHOP}
          AND pt.provider_session_id = o.session_id AND pt.user_id = o.buyer_id
          AND ${paidStatusSql("pt")}
          AND CASE WHEN pg_input_is_valid(receipt.paid_at, 'timestamptz')
            THEN (receipt.paid_at::timestamptz AT TIME ZONE 'UTC')
              BETWEEN o.opened_at AND o.opened_at + ${maturity}
            ELSE false
          END
      ) AS paid
      FROM first_checkout o
      WHERE o.opened_at <= ${utcTs(now)} - ${maturity}
    )
    SELECT device, current, COUNT(*)::int AS opened,
      (COUNT(*) FILTER (WHERE paid))::int AS paid
    FROM outcomes GROUP BY device, current
  `);

  const devices: CheckoutCounts["device"][] = [
    "mobile",
    "desktop",
    "tablet",
    "unknown",
  ];
  function counts(
    device: CheckoutCounts["device"],
    current: boolean,
  ): {
    opened: number;
    paid: number;
  } {
    const row = result.rows.find(
      (entry) => entry.device === device && entry.current === current,
    );
    return { opened: row?.opened ?? 0, paid: row?.paid ?? 0 };
  }

  return devices.map((device) => ({
    device,
    current: counts(device, true),
    previous: hasPrevious ? counts(device, false) : null,
  }));
}
