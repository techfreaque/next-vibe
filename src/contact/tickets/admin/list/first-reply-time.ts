import "server-only";

import { and, asc, count, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { coveredDays, type Scalar } from "next-vibe/dataflow/dashboard/figures";
import {
  type SensePeriod,
  sensePeriodRange,
} from "next-vibe/dataflow/dashboard/schema";

import { contacts } from "../../../db";
import { FIRST_REPLY_DEFAULT_PERIOD } from "../../constants";
import { contactTicketMessages } from "../../db";
import { TicketAuthorType } from "../../enum";
import type { SupportTicketsT } from "../../i18n";

/** Time from opening an inquiry to the first public staff response. */
export async function readFirstReplyTime(
  t: SupportTicketsT,
  period: SensePeriod = FIRST_REPLY_DEFAULT_PERIOD,
  now = new Date(),
): Promise<Scalar> {
  const range = sensePeriodRange(period, now);
  const first = db
    .select({ at: contactTicketMessages.createdAt })
    .from(contactTicketMessages)
    .where(
      and(
        eq(contactTicketMessages.contactId, contacts.id),
        eq(contactTicketMessages.authorType, TicketAuthorType.SUPPORT),
        gte(contactTicketMessages.createdAt, contacts.createdAt),
        lt(contactTicketMessages.createdAt, now),
      ),
    )
    .orderBy(asc(contactTicketMessages.createdAt))
    .limit(1)
    .as("first_reply");
  const [result] = await db
    .select({
      average: sql<
        number | null
      >`avg(extract(epoch from (${first.at} - ${contacts.createdAt})) * 1000)`.mapWith(
        Number,
      ),
      count: count(),
    })
    .from(contacts)
    .innerJoinLateral(first, sql`true`)
    .where(
      and(
        gte(contacts.createdAt, range.from),
        lt(contacts.createdAt, range.to),
      ),
    );
  const average = result?.average ?? null;
  return {
    kind: "scalar",
    unit: { kind: "duration", scale: "ms" },
    current: { value: average, state: average === null ? "missing" : "ready" },
    baseline: null,
    range: coveredDays(range),
    note: t("admin.workflow.replyTimeScope", {
      count: result?.count ?? 0,
    }),
  };
}
