import "server-only";

import { eq } from "drizzle-orm";
import type { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";

import { contacts } from "../db";
import type { TicketMailInput } from "./email";

export async function readTicketStaffMailFacts(
  caller: Pick<typeof db, "select">,
  ticketNumber: number,
): Promise<Pick<TicketMailInput, "staffStatus" | "staffAssignee">> {
  const [ticket] = await caller
    .select({ status: contacts.status, assignee: users.publicName })
    .from(contacts)
    .leftJoin(users, eq(users.id, contacts.assignedToUserId))
    .where(eq(contacts.ticketNumber, ticketNumber))
    .limit(1);
  return {
    staffStatus: ticket?.status,
    staffAssignee: ticket?.assignee ?? undefined,
  };
}
