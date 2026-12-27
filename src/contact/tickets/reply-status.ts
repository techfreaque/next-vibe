import { type SQL, sql } from "drizzle-orm";

import { contacts } from "../db";
import { ContactStatus } from "../enum";

/** Evaluate against the current row after delivery, including during mail sync. */
export function statusAfterSupportReply(answeredAt: Date): SQL {
  return sql`case
    when ${contacts.status} in (${ContactStatus.NEW}, ${ContactStatus.IN_PROGRESS})
      and ${contacts.lastActivityAt} <= ${answeredAt.toISOString()}::timestamp
    then ${ContactStatus.WAITING_FOR_USER}
    else ${contacts.status}
  end`;
}
