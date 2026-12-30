import { type SQL, sql } from "drizzle-orm";

import { contacts } from "../db";
import { ContactStatus } from "../enum";

/** Evaluate against the current row after delivery, including during mail sync. */
export function statusAfterSupportReply(answeredAt: Date, solve = false): SQL {
  const waiting = solve
    ? sql`or ${contacts.status} = ${ContactStatus.WAITING_FOR_USER}`
    : undefined;
  return sql`case
    when (${contacts.status} in (${ContactStatus.NEW}, ${ContactStatus.IN_PROGRESS}) ${waiting})
      and ${contacts.lastActivityAt} <= ${answeredAt.toISOString()}::timestamp
    then ${solve ? ContactStatus.RESOLVED : ContactStatus.WAITING_FOR_USER}
    else ${contacts.status}
  end`;
}
