import { afterAll, beforeEach, expect, it, mock } from "bun:test";
import { eq, inArray, like } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";

import { platformKv } from "../../agent/cortex/db";
import { leads, visitorPassExchanges, visitorPassStart } from "./db";
import { LeadSource, LeadStatus } from "./enum";
import { signVisitorPass } from "./visitor-pass";
import {
  loadVisitorFacts,
  visitorClient,
  visitorPassStartedAt,
} from "./visitor-pass-store";
import {
  countVisitor,
  VISITOR_WATCH_PREFIX,
  type WatchedVisitor,
  writeVisitorCounts,
} from "./visitor-watch";

const FIREFOX = visitorClient(
  "203.0.113.7",
  "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Firefox/140.0",
);
const CHROME = visitorClient(
  "198.51.100.9",
  "Mozilla/5.0 (X11; Linux x86_64) Chrome/140.0 Safari/537.36",
);
const warn = mock<EndpointLogger["warn"]>();
const logger = { ...createEndpointLogger(false, defaultLocale), warn };
const created: string[] = [];
const ofWatch = like(platformKv.key, `${VISITOR_WATCH_PREFIX}%`);

async function guest(): Promise<string> {
  const { language, country } = getLanguageAndCountryFromLocale(defaultLocale);
  const [lead] = await db
    .insert(leads)
    .values({
      businessName: "",
      status: LeadStatus.WEBSITE_USER,
      source: LeadSource.WEBSITE,
      country,
      language,
      createdAt: new Date("2026-01-01T00:00:00Z"),
    })
    .returning({ id: leads.id });
  created.push(lead.id);
  return lead.id;
}

const visit = (
  leadId: string,
  more: Partial<WatchedVisitor> = {},
): Promise<void> =>
  countVisitor({
    entrance: "page",
    pass: undefined,
    bareLeadId: leadId,
    sessionUserId: null,
    leadId,
    client: FIREFOX,
    logger,
    ...more,
  });

async function counts(): Promise<Record<string, number>> {
  await writeVisitorCounts(logger);
  const [row] = await db
    .select({ value: platformKv.value })
    .from(platformKv)
    .where(ofWatch);
  return row ? JSON.parse(row.value) : {};
}

beforeEach(async () => {
  await db.delete(platformKv).where(ofWatch);
});

afterAll(async () => {
  await db.delete(platformKv).where(ofWatch);
  await db.delete(leads).where(inArray(leads.id, created));
});

it("counts what would change, each visitor once a day, and adds up in one row without ids", async () => {
  const bare = await guest();
  await visit(bare);
  await visit(bare);
  await visit(bare, { client: CHROME });
  expect(await counts()).toEqual({
    "page.returning.exchange": 1,
    "page.returning.new-visitor.already-exchanged": 1,
  });

  const passed = await guest();
  const pass = signVisitorPass({ leadId: passed, version: 1 });
  await visit(passed, { pass });
  await visit(await guest(), { entrance: "api" });
  await visit(await guest());
  // A frame's lead id beside the pass of the main site.
  await visit(await guest(), { pass, entrance: "socket" });
  await visit(await guest(), { sessionUserId: crypto.randomUUID() });
  const total = await counts();
  expect(total).toEqual({
    "page.returning.exchange": 2,
    "page.returning.new-visitor.already-exchanged": 1,
    "page.returning.unchanged.pass": 1,
    "api.returning.exchange": 1,
    "socket.returning.other-visitor.pass": 1,
    "page.account.unchanged.login": 1,
  });
  expect(created.some((id) => JSON.stringify(total).includes(id))).toBe(false);
  expect(warn).not.toHaveBeenCalled();
});

it("records no exchange and notes a pass that came back", async () => {
  const leadId = await guest();
  await visit(leadId);
  expect(
    await db.$count(
      visitorPassExchanges,
      eq(visitorPassExchanges.leadId, leadId),
    ),
  ).toBe(0);
  expect((await loadVisitorFacts(leadId))?.passSeenAt).toBeNull();
  await visit(leadId, { pass: signVisitorPass({ leadId, version: 1 }) });
  expect((await loadVisitorFacts(leadId))?.passSeenAt).toBeInstanceOf(Date);
});

it("never rejects when the lookup fails", async () => {
  await visit("not-a-uuid");
  expect(warn).toHaveBeenCalledTimes(1);
});

it("takes the start back when its row is deleted", async () => {
  const at = Date.now();
  const look = (seconds: number): Promise<Date | null> =>
    visitorPassStartedAt(new Date(at + seconds * 1000));
  expect(await look(0)).toBeNull();
  const startedAt = new Date("2026-12-01T00:00:00Z");
  await db.insert(visitorPassStart).values({ startedAt });
  try {
    expect(await look(31)).toEqual(startedAt);
  } finally {
    await db.delete(visitorPassStart);
  }
  expect(await look(40)).toEqual(startedAt);
  expect(await look(62)).toBeNull();
});
