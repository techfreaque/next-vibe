import "server-only";

import { type SQL, sql } from "drizzle-orm";

import { subscriptions } from "../db";
import { SubscriptionStatus, type SubscriptionStatusValue } from "../enum";
import { PAST_DUE_GRACE_DAYS } from "../past-due-ended";

/** The SQL projection of pastDuePlanEnded for filtered and grouped admin reads. */
export function effectiveSubscriptionStatus(
  now: Date,
): SQL<typeof SubscriptionStatusValue> {
  const priorGrace = new Date(now.getTime() - PAST_DUE_GRACE_DAYS * 86_400_000);
  return sql<typeof SubscriptionStatusValue>`
    case
      when ${subscriptions.status} = ${SubscriptionStatus.PAST_DUE}
        and (
          ${subscriptions.gracePeriodEndsAt} < ${now.toISOString()}::timestamptz
          or (${subscriptions.gracePeriodEndsAt} is null
            and ${subscriptions.currentPeriodEnd} < ${priorGrace.toISOString()}::timestamptz)
        )
      then ${SubscriptionStatus.CANCELED}
      else ${subscriptions.status}
    end
  `;
}
