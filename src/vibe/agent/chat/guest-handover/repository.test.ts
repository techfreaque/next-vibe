/** A guest's server-side work belongs to the account after signup or login. */
import { eq, inArray, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { signVisitorPass } from "next-vibe/identity/lead/visitor-pass";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { NextRequest } from "next-vibe/ui/lib/request";
import { afterEach, expect, it } from "vitest";

import { VISITOR_PASS_COOKIE_NAME } from "@/env/constants";

import { DefaultFolderId } from "../../../core/execution-context";
import { studioGenerations } from "../../media/media-studio/db";
import { studioHistoryPage } from "../../media/media-studio/history";
import { chatFolders, chatThreads } from "../db";
import { scopedTranslation } from "./i18n";
import { GuestHandoverRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const leadIds: string[] = [];
const userIds: string[] = [];

afterEach(async () => {
  await db.delete(leads).where(inArray(leads.id, leadIds.splice(0)));
  await db.delete(users).where(inArray(users.id, userIds.splice(0)));
});

async function guestWithWork() {
  const [lead] = await db
    .insert(leads)
    .values({
      source: LeadSource.WEBSITE,
      status: LeadStatus.WEBSITE_USER,
      businessName: "",
      country: "GLOBAL",
      language: "en",
    })
    .returning({ id: leads.id });
  const leadId = lead.id;
  leadIds.push(leadId);
  const [studio] = await db
    .insert(studioGenerations)
    .values({
      leadId,
      kind: "image",
      model: "test",
      title: "guest picture",
      status: "completed",
      url: "https://example.invalid/picture.png",
    })
    .returning({ id: studioGenerations.id });
  const [folder] = await db
    .insert(chatFolders)
    .values({ leadId, rootFolderId: DefaultFolderId.BACKGROUND, name: "guest" })
    .returning({ id: chatFolders.id });
  const [thread] = await db
    .insert(chatThreads)
    .values({
      leadId,
      rootFolderId: DefaultFolderId.BACKGROUND,
      folderId: folder.id,
      title: "guest chat",
    })
    .returning({ id: chatThreads.id });
  return { leadId, studio, folder, thread };
}
type Work = Awaited<ReturnType<typeof guestWithWork>>;

async function account(leadId: string): Promise<string> {
  const [user] = await db
    .insert(users)
    .values({
      email: `handover-${crypto.randomUUID()}@example.invalid`,
      privateName: "Handover",
      publicName: "Handover",
      password: "fixture",
      locale: defaultLocale,
    })
    .returning({ id: users.id });
  userIds.push(user.id);
  await db
    .insert(userLeadLinks)
    .values({ userId: user.id, leadId, linkReason: "signup" });
  return user.id;
}

/** A sign-in from a browser with this pass, or with none. */
function from(pass?: string): NextRequest {
  return new NextRequest("https://example.test/api/login", {
    headers: pass ? { cookie: `${VISITOR_PASS_COOKIE_NAME}=${pass}` } : {},
  });
}

async function owners({ studio, folder, thread }: Work) {
  const [[s], [f], [c]] = await Promise.all([
    db
      .select({ userId: studioGenerations.userId })
      .from(studioGenerations)
      .where(eq(studioGenerations.id, studio.id)),
    db
      .select({ userId: chatFolders.userId })
      .from(chatFolders)
      .where(eq(chatFolders.id, folder.id)),
    db
      .select({ userId: chatThreads.userId })
      .from(chatThreads)
      .where(eq(chatThreads.id, thread.id)),
  ]);
  return [s.userId, f.userId, c.userId];
}

async function titles(userId: string | null, leadId: string) {
  const page = await studioHistoryPage(
    userId
      ? {
          isPublic: false,
          id: userId,
          leadId,
          roles: [UserPermissionRole.CUSTOMER],
        }
      : { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
    { page: 1, limit: 10 },
  );
  return page.items.map((item) => item.title);
}

it("a proven guest's work goes to the account and opens from any visitor of it", async () => {
  const work = await guestWithWork();
  const { leadId } = work;
  expect(await titles(null, leadId)).toEqual(["guest picture"]);
  const userId = await account(leadId);
  const request = from(signVisitorPass({ leadId, version: 1 }));
  await GuestHandoverRepository.claim(leadId, userId, request, logger);
  await GuestHandoverRepository.claim(leadId, userId, request, logger);
  expect(await owners(work)).toEqual([userId, userId, userId]);
  expect(await titles(userId, crypto.randomUUID())).toEqual(["guest picture"]);
  expect(await titles(null, leadId)).toEqual([]);
});

it("a bare id, a foreign pass or an ended pass moves nothing", async () => {
  const work = await guestWithWork();
  const { leadId } = work;
  const userId = await account(leadId);
  const other = signVisitorPass({ leadId: crypto.randomUUID(), version: 1 });
  const ended = signVisitorPass({ leadId, version: 0 });
  for (const request of [undefined, from(), from(other), from(ended)]) {
    await GuestHandoverRepository.claim(leadId, userId, request, logger);
    expect(await owners(work)).toEqual([null, null, null]);
  }
});

it("a visitor of another account keeps its work", async () => {
  const work = await guestWithWork();
  const { leadId } = work;
  await account(leadId);
  const second = await account(leadId);
  await GuestHandoverRepository.claim(
    leadId,
    second,
    from(signVisitorPass({ leadId, version: 1 })),
    logger,
  );
  expect(await owners(work)).toEqual([null, null, null]);
});

/** The dev database is shared: look at this test's rows only. */
async function run(work: Work, dryRun: boolean, undoKeys?: string[]) {
  const result = await GuestHandoverRepository.run(
    { dryRun, undoKeys },
    logger,
    t,
  );
  const own = [work.studio.id, work.folder.id, work.thread.id];
  return result.success
    ? result.data.rows.filter(({ id }) => own.includes(id))
    : expect.unreachable(result.message);
}

it("the admin run lists first, then moves, and its ids undo it", async () => {
  const work = await guestWithWork();
  const { leadId } = work;
  const userId = await account(leadId);
  // As a login leaves it, linked after the account was made: no proof.
  await db
    .update(leads)
    .set({ convertedUserId: userId })
    .where(eq(leads.id, leadId));
  const link = eq(userLeadLinks.leadId, leadId);
  await db
    .update(userLeadLinks)
    .set({ createdAt: new Date(Date.now() + 60_000) })
    .where(link);
  expect(await run(work, true)).toEqual([]);
  // As signup writes it: both in one statement.
  await db.execute(sql`UPDATE ${userLeadLinks} SET created_at = u.created_at
    FROM ${users} u WHERE u.id = user_id AND lead_id = ${leadId}::uuid`);
  const planned = await run(work, true);
  expect(planned.map(({ kind }) => kind).toSorted()).toEqual([
    "chat",
    "folder",
    "studio",
  ]);
  expect(await owners(work)).toEqual([null, null, null]);
  // The real run would move other rows of the shared dev database: claim here.
  await GuestHandoverRepository.claim(
    leadId,
    userId,
    from(signVisitorPass({ leadId, version: 1 })),
    logger,
  );
  expect(await owners(work)).toEqual([userId, userId, userId]);
  expect(await run(work, true)).toEqual([]);
  const keys = planned.map(({ undoKey }) => undoKey);
  expect(await run(work, true, keys)).toHaveLength(3);
  expect(await owners(work)).toEqual([userId, userId, userId]);
  expect(await run(work, false, keys)).toHaveLength(3);
  expect(await owners(work)).toEqual([null, null, null]);
  expect(await titles(null, leadId)).toEqual(["guest picture"]);
});
