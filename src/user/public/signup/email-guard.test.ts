/**
 * Signup anti-farming email guard (requires the dev DB; mails go to .invalid):
 * - the exact address of an existing account (case-folded) is rejected
 * - an alias of an existing inbox (gmail dots, +tags) may sign up; the
 *   accounts then share one free pool (credits/anti-farming/guards.test.ts)
 * - disposable domains (and their subdomains) are rejected
 * - rotating temp-mail domains are rejected by their MX host (fake resolver,
 *   no real DNS); DNS errors and timeouts fail open
 * - a normal distinct email still signs up
 */

import { and, eq, gte, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { antiFarmingEvents } from "@/credits/anti-farming/db";

import signupEndpoints from "./definition";
import {
  hasDisposableMx,
  MX_LOOKUP_TIMEOUT_MS,
  type MxResolver,
  setMxResolverForTests,
} from "./disposable-mx";
import { findUserByEmail } from "./email-guard";
import { scopedTranslation } from "./i18n";

const { t } = scopedTranslation.scopedT(defaultLocale);
const createdUserIds: string[] = [];
const createdLeadIds: string[] = [];
const startedAt = new Date();
const EVENT_DOMAINS = [
  "gmail.com",
  "googlemail.com",
  "example-test.invalid",
  "mailinator.com",
  "inbox.yopmail.com",
  "rotating-temp.invalid",
];

/** Fake DNS: *.rotating-temp.invalid -> temp-mail MX, slow.invalid hangs, rest NXDOMAIN */
let mxLookups: string[] = [];
const fakeResolver: MxResolver = async (domain) => {
  mxLookups.push(domain);
  if (domain.endsWith("rotating-temp.invalid")) {
    return ["mx.smtp.is"];
  }
  if (domain === "normal-mx.invalid") {
    return ["mx1.mail.example.org"];
  }
  if (domain === "slow.invalid") {
    return new Promise<string[]>(() => undefined);
  }
  return Promise.reject(new Error("ENOTFOUND"));
};

beforeAll(() => {
  setMxResolverForTests(fakeResolver);
});

/** Events this file recorded (scoped to its run window + domains) */
async function recordedEvents(): Promise<
  Array<{ kind: string; domain: string | null }>
> {
  const rows = await db
    .select({
      kind: antiFarmingEvents.kind,
      domain: antiFarmingEvents.emailDomain,
    })
    .from(antiFarmingEvents)
    .where(
      and(
        gte(antiFarmingEvents.createdAt, startedAt),
        inArray(antiFarmingEvents.emailDomain, EVENT_DOMAINS),
      ),
    );
  return rows;
}

function tag(): string {
  return `${String(Date.now())}${String(Math.floor(Math.random() * 1e6))}`;
}

async function createGuestLead(): Promise<string> {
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
  createdLeadIds.push(lead.id);
  return lead.id;
}

async function signup(
  email: string,
): Promise<{ success: boolean; message: string }> {
  const leadId = await createGuestLead();
  const res = await sendTestRequest({
    toolExecutionContext: undefined,
    endpoint: signupEndpoints.POST,
    data: {
      privateName: "Email Guard",
      publicName: "EmailGuard",
      email,
      password: "SecurePass123",
      confirmPassword: "SecurePass123",
      acceptTerms: true,
      subscribeToNewsletter: false,
    },
    user: { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
  });
  if (res.success) {
    const created = await findUserByEmail(email, null);
    if (created) {
      createdUserIds.push(created.id);
    }
    return { success: true, message: "" };
  }
  return { success: false, message: res.message };
}

/** An account on `email`. Created on a throwaway address first: the
 * one-minute code cooldown per inbox would otherwise hold back the alias. */
async function seedUser(email: string): Promise<void> {
  const res = await createTestUser(
    `seed${tag()}@example-test.invalid`,
    "EmailGuardSeed",
  );
  expect(res.success, JSON.stringify(res)).toBe(true);
  if (res.success) {
    createdUserIds.push(res.data.user.id);
    await db.update(users).set({ email }).where(eq(users.id, res.data.user.id));
  }
}

afterAll(async () => {
  setMxResolverForTests(null);
  await db
    .delete(antiFarmingEvents)
    .where(
      and(
        gte(antiFarmingEvents.createdAt, startedAt),
        inArray(antiFarmingEvents.emailDomain, EVENT_DOMAINS),
      ),
    );
  for (const id of createdUserIds) {
    await deleteTestUser(id);
  }
  if (createdLeadIds.length > 0) {
    await db.delete(leads).where(inArray(leads.id, createdLeadIds));
  }
});

describe("signup email guard", () => {
  it("accepts a gmail dot/+tag alias of an existing account", async () => {
    const id = tag();
    await seedUser(`abc${id}@gmail.com`);
    const res = await signup(`a.b.c${id}+x@gmail.com`);
    expect(res.success, res.message).toBe(true);
    // googlemail.com is the same inbox (own seed: one code per inbox a minute)
    const id2 = tag();
    await seedUser(`abc${id2}@gmail.com`);
    const res2 = await signup(`abc${id2}@googlemail.com`);
    expect(res2.success, res2.message).toBe(true);
  }, 60_000);

  it("accepts a +tag alias on any provider", async () => {
    const id = tag();
    await seedUser(`user${id}@example-test.invalid`);
    const res = await signup(`User${id}+promo@example-test.invalid`);
    expect(res.success, res.message).toBe(true);
  }, 60_000);

  it("rejects the exact address of an existing account, case-folded", async () => {
    const id = tag();
    await seedUser(`same${id}@example-test.invalid`);
    const res = await signup(`Same${id}@Example-Test.invalid`);
    expect(res.success).toBe(false);
    expect(res.message).toBe(t("errors.conflict.detail"));
  }, 60_000);

  it("rejects disposable domains and their subdomains", async () => {
    const res = await signup(`farm${tag()}@mailinator.com`);
    expect(res.success).toBe(false);
    expect(res.message).toBe(t("errors.disposableEmail.detail"));
    const sub = await signup(`farm${tag()}@inbox.yopmail.com`);
    expect(sub.success).toBe(false);
    expect(sub.message).toBe(t("errors.disposableEmail.detail"));
  }, 60_000);

  it("rejects a rotating temp-mail domain by its MX host", async () => {
    const res = await signup(`pen${tag()}@rotating-temp.invalid`);
    expect(res.success).toBe(false);
    expect(res.message).toBe(t("errors.disposableEmail.detail"));
  }, 60_000);

  it("still signs up a normal distinct email", async () => {
    const id = tag();
    await seedUser(`first${id}@example-test.invalid`);
    const res = await signup(`second${id}@example-test.invalid`);
    expect(res.success, res.message).toBe(true);
  }, 60_000);

  it("records an anti-farming event per disposable rejection, none for aliases", async () => {
    const events = await recordedEvents();
    const count = (kind: string, domain: string): number =>
      events.filter((e) => e.kind === kind && e.domain === domain).length;
    // The alias signal is recorded when the account is created, not on submit.
    expect(count("duplicate_email", "gmail.com")).toBe(0);
    expect(count("duplicate_email", "example-test.invalid")).toBe(0);
    expect(count("disposable_email", "mailinator.com")).toBe(1);
    expect(count("disposable_email", "inbox.yopmail.com")).toBe(1);
    expect(count("disposable_email", "rotating-temp.invalid")).toBe(1);
  }, 60_000);
});

describe("disposable MX lookup", () => {
  it("flags temp-mail MX hosts and caches per domain", async () => {
    mxLookups = [];
    expect(await hasDisposableMx("a.rotating-temp.invalid")).toBe(true);
    expect(await hasDisposableMx("A.Rotating-Temp.invalid.")).toBe(true);
    expect(await hasDisposableMx("normal-mx.invalid")).toBe(false);
    expect(await hasDisposableMx("normal-mx.invalid")).toBe(false);
    expect(mxLookups).toEqual(["a.rotating-temp.invalid", "normal-mx.invalid"]);
  });

  it("fails open on DNS errors without caching them", async () => {
    mxLookups = [];
    expect(await hasDisposableMx("nxdomain.invalid")).toBe(false);
    expect(await hasDisposableMx("nxdomain.invalid")).toBe(false);
    expect(mxLookups).toEqual(["nxdomain.invalid", "nxdomain.invalid"]);
  });

  it("fails open on a DNS timeout", async () => {
    const started = Date.now();
    expect(await hasDisposableMx("slow.invalid")).toBe(false);
    const took = Date.now() - started;
    expect(took).toBeGreaterThanOrEqual(MX_LOOKUP_TIMEOUT_MS - 50);
    expect(took).toBeLessThan(MX_LOOKUP_TIMEOUT_MS + 2000);
  }, 10_000);
});
