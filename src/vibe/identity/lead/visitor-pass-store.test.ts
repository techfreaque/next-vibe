/** Requires the dev DB, like the other lead repository tests. */

import { afterAll, expect, it, mock } from "bun:test";
import { eq, inArray } from "drizzle-orm";

import { newsletterSubscriptions } from "@/newsletter/db";
import { NewsletterSubscriptionStatus } from "@/newsletter/enum";

import { defaultLocale } from "../../core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "../../core/i18n/core/language-utils";
import { db } from "../../database";
import { createEndpointLogger } from "../../logger/server";
import type { EndpointLogger } from "../../logger/types";
import { leads, visitorPassExchanges } from "./db";
import { LeadSource, LeadStatus } from "./enum";
import { BARE_ID_WINDOW_MS } from "./visitor-identity";
import { readVisitorPass } from "./visitor-pass";
import {
  issueVisitorPass,
  loadVisitorFacts,
  purgeEndedExchanges,
  resolveVisitor,
  type ResolvedVisitor,
  visitorClient,
} from "./visitor-pass-store";

const FIREFOX = "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Firefox/140.0";
const CHROME = "Mozilla/5.0 (X11; Linux x86_64) Chrome/140.0 Safari/537.36";
const start = new Date();
const now = new Date(start.getTime() + 60_000);
const home = visitorClient("203.0.113.7", FIREFOX);
const error = mock<EndpointLogger["error"]>();
const logger = { ...createEndpointLogger(false, defaultLocale), error };
const created: string[] = [];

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
    })
    .returning({ id: leads.id });
  created.push(lead.id);
  return lead.id;
}

const visit = (
  bareLeadId: string,
  client = home,
  at = now,
): Promise<ResolvedVisitor> =>
  resolveVisitor(
    { pass: null, bareLeadId, sessionUserId: null, client },
    start,
    at,
    logger,
  );

afterAll(async () => {
  await db
    .delete(newsletterSubscriptions)
    .where(inArray(newsletterSubscriptions.leadId, created));
  await db.delete(leads).where(inArray(leads.id, created));
});

it("gives one browser its pass, also when its requests run in parallel", async () => {
  const leadId = await guest();
  const answers = await Promise.all([visit(leadId), visit(leadId), visit(leadId)]);
  for (const { decision, pass } of answers) {
    expect(decision).toMatchObject({ kind: "issue", leadId });
    expect(readVisitorPass(pass ?? "")).toEqual({ leadId, version: 1 });
  }
  const other = await visit(leadId, visitorClient("198.51.100.9", CHROME));
  expect(other.pass).toBeNull();
  expect(other.decision).toMatchObject({
    kind: "new",
    reason: "already-exchanged",
  });
  expect(error).toHaveBeenCalledTimes(1);
});

it("notes when the pass came back and closes the exchange after that", async () => {
  const leadId = await guest();
  const { pass } = await visit(leadId);
  const back = await resolveVisitor(
    {
      pass: readVisitorPass(pass ?? ""),
      bareLeadId: leadId,
      sessionUserId: null,
      client: home,
    },
    start,
    now,
    logger,
  );
  expect(back).toEqual({ decision: { kind: "proven", leadId }, pass: null });
  expect((await loadVisitorFacts(leadId))?.passSeenAt).toEqual(now);
  const later = await visit(leadId, home, new Date(now.getTime() + 3_600_000));
  expect(later.decision.kind).toBe("new");
});

it("ends a pass when the version is raised", async () => {
  const leadId = await guest();
  const pass = readVisitorPass((await issueVisitorPass(leadId)) ?? "");
  await db.update(leads).set({ passVersion: 2 }).where(eq(leads.id, leadId));
  const { decision } = await resolveVisitor(
    { pass, bareLeadId: leadId, sessionUserId: null, client: home },
    start,
    now,
    logger,
  );
  expect(decision).toMatchObject({ kind: "new", reason: "ended-pass" });
  expect(await issueVisitorPass(crypto.randomUUID())).toBeNull();
});

it("sees an address on record that is not on the visitor itself", async () => {
  const leadId = await guest();
  expect((await loadVisitorFacts(leadId))?.hasEmail).toBe(false);
  await db.insert(newsletterSubscriptions).values({
    email: `pass-${leadId}@example.invalid`,
    status: NewsletterSubscriptionStatus.SUBSCRIBED,
    leadId,
  });
  expect((await visit(leadId)).decision).toMatchObject({ reason: "has-email" });
});

it("stores no address and never matches two unknown networks", async () => {
  const leadId = await guest();
  await visit(leadId);
  const [row] = await db
    .select()
    .from(visitorPassExchanges)
    .where(eq(visitorPassExchanges.leadId, leadId));
  expect(JSON.stringify(row)).not.toContain("203.0.113");
  expect(row.browser).toBe("Firefox/Linux");
  expect(visitorClient(null, FIREFOX).networkHash).not.toBe(
    visitorClient(null, FIREFOX).networkHash,
  );
});

it("keeps exchange records until the window has ended", async () => {
  const end = start.getTime() + BARE_ID_WINDOW_MS;
  expect(await purgeEndedExchanges(null, new Date(end))).toBe(0);
  expect(await purgeEndedExchanges(start, new Date(end - 1))).toBe(0);
  expect(await purgeEndedExchanges(start, new Date(end))).toBeGreaterThan(0);
});
