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
  awaitPendingIpLink,
  createAnonymousLead,
  ensureGuestIpLinks,
  isServerSideIp,
  validateLeadIdExists,
} from "./middleware-ops";

const logger = createEndpointLogger(false, defaultLocale);
const createdLeadIds: string[] = [];
let nextFixturePool = 0;

/** Use one IPv6 documentation /64 per case, in this suite's own range. */
function freshPublicIp(): string {
  nextFixturePool++;
  return `2001:db8:31ad:${nextFixturePool.toString(16)}::1`;
}

/** Only the same browser is linked. */
const BROWSER = "ip-link-test-browser";

async function insertGuestLead(
  ip: string,
  extra: Record<string, boolean | string | null>,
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
        userAgent: BROWSER,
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
  userAgent = BROWSER,
): Promise<string> {
  const leadId = await createAnonymousLead(
    { ipAddress: ip, userAgent, browserSession: true },
    defaultLocale,
    logger,
    performance.now() + GUEST_LEAD_DB_BUDGET_MS,
  );
  createdLeadIds.push(leadId);
  // The same-IP link runs after the request's deadline-bound insert.
  await awaitPendingIpLink(leadId);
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

  it("returns the lead before its same-IP link runs; the link follows", async () => {
    const ip = freshPublicIp();
    const guest = await insertGuestLead(ip, {});
    const peerLocked = Promise.withResolvers<void>();
    const releasePeer = Promise.withResolvers<void>();
    const lock = db.transaction(async (tx) => {
      // Block the link's foreign-key check without blocking the new lead.
      await tx.select({ id: leads.id }).from(leads).where(eq(leads.id, guest)).for("update");
      peerLocked.resolve();
      await releasePeer.promise;
    });
    let leadId: string;
    try {
      await Promise.race([peerLocked.promise, lock]);
      leadId = await createAnonymousLead(
        { ipAddress: ip, userAgent: BROWSER, browserSession: true },
        defaultLocale,
        logger,
        performance.now() + GUEST_LEAD_DB_BUDGET_MS,
      );
      createdLeadIds.push(leadId);
      expect(await linkedIds(leadId)).toEqual([]);
    } finally {
      releasePeer.resolve();
      await lock;
    }
    await awaitPendingIpLink(leadId);
    expect(await linkedIds(leadId)).toEqual([guest]);
  });

  it("ensureGuestIpLinks links an unlinked guest before its first wallet, once", async () => {
    const ip = freshPublicIp();
    const peerA = await insertGuestLead(ip, {});
    const peerB = await insertGuestLead(ip, {});
    // A lead whose post-commit link never ran (other node, failed twice).
    const orphan = await insertGuestLead(ip, {});
    await ensureGuestIpLinks(orphan, logger);
    expect((await linkedIds(orphan)).toSorted()).toEqual(
      [peerA, peerB].toSorted(),
    );
    // Already linked: a second call adds no edges past the fan-out cap.
    await insertGuestLead(ip, {});
    await ensureGuestIpLinks(orphan, logger);
    expect(await linkedIds(orphan)).toHaveLength(2);
  });

  it("links a newcomer to the most recently seen guests of its IP", async () => {
    // The lookup walks the (ip, last seen) index newest first and stops at the
    // fan-out cap (prod 2026-12-19: an unordered LIMIT seq-scanned leads).
    const ip = freshPublicIp();
    const oldest = await insertGuestLead(ip, {});
    await db
      .update(leads)
      .set({ createdAt: new Date(Date.now() - 60 * 60 * 1000), updatedAt: new Date(Date.now() - 60 * 60 * 1000) })
      .where(eq(leads.id, oldest));
    const recentA = await insertGuestLead(ip, {});
    const recentB = await insertGuestLead(ip, {});
    const newcomer = await visit(ip);
    expect((await linkedIds(newcomer)).toSorted()).toEqual(
      [recentA, recentB].toSorted(),
    );
  });

  it("flags a declared crawler lead as a bot and never links it into a guest pool", async () => {
    // Prod 2026-12-08: 19k unflagged HeadlessChrome leads behind one IP chained
    // a 21k-lead guest pool whose walk hit the 15 s statement timeout.
    const ip = freshPublicIp();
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
    const cubot =
      "Mozilla/5.0 (Linux; Android 10; CUBOT X30) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
    const guest = await insertGuestLead(ip, { userAgent: cubot });
    const browser = await visit(ip, cubot);
    const [browserRow] = await db
      .select({ isBot: leads.isBot })
      .from(leads)
      .where(eq(leads.id, browser));
    expect(browserRow?.isBot).toBe(false);
    const links = await linkedIds(browser);
    expect(links).toContain(guest);
    expect(links).not.toContain(headless);
  });

  it("leaves other browsers on the same IP alone", async () => {
    const ip = freshPublicIp();
    await insertGuestLead(ip, {});
    expect(await linkedIds(await visit(ip, "another-browser"))).toEqual([]);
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
      Array.from({ length: 6 }, () =>
        visit(ip),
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

  it("provisions concurrent guests against a large same-IP group and many unmatched IPs within the guest budget", async () => {
    const bigIp = freshPublicIp();
    const bulk = (ip: string, n: number): Array<typeof leads.$inferInsert> =>
      Array.from({ length: n }, (_, i) => ({
        email: null,
        businessName: "",
        country: "GLOBAL" as const,
        language: "en" as const,
        source: LeadSource.WEBSITE,
        status: LeadStatus.WEBSITE_USER,
        metadata: {
          anonymous: true,
          ipAddress: ip,
          ipKey: ipPoolKey(ip),
          userAgent: `ip-link-load-${String(i)}-${String(Math.random())}`,
        },
      }));
    // Carrier-NAT sized group plus unrelated rows so a leads_pkey walk
    // (ORDER BY leads.id + LIMIT on the leads table, prod 2026-12-14) would
    // scan thousands of rows for every visitor with no same-IP match.
    const seeded = await db
      .insert(leads)
      .values([
        ...bulk(bigIp, 1500),
        ...bulk(`198.51.100.${String(1 + Math.floor(Math.random() * 254))}`, 3000),
      ])
      .returning({ id: leads.id });
    for (const row of seeded) {
      createdLeadIds.push(row.id);
    }

    const timed = async (ip: string): Promise<number> => {
      const started = performance.now();
      await visit(ip);
      return performance.now() - started;
    };
    const unmatched = Array.from(
      { length: 10 },
      (_, i) => `192.0.2.${String(10 + i)}`,
    );
    const durations = await Promise.all([
      ...Array.from({ length: 20 }, () => timed(bigIp)),
      ...unmatched.map((ip) => timed(ip)),
    ]);
    const worst = Math.max(...durations);
    expect(worst).toBeLessThan(GUEST_LEAD_DB_BUDGET_MS);
  }, 60_000);
});
