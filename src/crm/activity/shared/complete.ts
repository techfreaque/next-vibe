import "server-only";

import { and, eq, isNull, sql } from "drizzle-orm";

import { crmActivities, type CrmActivity } from "../../db";
import { CrmActivityKind } from "../../enum";
import type { CrmTransaction } from "../../shared/access";

/** Only an open activity in the authorized company can be completed. */
export async function completeActivity(
  client: Pick<CrmTransaction, "update">,
  activityId: string,
  companyId: string,
  userId: string,
  call?: { opportunityId: string; note: string },
): Promise<CrmActivity | undefined> {
  const now = new Date();
  const [activity] = await client
    .update(crmActivities)
    .set({
      doneAt: now,
      doneByUserId: userId,
      updatedAt: now,
      note: call
        ? sql`concat_ws(E'\n\n', nullif(${crmActivities.note}, ''), ${call.note}::text)`
        : undefined,
    })
    .where(
      and(
        eq(crmActivities.id, activityId),
        eq(crmActivities.companyId, companyId),
        isNull(crmActivities.doneAt),
        call ? eq(crmActivities.opportunityId, call.opportunityId) : undefined,
        call ? eq(crmActivities.kind, CrmActivityKind.CALL) : undefined,
      ),
    )
    .returning();
  return activity;
}
