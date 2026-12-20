import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { ContactStatus } from "@/contact/enum";

import { readSupportTicketActivity } from "./support-ticket-activity";
import { supportTicketActivitySchema } from "./support-ticket-activity.schema";
import { supportTicketEvents } from "./support-ticket-events";

const pg = new PGlite();
const reader = drizzle(pg);
const company = crypto.randomUUID();
const otherCompany = crypto.randomUUID();
const partner = crypto.randomUUID();
const unlinkedPartner = crypto.randomUUID();
const account = crypto.randomUUID();
const admin: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  isPublic: false,
  roles: [UserPermissionRole.ADMIN],
};

beforeAll(async () => {
  await pg.exec(`
    create table contact_partners(id uuid primary key, company_id uuid, user_id uuid);
    create table contact(ticket_number serial primary key, user_id uuid,
      status text, last_activity_at timestamp, message text);
    insert into contact_partners values
      ('${partner}', '${company}', '${account}'),
      ('${unlinkedPartner}', '${company}', null);
    insert into contact(ticket_number, user_id, status, last_activity_at, message)
      select n, '${account}', '${ContactStatus.RESOLVED}', '2026-12-20 10:00', 'Synthetic body'
      from generate_series(1, 11) as n;
    insert into contact values
      (12, gen_random_uuid(), '${ContactStatus.NEW}', '2026-12-20 12:00', 'Unrelated'),
      (13, null, '${ContactStatus.NEW}', '2026-12-20 12:00', 'Guest');
  `);
});
afterAll(() => pg.close());

test("projects the ten newest canonical ticket summaries in stable order", async () => {
  const tickets = await readSupportTicketActivity(reader, admin, company, partner);
  expect(supportTicketActivitySchema.safeParse(tickets).success).toBe(true);
  expect(tickets.map(({ ticketRef }) => ticketRef)).toEqual(
    Array.from({ length: 10 }, (_, index) => `T-${11 - index}`),
  );
  expect(tickets[0]).toEqual({
    ticketRef: "T-11",
    status: ContactStatus.RESOLVED,
    lastActivityAt: "2026-12-20T10:00:00.000Z",
  });

  await pg.exec(`
    update contact set status = '${ContactStatus.IN_PROGRESS}',
      last_activity_at = '2026-12-20 11:00' where ticket_number = 1;
  `);
  const updated = await readSupportTicketActivity(reader, admin, company, partner);
  const event = supportTicketEvents(updated, "en-US")[0];
  expect(event).toEqual({
    id: "T-1",
    date: new Date("2026-12-20T11:00:00.000Z"),
    label: "Support ticket T-1",
    detail: "In progress",
  });
  expect(supportTicketEvents(updated, "de-DE")[0]?.detail).not.toBe(event?.detail);
});

test("keeps the existing support role and requires a company-scoped linked account", async () => {
  const member: JwtPrivatePayloadType = {
    ...admin,
    roles: [UserPermissionRole.PARTNER_ADMIN],
  };
  expect(await readSupportTicketActivity(reader, member, company, partner)).toEqual([]);
  expect(await readSupportTicketActivity(reader, admin, otherCompany, partner)).toEqual([]);
  expect(await readSupportTicketActivity(reader, admin, company, unlinkedPartner)).toEqual([]);
  expect(await readSupportTicketActivity(reader, admin, company, null)).toEqual([]);
});
