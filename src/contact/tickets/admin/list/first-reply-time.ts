import "server-only";

import { and, asc, count, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { Scalar } from "next-vibe/dataflow/dashboard/figures";

import { contacts } from "../../../db";
import { contactTicketMessages } from "../../db";
import { TicketAuthorType } from "../../enum";
import type { SupportTicketsT } from "../../i18n";

const WINDOW_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Time from opening an inquiry to the first public staff response. */
export async function readFirstReplyTime(
  t: SupportTicketsT,
  now = new Date(),
): Promise<Scalar> {
  const openedSince = new Date(now.getTime() - WINDOW_DAYS * DAY_MS);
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
      and(gte(contacts.createdAt, openedSince), lt(contacts.createdAt, now)),
    );
  const average = result?.average ?? null;
  return {
    kind: "scalar",
    unit: { kind: "duration", scale: "ms" },
    current: { value: average, state: average === null ? "missing" : "ready" },
    baseline: null,
    note: t("admin.workflow.replyTimeScope", {
      days: WINDOW_DAYS,
      count: result?.count ?? 0,
    }),
  };
}
