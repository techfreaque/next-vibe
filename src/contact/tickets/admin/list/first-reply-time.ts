import "server-only";

import { and, asc, desc, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { coveredDays, type Scalar } from "next-vibe/dataflow/dashboard/figures";
import {
  type SensePeriod,
  sensePeriodRange,
} from "next-vibe/dataflow/dashboard/schema";
import type { TimeRange } from "next-vibe/dataflow/shared/fields";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";

import { contacts } from "../../../db";
import {
  FIRST_REPLY_DEFAULT_PERIOD,
  formatTicketRef,
  SUPPORT_TICKET_ADMIN_ALIAS,
} from "../../constants";
import { contactTicketMessages } from "../../db";
import { TicketAuthorType } from "../../enum";
import type { SupportTicketsT } from "../../i18n";
import { supportReplyDelivered } from "../../queue-predicate";

/** Time from opening an inquiry to the first public staff response. */
export async function readFirstReplyTime(
  t: SupportTicketsT,
  period: SensePeriod | TimeRange = FIRST_REPLY_DEFAULT_PERIOD,
  now = new Date(),
): Promise<{
  summary: Scalar;
  longest: Extract<SenseResult, { kind: "records" }>;
}> {
  const range =
    typeof period === "string" ? sensePeriodRange(period, now) : period;
  const first = db
    .select({ at: contactTicketMessages.createdAt })
    .from(contactTicketMessages)
    .where(
      and(
        eq(contactTicketMessages.contactId, contacts.id),
        eq(contactTicketMessages.authorType, TicketAuthorType.SUPPORT),
        supportReplyDelivered,
        gte(contactTicketMessages.createdAt, contacts.createdAt),
        lt(contactTicketMessages.createdAt, now),
      ),
    )
    .orderBy(asc(contactTicketMessages.createdAt))
    .limit(1)
    .as("first_reply");
  const wait =
    sql<number>`extract(epoch from (${first.at} - ${contacts.createdAt})) * 1000`.mapWith(
      Number,
    );
  const rows = await db
    .select({
      ticketNumber: contacts.ticketNumber,
      name: contacts.name,
      wait,
      average: sql<number>`avg(${wait}) over ()`.mapWith(Number),
      count: sql<number>`count(*) over ()`.mapWith(Number),
    })
    .from(contacts)
    .innerJoinLateral(first, sql`true`)
    .where(
      and(
        gte(contacts.createdAt, range.from),
        lt(contacts.createdAt, range.to),
      ),
    )
    .orderBy(desc(wait), asc(contacts.ticketNumber))
    .limit(5);
  const [result] = rows;
  const average = result?.average ?? null;
  const rangeLabel = coveredDays(range);
  return {
    summary: {
      kind: "scalar",
      unit: { kind: "duration", scale: "ms" },
      current: {
        value: average,
        state: average === null ? "missing" : "ready",
      },
      baseline: null,
      range: rangeLabel,
      note: t("admin.workflow.replyTimeScope", { count: result?.count ?? 0 }),
    },
    longest: {
      kind: "records",
      range: rangeLabel,
      columns: [
        {
          id: "requester",
          type: "text",
          nullable: false,
          label: t("fields.requesterName"),
        },
        {
          id: "wait",
          type: "number",
          nullable: false,
          label: t("admin.workflow.replyTimes"),
          unit: { kind: "duration", scale: "ms" },
        },
      ],
      rows: rows.map((row) => {
        const ticketId = formatTicketRef(row.ticketNumber);
        return {
          key: ticketId,
          cells: { requester: row.name, wait: row.wait },
          link: {
            tool: SUPPORT_TICKET_ADMIN_ALIAS,
            urlPathParams: { ticketId },
          },
        };
      }),
      filteredTotal: rows.length,
      nextCursor: null,
    },
  };
}
