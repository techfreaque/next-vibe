import "server-only";

import { and, desc, eq } from "drizzle-orm";
import type { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { contacts } from "@/contact/db";
import { formatTicketRef } from "@/contact/tickets/constants";
import { contactPartners } from "@/contacts/db";

import type { SupportTicketActivity } from "./support-ticket-activity.schema";

/** Read after record authorization. The platform support queue owns these tickets. */
export async function readSupportTicketActivity(
  client: Pick<typeof db, "select">,
  user: JwtPrivatePayloadType,
  companyId: string,
  partnerId: string | null,
): Promise<SupportTicketActivity[]> {
  if (!partnerId || !user.roles.includes(UserPermissionRole.ADMIN)) {
    return [];
  }
  const rows = await client
    .select({
      ticketNumber: contacts.ticketNumber,
      status: contacts.status,
      lastActivityAt: contacts.lastActivityAt,
    })
    .from(contactPartners)
    .innerJoin(contacts, eq(contacts.userId, contactPartners.userId))
    .where(
      and(
        eq(contactPartners.id, partnerId),
        eq(contactPartners.companyId, companyId),
      ),
    )
    .orderBy(desc(contacts.lastActivityAt), desc(contacts.ticketNumber))
    .limit(10);

  return rows.map(({ ticketNumber, status, lastActivityAt }) => ({
    ticketRef: formatTicketRef(ticketNumber),
    status,
    lastActivityAt: lastActivityAt.toISOString(),
  }));
}
