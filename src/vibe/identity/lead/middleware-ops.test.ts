/**
 * Same-IP guest linking must skip server traffic: the HA health probe's
 * admin-flagged lead (ipLinkExempt) and, in production, loopback/private
 * client IPs (deploy warmup, probes over docker/WireGuard).
 * Requires the dev DB, like the other lead/credits repository tests.
 */

import { afterAll, describe, expect, it } from "bun:test";
import { eq, inArray, or } from "drizzle-orm";

import { defaultLocale } from "../../core/i18n/core/config";
import { db } from "../../database";
import { createEndpointLogger } from "../../logger/server";
import { GUEST_LEAD_DB_BUDGET_MS } from "../../realtime/core/proxy-timing";
import { leadLeadLinks, leads } from "./db";
import { LeadSource, LeadStatus } from "./enum";
import { IP_LINK_EXEMPT_METADATA_KEY, ipPoolKey } from "./ip-key";
import {
  createAnonymousLead,
  isServerSideIp,
  validateLeadIdExists,
} from "./middleware-ops";

const logger = createEndpointLogger(false, defaultLocale);
const createdLeadIds: string[] = [];

/** A fresh public TEST-NET-3 address per call so reruns never collide */
function freshPublicIp(): string {
  return `203.0.113.${String(1 + Math.floor(Math.random() * 254))}`;
}

async function insertGuestLead(
  ip: string,
  extra: Record<string, boolean | null>,
): Promise<string> {
  const [row] = await db
    .insert(leads)
    .values({
      email: null,
      businessName: "",
      country: "GLOBAL",
      language: "en",
      source: LeadSource.WEBSITE,
      status: LeadStatus.WEBSITE_USER,
      metadata: {
        anonymous: true,
        ipAddress: ip,
        ipKey: ipPoolKey(ip),
        userAgent: `ip-link-test-${String(Math.random())}`,
        ...extra,
      },
    })
    .returning({ id: leads.id });
  expect(row).toBeDefined();
  const id = row?.id ?? "";
  createdLeadIds.push(id);
  return id;
}

async function linkedIds(leadId: string): Promise<string[]> {
  const rows = await db
    .select()
    .from(leadLeadLinks)
    .where(
      or(eq(leadLeadLinks.leadId1, leadId), eq(leadLeadLinks.leadId2, leadId)),
    );
  return rows.map((r) => (r.leadId1 === leadId ? r.leadId2 : r.leadId1));
}

async function visit(
  ip: string,
  userAgent = `ip-link-visit-${String(Math.random())}`,
): Promise<string> {
  const leadId = await createAnonymousLead(
    { ipAddress: ip, userAgent },
    defaultLocale,
    logger,
    performance.now() + GUEST_LEAD_DB_BUDGET_MS,
  );
  createdLeadIds.push(leadId);
  return leadId;
}

afterAll(async () => {
  if (createdLeadIds.length > 0) {
    await db
      .delete(leadLeadLinks)
      .where(
        or(
          inArray(leadLeadLinks.leadId1, createdLeadIds),
          inArray(leadLeadLinks.leadId2, createdLeadIds),
        ),
      );
    await db.delete(leads).where(inArray(leads.id, createdLeadIds));
  }
});

describe("isServerSideIp", () => {
  it("treats loopback/private client IPs as the server only in production", () => {
    for (const ip of ["127.0.0.1", "::1", "10.23.0.2", "172.18.0.1"]) {
      expect(isServerSideIp(ip, true)).toBe(true);
      expect(isServerSideIp(ip, false)).toBe(false);
    }
    for (const ip of ["203.0.113.7", "2600::1"]) {
      expect(isServerSideIp(ip, true)).toBe(false);
    }
  });
});

describe("linkLeadsByIp", () => {
  it("links a new guest to same-IP guests but never to an ipLinkExempt lead", async () => {
    const ip = freshPublicIp();
    const probe = await insertGuestLead(ip, {
      [IP_LINK_EXEMPT_METADATA_KEY]: true,
    });
    const guest = await insertGuestLead(ip, {});
    const legacyGuest = await insertGuestLead(ip, { ipKey: null });

    const newcomer = await visit(ip);
    expect(
      await validateLeadIdExists(
        newcomer,
        performance.now() + GUEST_LEAD_DB_BUDGET_MS,
      ),
    ).toBe(true);
    await expect(
      validateLeadIdExists(newcomer, performance.now() - 1),
    ).rejects.toThrow("Guest lead database deadline exceeded");
    const links = await linkedIds(newcomer);

    expect(links).toContain(guest);
    expect(links).toContain(legacyGuest);
    expect(links).not.toContain(probe);
    expect(await linkedIds(probe)).toEqual([]);
  });

  it("flags a declared crawler lead as a bot and never links it into a guest pool", async () => {
    // Prod 2026-12-08: 19k unflagged HeadlessChrome leads behind one IP chained
    // a 21k-lead guest pool whose walk hit the 15 s statement timeout.
    const ip = freshPublicIp();
    const guest = await insertGuestLead(ip, {});
    const headless = await visit(
      ip,
      `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/156.0.0.0 Safari/537.36 run-${String(Math.random())}`,
    );
    const [row] = await db
      .select({ isBot: leads.isBot })
      .from(leads)
      .where(eq(leads.id, headless));
    expect(row?.isBot).toBe(true);
    expect(await linkedIds(headless)).toEqual([]);

    // A real browser behind the same IP still joins the guest pool, and the
    // bot lead is not a link target either.
    const browser = await visit(
      ip,
      `Mozilla/5.0 (Linux; Android 10; CUBOT X30) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 run-${String(Math.random())}`,
    );
    const [browserRow] = await db
      .select({ isBot: leads.isBot })
      .from(leads)
      .where(eq(leads.id, browser));
    expect(browserRow?.isBot).toBe(false);
    const links = await linkedIds(browser);
    expect(links).toContain(guest);
    expect(links).not.toContain(headless);
  });

  it("caps ip_match fan-out to 2 peers per new guest lead", async () => {
    const ip = freshPublicIp();
    for (let i = 0; i < 5; i += 1) {
      await insertGuestLead(ip, {});
    }

    const newcomer = await visit(ip);
    const links = await linkedIds(newcomer);
    expect(links.length).toBe(2);
  });

  it("handles concurrent same-IP anonymous lead creations deterministically without deadlock", async () => {
    const ip = freshPublicIp();
    const existing = [
      await insertGuestLead(ip, {}),
      await insertGuestLead(ip, {}),
      await insertGuestLead(ip, {}),
    ].toSorted();

    const concurrentIds = await Promise.all(
      Array.from({ length: 6 }, (_, idx) =>
        visit(ip, `concurrent-ip-link-${String(idx)}-${String(Math.random())}`),
      ),
    );
    expect(new Set(concurrentIds).size).toBe(6);
    const allIpLeads = new Set([...existing, ...concurrentIds]);
    for (const id of concurrentIds) {
      const links = await linkedIds(id);
      expect(links.length).toBeGreaterThanOrEqual(2);
      for (const linked of links) {
        expect(allIpLeads.has(linked)).toBe(true);
      }
    }
  });
});
