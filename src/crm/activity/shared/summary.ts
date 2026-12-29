import "server-only";

import type { CrmActivity } from "../../db";

/** Activity summary for responses. */
export function activitySummary(activity: CrmActivity): {
  id: string;
  opportunityId: string;
  kind: CrmActivity["kind"];
  summary: string;
  dueDate: string | null;
  assignedUserId: string | null;
  doneAt: string | null;
} {
  return {
    id: activity.id,
    opportunityId: activity.opportunityId,
    kind: activity.kind,
    summary: activity.summary,
    dueDate: activity.dueDate,
    assignedUserId: activity.assignedUserId,
    doneAt: activity.doneAt?.toISOString() ?? null,
  };
}
