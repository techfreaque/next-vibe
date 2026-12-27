/**
 * Signing out: the browser goes on as a new visitor of the same device.
 * Requires the dev DB. The request scope is a cookie jar of this test.
 */

import { afterEach, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { eq, inArray, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { leadLeadLinks, leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { readVisitorPass, signVisitorPass } from "next-vibe/identity/lead/visitor-pass";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { sessions } from "next-vibe/identity/session/db";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { FRAME_LEAD_ID_COOKIE_NAME } from "next-vibe/platforms/vibe-frame/frame-identity";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

import {
  AUTH_TOKEN_COOKIE_NAME,
  BEARER_LEAD_ID_SEPARATOR,
  LEAD_ID_COOKIE_NAME,
  PREVIOUS_LEAD_ID_COOKIE_NAME,
  VISITOR_PASS_COOKIE_NAME,
} from "@/env/constants";
import { leadFactsSql } from "@/leads/analytics/segment-sql";
import {
  hasVisitObjection,
  objectToVisitMeasurement,
} from "next-vibe/identity/lead/visit-objection";
import { ChannelType } from "@/leads/growth/enum";
import { growthJourneys, growthVisits } from "@/leads/growth/db";
import type { GrowthJourneyRepository as GrowthJourneyRepositoryType } from "@/leads/growth/repository";

import { scopedTranslation } from "./i18n";
import type { LogoutRepository as LogoutRepositoryType } from "./repository";

interface JarCookie {
  name: string;
  value: string;
  maxAge?: number;
}
const jar = new Map<string, JarCookie>();
const agent = `sign-out-test/${crypto.randomUUID()}`;
mock.module("next-vibe/ui/lib/headers", () => ({
  headers: async (): Promise<Headers> =>
    new Headers({ "user-agent": agent, "x-forwarded-for": "198.51.100.77" }),
  getPathname: async (): Promise<string> => "/en-US/story",
  cookies: async () => ({
    get: (name: string): JarCookie | undefined => jar.get(name),
    set: (cookie: JarCookie): void => {
      if (cookie.maxAge === 0) {
        jar.delete(cookie.name);
      } else {
        jar.set(cookie.name, cookie);
      }
    },
    delete: (name: string): void => {
      jar.delete(name);
    },
  }),
}));

let LogoutRepository: typeof LogoutRepositoryType;
let GrowthJourneyRepository: typeof GrowthJourneyRepositoryType;
beforeAll(async () => {
  ({ LogoutRepository } = await import("./repository"));
  ({ GrowthJourneyRepository } = await import("@/leads/growth/repository"));
});

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const userIds: string[] = [];

afterEach(async () => {
  mock.restore();
  jar.clear();
  await db.delete(users).where(inArray(users.id, userIds.splice(0)));
  await db.delete(leads).where(eq(leads.userAgent, agent));
});

async function visitor(): Promise<string> {
  const [lead] = await db
    .insert(leads)
    .values({
      source: LeadSource.WEBSITE,
      status: LeadStatus.WEBSITE_USER,
      userAgent: agent,
      businessName: "",
      country: "GLOBAL",
      language: "en",
    })
    .returning({ id: leads.id });
  return lead.id;
}

async function account(leadId: string): Promise<JwtPrivatePayloadType> {
  const [user] = await db
    .insert(users)
    .values({
      email: `sign-out-${crypto.randomUUID()}@example.invalid`,
      privateName: "Sign out",
      publicName: "Sign out",
      password: "fixture",
      locale: defaultLocale,
    })
    .returning({ id: users.id });
  userIds.push(user.id);
  await db
    .insert(userLeadLinks)
    .values({ userId: user.id, leadId, linkReason: "signup" });
  return {
    isPublic: false,
    id: user.id,
    leadId,
    roles: [UserPermissionRole.CUSTOMER],
  };
}

async function session(userId: string): Promise<string> {
  const token = `test-${crypto.randomUUID()}`;
  await db
    .insert(sessions)
    .values({ userId, token, expiresAt: new Date(Date.now() + 600_000) });
  return token;
}

/** Put the browser's cookies into the jar. */
function hold(cookies: Record<string, string>): void {
  jar.clear();
  for (const [name, value] of Object.entries(cookies)) {
    jar.set(name, { name, value });
  }
}

function request(headers: Record<string, string> = {}): NextRequest {
  const cookie = [...jar.values()]
    .map(({ name, value }) => `${name}=${value}`)
    .join("; ");
  return new NextRequest("https://example.test/api/logout", {
    method: "POST",
    headers: { ...(cookie ? { cookie } : {}), ...headers },
  });
}

async function signOut(
  user: JwtPrivatePayloadType,
  sent = request(),
): Promise<void> {
  const answer = await LogoutRepository.logout(
    user,
    logger,
    Platform.NEXT_API,
    defaultLocale,
    t,
    sent,
  );
  expect(answer.success).toBe(true);
  // The answer itself names nobody.
  expect(JSON.stringify(answer)).not.toContain(user.leadId);
}

const value = (name: string): string | undefined => jar.get(name)?.value;

async function lead(id: string) {
  const [row] = await db.select().from(leads).where(eq(leads.id, id));
  return row;
}

/** Signs in with the browser's visitor and out again; answers the new one. */
async function signInAndOut(
  user: JwtPrivatePayloadType,
  leadId: string,
): Promise<string> {
  hold({
    [AUTH_TOKEN_COOKIE_NAME]: await session(user.id),
    [LEAD_ID_COOKIE_NAME]: leadId,
  });
  await signOut({ ...user, leadId });
  return value(LEAD_ID_COOKIE_NAME) ?? "";
}

it("gives the browser a new visitor with its own pass and ends the old pass", async () => {
  const first = await visitor();
  const user = await account(first);
  hold({
    [AUTH_TOKEN_COOKIE_NAME]: await session(user.id),
    [LEAD_ID_COOKIE_NAME]: first,
    [VISITOR_PASS_COOKIE_NAME]: signVisitorPass({ leadId: first, version: 1 }),
  });
  await signOut(user);

  const next = value(LEAD_ID_COOKIE_NAME) ?? "";
  expect(next).not.toBe(first);
  expect(value(AUTH_TOKEN_COOKIE_NAME)).toBeUndefined();
  const row = await lead(next);
  expect(readVisitorPass(value(VISITOR_PASS_COOKIE_NAME))).toEqual({
    leadId: next,
    version: row.passVersion,
  });
  expect(value(PREVIOUS_LEAD_ID_COOKIE_NAME)).toBe(first);
  expect(jar.get(PREVIOUS_LEAD_ID_COOKIE_NAME)?.maxAge).toBe(30 * 86_400);
  expect(row.continuesLeadId).toBe(first);
  expect(row.convertedUserId).toBeNull();
  expect((await lead(first)).passVersion).toBe(2);
  const links = await db
    .select({ reason: leadLeadLinks.linkReason })
    .from(leadLeadLinks)
    .where(
      sql`${first}::uuid IN (${leadLeadLinks.leadId1}, ${leadLeadLinks.leadId2})
        AND ${next}::uuid IN (${leadLeadLinks.leadId1}, ${leadLeadLinks.leadId2})`,
    );
  expect(links).toEqual([{ reason: "track_page" }]);
});

it("works with only the lead id, only the pass, or neither left in the browser", async () => {
  const first = await visitor();
  const user = await account(first);
  const pass = (version: number): Record<string, string> => ({
    [VISITOR_PASS_COOKIE_NAME]: signVisitorPass({ leadId: first, version }),
  });
  const cases = [{ [LEAD_ID_COOKIE_NAME]: first }, pass(2), {}];
  for (const [index, left] of cases.entries()) {
    hold({ [AUTH_TOKEN_COOKIE_NAME]: await session(user.id), ...left });
    await signOut(user);
    const next = value(LEAD_ID_COOKIE_NAME) ?? "";
    expect(readVisitorPass(value(VISITOR_PASS_COOKIE_NAME))?.leadId).toBe(next);
    expect((await lead(next)).continuesLeadId).toBe(first);
    expect((await lead(first)).passVersion).toBe(index + 2);
  }
});

it("every sign-out of the same browser continues the first visitor, not the last", async () => {
  const first = await visitor();
  const user = await account(first);
  let current = first;
  for (let round = 0; round < 10; round++) {
    const next = await signInAndOut(user, current);
    expect(next).not.toBe(current);
    expect((await lead(next)).continuesLeadId).toBe(first);
    // Signing in again links the visitor it has by now, as every login does.
    await db
      .insert(userLeadLinks)
      .values({ userId: user.id, leadId: next, linkReason: "login" });
    current = next;
  }
});

it("another browser of the account stays signed in", async () => {
  const first = await visitor();
  const user = await account(first);
  const other = await session(user.id);
  await signInAndOut(user, first);
  const left = await db
    .select({ token: sessions.token })
    .from(sessions)
    .where(eq(sessions.userId, user.id));
  expect(left).toEqual([{ token: other }]);
});

it("leaves the visitor of apps and embedded frames alone", async () => {
  const first = await visitor();
  const user = await account(first);
  // An app names its session and visitor in the header.
  hold({});
  const token = await session(user.id);
  await signOut(
    user,
    request({
      authorization: `Bearer ${token}${BEARER_LEAD_ID_SEPARATOR}${first}`,
    }),
  );
  expect(value(LEAD_ID_COOKIE_NAME)).toBeUndefined();
  hold({
    [AUTH_TOKEN_COOKIE_NAME]: await session(user.id),
    [LEAD_ID_COOKIE_NAME]: first,
    [FRAME_LEAD_ID_COOKIE_NAME]: first,
  });
  await signOut(user);
  expect(value(LEAD_ID_COOKIE_NAME)).toBe(first);
  expect((await lead(first)).passVersion).toBe(1);
});

it("signs out even when the new visitor cannot be made", async () => {
  const first = await visitor();
  const user = await account(first);
  const token = await session(user.id);
  hold({ [AUTH_TOKEN_COOKIE_NAME]: token, [LEAD_ID_COOKIE_NAME]: first });
  spyOn(db, "transaction").mockRejectedValue(new Error("no connection"));
  const reported = spyOn(logger, "error").mockReturnValue(undefined);
  await signOut(user);
  expect(reported).toHaveBeenCalledTimes(1);
  mock.restore();
  expect(value(AUTH_TOKEN_COOKIE_NAME)).toBeUndefined();
  expect(value(LEAD_ID_COOKIE_NAME)).toBe(first);
  expect(
    await db.select().from(sessions).where(eq(sessions.token, token)),
  ).toEqual([]);
});

const touch = {
  source: "newsletter-test",
  medium: null,
  campaign: "sign-out",
  content: null,
  term: null,
  linkId: null,
  refCode: null,
  referrerHost: null,
  referrerUrl: null,
  landingPath: "/en-US/story",
};

async function counted(condition: SQL): Promise<number> {
  const { rows } = await db.execute<{ n: number }>(
    sql`SELECT count(*)::int AS n FROM (${leadFactsSql(condition)}) f`,
  );
  return rows[0].n;
}

it("no figure counts a sign-out as another person", async () => {
  const first = await visitor();
  await GrowthJourneyRepository.recordTouch(first, touch, logger);
  const user = await account(first);
  await GrowthJourneyRepository.attachUser(first, user.id, logger);
  const mine = sql`l.user_agent = ${agent}`;
  expect(await counted(mine)).toBe(1);

  const next = await signInAndOut(user, first);
  expect(await counted(mine)).toBe(1);
  await GrowthJourneyRepository.recordTouch(next, touch, logger);
  const visits = await db
    .select({ leadId: growthVisits.leadId })
    .from(growthVisits)
    .where(inArray(growthVisits.leadId, [first, next]));
  expect(visits).toEqual([{ leadId: first }, { leadId: first }]);
  expect(
    await db
      .select({ id: growthJourneys.id })
      .from(growthJourneys)
      .where(eq(growthJourneys.leadId, next)),
  ).toEqual([]);
});

it("an objection to visit measurement stays with the browser through sign-in and sign-out", async () => {
  const first = await visitor();
  const user = await account(first);
  // Another browser objects, signs in to the same account and signs out.
  const second = await visitor();
  expect(await objectToVisitMeasurement(second)).toBe(true);
  await db.insert(userLeadLinks).values({
    userId: user.id,
    leadId: second,
    linkReason: "login",
  });
  const next = await signInAndOut({ ...user, leadId: second }, second);
  expect(next).not.toBe(second);
  expect(await hasVisitObjection([next])).toBe(true);
  await GrowthJourneyRepository.recordTouch(next, touch, logger);
  await GrowthJourneyRepository.recordFirstTouchIfMissing(
    next,
    touch,
    logger,
    async () => null,
  );
  expect(
    await db.$count(
      growthVisits,
      inArray(growthVisits.leadId, [first, second, next]),
    ),
  ).toBe(0);
  // It holds for a further round, and the first browser is still measured.
  await db.insert(userLeadLinks).values({
    userId: user.id,
    leadId: next,
    linkReason: "login",
  });
  const later = await signInAndOut({ ...user, leadId: next }, next);
  expect(await hasVisitObjection([later])).toBe(true);
  expect(await hasVisitObjection([first])).toBe(false);
  await GrowthJourneyRepository.recordTouch(first, touch, logger);
  expect(await db.$count(growthVisits, eq(growthVisits.leadId, first))).toBe(1);
});

it("a second account signed up afterwards keeps the source and counts on its own", async () => {
  const first = await visitor();
  await GrowthJourneyRepository.recordTouch(first, touch, logger);
  const user = await account(first);
  await GrowthJourneyRepository.attachUser(first, user.id, logger);
  const next = await signInAndOut(user, first);
  const second = await account(next);
  await GrowthJourneyRepository.attachUser(next, second.id, logger, {
    inheritFromLeadId: next,
  });
  const [journey] = await db
    .select()
    .from(growthJourneys)
    .where(eq(growthJourneys.leadId, next));
  expect(journey.userId).toBe(second.id);
  expect(journey.firstSource).toBe("newsletter-test");
  expect(journey.firstChannelType).not.toBe(ChannelType.DIRECT);
  expect(await counted(sql`l.user_agent = ${agent}`)).toBe(2);
  // Its own sign-out continues its own visitor.
  const after = await signInAndOut(second, next);
  expect((await lead(after)).continuesLeadId).toBe(next);
});
