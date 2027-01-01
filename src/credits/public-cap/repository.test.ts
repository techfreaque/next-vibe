/**
 * Public free-tier cap: atomic increments, hard gate, single-request clamp,
 * per-lead / per-IP sub-caps. Requires the dev DB (same as other repository tests).
 */

import assert from "node:assert/strict";

import { and, eq, inArray, notInArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource } from "next-vibe/identity/lead/enum";
import { errorLogs } from "next-vibe/logger/error-monitor/db";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import { setSystemTime } from "bun:test";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { freePoolClaims } from "../anti-farming/db";
import { creditTransactions, creditWallets } from "../db";
import { CreditTransactionType } from "../enum";
import {
  HOURLY_SLOTS,
  PUBLIC_CAP_CREDIT_UPPER_BOUND,
  SLOT_RELEASE_STEPS,
  TIER_DAILY_LIMIT,
} from "./constants";
import {
  publicCapEvents,
  publicCapReservations,
  publicCapSpenders,
  publicFreeTierDailyCap,
} from "./db";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { slotOpensForCallerAt, slotStartOf } from "./pacing";
import { PublicCapRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

let saved: typeof publicFreeTierDailyCap.$inferSelect | undefined;
/** This hour's slot spend row before the tests (restored afterwards). */
let savedSlotSpend: number | undefined;
const testLeads: string[] = [];
const testIpHashes: string[] = [];
const testPools: string[] = [];
const testWallets: string[] = [];
const testDbLeadIds: string[] = [];
const testClaimAnchors: string[] = [];

/** Each case owns a documented IPv6 address and its persisted counter. */
function testIpAddress(): string {
  const suffix = crypto.randomUUID().replaceAll("-", "").slice(0, 24);
  const groups = suffix.match(/.{4}/g);
  assert(groups);
  const ipAddress = `2001:db8:${groups.join(":")}`;
  testIpHashes.push(PublicCapRepository.hashIp(ipAddress));
  return ipAddress;
}

/** A wallet with free usage recorded at `createdAt` (defaults to now). */
async function walletWithFreeUse(
  used: number,
  options?: { leadId?: string; createdAt?: Date },
): Promise<string> {
  const [wallet] = await db
    .insert(creditWallets)
    .values({
      freeCreditsRemaining: 0,
      ...(options?.leadId ? { leadId: options.leadId } : {}),
    })
    .returning({ id: creditWallets.id });
  assert(wallet, "test wallet missing");
  testWallets.push(wallet.id);
  const createdAt = options?.createdAt ?? new Date();
  const period = createdAt.toISOString().slice(0, 7);
  await db.insert(creditTransactions).values({
    walletId: wallet.id,
    amount: -used,
    balanceAfter: 0,
    type: CreditTransactionType.USAGE,
    freePeriodId: period,
    createdAt,
    metadata: { cost: used, freeCreditsUsed: used, packCreditsUsed: 0 },
  });
  return wallet.id;
}

function pool(tag: string): string {
  const key = `lead:cap-test-pool-${tag}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  testPools.push(key);
  return key;
}

function lead(tag: string): string {
  const id = `cap-test-${tag}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  testLeads.push(id);
  return id;
}

/** The hourly slot row the repository reads and writes for `now`. */
function slotRowKey(now: Date = new Date()): { day: string; key: string } {
  return {
    day: now.toISOString().slice(0, 10),
    key: String(now.getUTCHours()).padStart(2, "0"),
  };
}

async function readSlotSpend(): Promise<number | undefined> {
  const { day, key } = slotRowKey();
  const [row] = await db
    .select({ spend: publicCapSpenders.spend })
    .from(publicCapSpenders)
    .where(
      and(
        eq(publicCapSpenders.day, day),
        eq(publicCapSpenders.kind, "hour"),
        eq(publicCapSpenders.key, key),
      ),
    );
  return row?.spend;
}

/** Spend already booked in this hour's slot (drives the hourly stage). */
async function setSlotSpend(spend: number): Promise<void> {
  const { day, key } = slotRowKey();
  await db
    .insert(publicCapSpenders)
    .values({ day, kind: "hour", key, spend })
    .onConflictDoUpdate({
      target: [
        publicCapSpenders.day,
        publicCapSpenders.kind,
        publicCapSpenders.key,
      ],
      set: { spend },
    });
}

/** Cap row patch; this hour's slot starts empty unless a test sets it. */
async function setRow(
  patch: Partial<typeof publicFreeTierDailyCap.$inferInsert>,
  slotSpend = 0,
): Promise<void> {
  assert(saved, "cap row missing");
  await db
    .update(publicFreeTierDailyCap)
    // These cases are about the hour rule and what both rules share.
    .set({
      lastResetAt: new Date(),
      pacing: { ...saved.pacing, rule: "hours" },
      ...patch,
    })
    .where(eq(publicFreeTierDailyCap.id, saved.id));
  await setSlotSpend(slotSpend);
}

/**
 * A pool whose first hourly slot (cap / 24, no carry-over at 00:xx UTC) holds
 * 1,000 credits, so tests of the personal limit never hit the hourly slot
 * gate, whatever hour they run in.
 */
const SLOT_ROOMY_CAP = HOURLY_SLOTS * 1000;

/**
 * What this hour's slot may spend when nothing was spent before it: the
 * budget of every slot so far (quiet hours carry over).
 */
function slotAvailable(capAmount: number): number {
  return (capAmount * (new Date().getUTCHours() + 1)) / HOURLY_SLOTS;
}

/**
 * Put this hour's slot at `pressure` with nothing spent before it, so the
 * stage does not depend on the hour the test runs in. Daily spend stays at
 * most 75% of the cap: the end-of-day taper never interferes.
 */
async function setSlotPressure(
  capAmount: number,
  pressure: number,
  patch: Partial<typeof publicFreeTierDailyCap.$inferInsert> = {},
): Promise<void> {
  const slotSpend = slotAvailable(capAmount) * pressure;
  await setRow(
    {
      capAmount,
      spendToday: slotSpend,
      perLeadCap: 70,
      perIpCap: 130,
      ...patch,
    },
    slotSpend,
  );
}

/**
 * Pin the clock to this hour's last release step: the whole slot is released,
 * so only the stage decides (constants.ts SLOT_RELEASE_STEPS). Reset after
 * each test.
 */
function pinLastReleaseStep(): void {
  setSystemTime(new Date(slotStartOf(new Date()).getTime() + 59.5 * 60_000));
}

async function spend(): Promise<number> {
  const [row] = await db.select().from(publicFreeTierDailyCap).limit(1);
  return row?.spendToday ?? -1;
}

beforeAll(async () => {
  let [row] = await db.select().from(publicFreeTierDailyCap).limit(1);
  if (!row) {
    [row] = await db
      .insert(publicFreeTierDailyCap)
      .values({ capAmount: 500, spendToday: 0 })
      .returning();
  }
  saved = row;
  savedSlotSpend = await readSlotSpend();
});

afterAll(async () => {
  await setSlotSpend(savedSlotSpend ?? 0);
  if (saved) {
    await db
      .update(publicFreeTierDailyCap)
      .set({
        spendToday: saved.spendToday,
        capAmount: saved.capAmount,
        perLeadCap: saved.perLeadCap,
        perIpCap: saved.perIpCap,
        lastResetAt: saved.lastResetAt,
        pacing: saved.pacing,
      })
      .where(eq(publicFreeTierDailyCap.id, saved.id));
  }
  await db
    .delete(publicCapSpenders)
    .where(inArray(publicCapSpenders.key, [...testLeads, ...testIpHashes]));
  if (testPools.length > 0) {
    await db
      .delete(publicCapReservations)
      .where(inArray(publicCapReservations.poolKey, testPools));
  }
  if (testLeads.length > 0) {
    await db
      .delete(publicCapEvents)
      .where(inArray(publicCapEvents.leadId, testLeads));
  }
  if (testWallets.length > 0) {
    // Cascades to the test transactions.
    await db
      .delete(creditWallets)
      .where(inArray(creditWallets.id, testWallets));
  }
  if (testDbLeadIds.length > 0) {
    await db.delete(leads).where(inArray(leads.id, testDbLeadIds));
  }
  if (testClaimAnchors.length > 0) {
    await db
      .delete(freePoolClaims)
      .where(inArray(freePoolClaims.subnet, testClaimAnchors));
  }
});

it("counts every address of an IPv6 /64 as one guest", () => {
  const first = PublicCapRepository.hashIp("2001:db8:1:2::1");
  expect(PublicCapRepository.hashIp("2001:db8:1:2:ffff::9")).toBe(first);
  expect(PublicCapRepository.hashIp("2001:db8:1:3::1")).not.toBe(first);
});

describe("PublicCapRepository", () => {
  // One fixed clock for every case: 12:59:30 UTC of today, the last release
  // step of a midday hour. The hourly stage then neither refuses early in an
  // hour (released in steps, constants.ts SLOT_RELEASE_STEPS) nor sits at the
  // day's end, whatever minute the file runs in. Only the cases about time
  // set their own clock; the clock is reset after each case.
  beforeEach(() => {
    setSystemTime(new Date(new Date().setUTCHours(12, 59, 30, 0)));
  });

  afterEach(() => {
    setSystemTime();
  });

  it("sets a 25,000-credit cap and records charges beyond 10,000 credits", async () => {
    // Unused hours carry over: after 18:59 UTC this charge no longer fills the
    // hourly slot, so the test runs at midday.
    setSystemTime(new Date(new Date().setUTCHours(12, 59, 30, 0)));
    await setRow({ spendToday: 9_999.75 });
    const updated = await PublicCapRepository.updateCap(25_000, logger, t, {
      perLeadCap: 21_000,
      perIpCap: 22_000,
    });
    expect(updated.success).toBe(true);

    const leadId = lead("high-spend");
    const ipAddress = testIpAddress();
    const poolKey = pool("high-spend");
    const cost = 10_000.5;
    const admission = await PublicCapRepository.gate(
      {
        leadId,
        ipAddress,
        expectedCost: cost,
        model: "fixture",
        reservation: { poolKey, spendable: cost },
      },
      logger,
      defaultLocale,
    );
    assert(admission.success);
    expect(admission.data.reservationId).toBeDefined();
    await PublicCapRepository.settleSpend(cost, logger, {
      leadId,
      ipAddress,
      poolKey,
    });

    expect(await PublicCapRepository.getStatus(logger, t)).toMatchObject({
      success: true,
      data: {
        capAmount: 25_000,
        spendToday: 20_000.25,
        remainingToday: 4_999.75,
        perLeadCap: 21_000,
        perIpCap: 22_000,
        topSpenders: expect.arrayContaining([
          { kind: "lead", key: leadId, spend: cost },
          {
            kind: "ip",
            key: PublicCapRepository.hashIp(ipAddress),
            spend: cost,
          },
        ]),
      },
    });
    const events = await db
      .select()
      .from(publicCapEvents)
      .where(eq(publicCapEvents.leadId, leadId));
    expect(events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: "stage-slot-full",
          cost,
          spendToday: 20_000.25,
          capAmount: 25_000,
        }),
        expect.objectContaining({
          kind: "threshold-80",
          cost,
          spendToday: 20_000.25,
          capAmount: 25_000,
        }),
      ]),
    );
  });

  it.each(["capAmount", "perLeadCap", "perIpCap"])(
    "rejects %s at the database's exclusive upper bound",
    (field) => {
      const request = {
        capAmount: 25_000,
        perLeadCap: 21_000,
        perIpCap: 22_000,
      };
      expect(definition.POST.requestSchema.safeParse(request).success).toBe(
        true,
      );
      expect(
        definition.POST.requestSchema.safeParse({
          ...request,
          [field]: PUBLIC_CAP_CREDIT_UPPER_BOUND,
        }).success,
      ).toBe(false);
    },
  );

  it("returns a validation error when PostgreSQL rejects a cap amount", async () => {
    await setRow({ spendToday: 0, capAmount: 25_000, perIpCap: 22_000 });
    const result = await PublicCapRepository.updateCap(26_000, logger, t, {
      perIpCap: PUBLIC_CAP_CREDIT_UPPER_BOUND,
    });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
      message: t("repository.capAmountOverflow"),
    });
    expect(await PublicCapRepository.getStatus(logger, t)).toMatchObject({
      success: true,
      data: { capAmount: 25_000, perIpCap: 22_000 },
    });
  });

  it("parallel increments are atomic (no lost updates)", async () => {
    await setRow({ spendToday: 0, capAmount: 1000 });
    await Promise.all(
      Array.from({ length: 40 }, () =>
        PublicCapRepository.incrementSpend(1.5, logger),
      ),
    );
    expect(await spend()).toBeCloseTo(60, 5);
  });

  it("rejects all requests once the cap is reached", async () => {
    await setRow({ spendToday: 100, capAmount: 100 });
    const res = await PublicCapRepository.gate(
      {
        leadId: lead("a"),
        ipAddress: undefined,
        expectedCost: 0.1,
        model: "m",
      },
      logger,
      defaultLocale,
    );
    expect(res.success).toBe(false);
  });

  it("refuses a near-empty pool as platform-wide exhausted, not as the caller's own limit", async () => {
    // Prod 2026-12-14: 21,997.62 of 22,000 used, 2.38 left, every request needs more.
    await setRow({ spendToday: 21997.62, capAmount: 22000, perLeadCap: 22000 });
    const res = await PublicCapRepository.gate(
      {
        leadId: lead("near-empty"),
        ipAddress: undefined,
        expectedCost: 5,
        model: "m",
      },
      logger,
      defaultLocale,
    );
    assert(!res.success);
    expect(res.message).toContain("Too much traffic today");
    expect(res.message).toContain(
      "More people came today than we can serve for free.",
    );
    expect(res.allowance).toMatchObject({
      scope: "pool",
      remaining: 0,
      poolExhausted: true,
    });
    const events = await db
      .select()
      .from(publicCapEvents)
      .where(eq(publicCapEvents.kind, "global-cap"));
    expect(events.length).toBeGreaterThan(0);
    const got = await PublicCapRepository.getStatus(logger, t);
    assert(got.success);
    expect(got.data.stage).toBe("exhausted");
  });

  it("logs planned pool refusals (global-cap, single-request) at info, never warn", async () => {
    const info = vi.spyOn(logger, "info");
    const warn = vi.spyOn(logger, "warn");
    try {
      await setRow({ spendToday: 99, capAmount: 100, perLeadCap: 100 });
      const single = await PublicCapRepository.gate(
        {
          leadId: lead("plan-a"),
          ipAddress: undefined,
          expectedCost: 5,
          model: "m",
        },
        logger,
        defaultLocale,
      );
      expect(single.success).toBe(false);
      await setRow({ spendToday: 100, capAmount: 100 });
      const global = await PublicCapRepository.gate(
        {
          leadId: lead("plan-b"),
          ipAddress: undefined,
          expectedCost: 1,
          model: "m",
        },
        logger,
        defaultLocale,
      );
      expect(global.success).toBe(false);
      expect(info).toHaveBeenCalledWith(
        "[PublicCap] single-request: free-tier request refused",
        expect.objectContaining({ kind: "single-request" }),
      );
      expect(info).toHaveBeenCalledWith(
        "[PublicCap] global-cap: free-tier request refused",
        expect.objectContaining({ kind: "global-cap" }),
      );
      expect(warn).not.toHaveBeenCalled();
    } finally {
      info.mockRestore();
      warn.mockRestore();
    }
  });

  it("tapers expensive requests once 80% of the pool is spent", async () => {
    await setRow({ spendToday: 4800, capAmount: 5000, perLeadCap: 5000 });
    // 200 left: the ceiling is 2 credits per request.
    const refused = await PublicCapRepository.gate(
      {
        leadId: lead("taper-a"),
        ipAddress: undefined,
        expectedCost: 8,
        model: "m",
      },
      logger,
      defaultLocale,
    );
    assert(!refused.success);
    expect(refused.allowance).toEqual({
      scope: "pool",
      remaining: 2,
      requestedCredits: 8,
      taper: true,
      resetsAt: expect.any(String),
    });
    const cheap = await PublicCapRepository.gate(
      {
        leadId: lead("taper-b"),
        ipAddress: undefined,
        expectedCost: 1.3,
        model: "m",
      },
      logger,
      defaultLocale,
    );
    expect(cheap.success).toBe(true);
  });

  it("rejects a single request larger than the remaining pool", async () => {
    await setRow({ spendToday: 99, capAmount: 100 });
    const res = await PublicCapRepository.gate(
      {
        leadId: lead("b"),
        ipAddress: undefined,
        expectedCost: 5,
        model: "m",
      },
      logger,
      defaultLocale,
    );
    assert(!res.success);
    expect(res.allowance).toEqual({
      scope: "pool",
      remaining: 0.5,
      requestedCredits: 5,
      poolExhausted: true,
      resetsAt: expect.any(String),
    });
    const ok = await PublicCapRepository.gate(
      {
        leadId: lead("c"),
        ipAddress: undefined,
        expectedCost: 0.5,
        model: "m",
      },
      logger,
      defaultLocale,
    );
    expect(ok.success).toBe(true);
  });

  it("per-lead sub-cap blocks the outlier while others proceed", async () => {
    await setRow({ spendToday: 0, capAmount: 1000, perLeadCap: 10 });
    const abuser = lead("abuser");
    const other = lead("other");
    await PublicCapRepository.incrementSpend(10, logger, { leadId: abuser });
    const blocked = await PublicCapRepository.gate(
      { leadId: abuser, ipAddress: undefined, expectedCost: 1, model: "m" },
      logger,
      defaultLocale,
    );
    const fine = await PublicCapRepository.gate(
      { leadId: other, ipAddress: undefined, expectedCost: 1, model: "m" },
      logger,
      defaultLocale,
    );
    expect(blocked.success).toBe(false);
    expect(fine.success).toBe(true);
  });

  it("tells the client why, what is left today and when it resets", async () => {
    await setRow({ spendToday: 0, capAmount: 1000, perLeadCap: 10 });
    const id = lead("allowance");
    await PublicCapRepository.incrementSpend(8, logger, { leadId: id });
    const caller = await PublicCapRepository.gate(
      { leadId: id, ipAddress: undefined, expectedCost: 3, model: "m" },
      logger,
      defaultLocale,
    );
    assert(!caller.success);
    expect(caller.allowance?.scope).toBe("caller");
    expect(caller.allowance?.remaining).toBeCloseTo(2, 5);
    expect(caller.allowance?.requestedCredits).toBe(3);
    expect(new Date(caller.allowance?.resetsAt ?? 0).getTime()).toBeGreaterThan(
      Date.now(),
    );

    await setRow({ spendToday: 1000, capAmount: 1000 });
    const pooled = await PublicCapRepository.gate(
      {
        leadId: lead("pool"),
        ipAddress: undefined,
        expectedCost: 1,
        model: "m",
      },
      logger,
      defaultLocale,
    );
    assert(!pooled.success);
    expect(pooled.allowance).toEqual({
      scope: "pool",
      remaining: 0,
      poolExhausted: true,
      resetsAt: expect.any(String),
    });
  });

  it.each([
    { settled: 69.2, remaining: 0.8 },
    { settled: 69.204, remaining: 0.796 },
  ])(
    "returns an affordable limit after $settled credits of personal spend",
    async ({ settled, remaining }) => {
      await setRow({
        spendToday: 0,
        capAmount: SLOT_ROOMY_CAP,
        perLeadCap: 70,
      });
      const id = lead("exact-remaining");
      await PublicCapRepository.incrementSpend(settled, logger, { leadId: id });
      const request = { leadId: id, ipAddress: undefined, model: "fixture" };

      const refused = await PublicCapRepository.gate(
        { ...request, expectedCost: 1.3 },
        logger,
        defaultLocale,
      );
      assert(!refused.success);
      expect(refused.allowance?.remaining).toBe(remaining);

      const cheaper = await PublicCapRepository.gate(
        { ...request, expectedCost: 0.8 },
        logger,
        defaultLocale,
      );
      expect(cheaper.success).toBe(remaining === 0.8);
    },
  );

  it("does not round a shared taper up to an unaffordable price", async () => {
    await setRow({ spendToday: 920.000001, capAmount: 1000, perLeadCap: 1000 });
    const request = {
      leadId: lead("exact-taper"),
      ipAddress: undefined,
      model: "fixture",
    };

    const refused = await PublicCapRepository.gate(
      { ...request, expectedCost: 0.8 },
      logger,
      defaultLocale,
    );
    assert(!refused.success);
    expect(refused.allowance?.remaining).toBe(0.79999999);

    const cheaper = await PublicCapRepository.gate(
      { ...request, expectedCost: 0.79 },
      logger,
      defaultLocale,
    );
    expect(cheaper.success).toBe(true);
  });

  it("offers a retry within the wallet when the personal cap refuses first", async () => {
    // Early in the first hours of the day the hourly slot has not released
    // enough yet, so it would refuse before the personal cap does.
    setSystemTime(new Date(new Date().setUTCHours(12, 59, 30, 0)));
    await setRow({ spendToday: 1475.52, capAmount: 5000, perLeadCap: 70 });
    const id = lead("retry-after-personal-cap");
    const poolKey = pool("retry-after-personal-cap");
    await PublicCapRepository.incrementSpend(69.6, logger, { leadId: id });
    const request = {
      leadId: id,
      ipAddress: undefined,
      model: "fixture",
    };

    const refused = await PublicCapRepository.gate(
      {
        ...request,
        expectedCost: 1.3,
        reservation: { poolKey, spendable: 20.4 },
      },
      logger,
      defaultLocale,
    );
    assert(!refused.success);
    expect(refused.allowance?.remaining).toBe(0.4);

    const retry = await PublicCapRepository.gate(
      {
        ...request,
        expectedCost: 0.25,
        reservation: { poolKey, spendable: 20.4 },
      },
      logger,
      defaultLocale,
    );
    expect(retry.success).toBe(true);

    const nextRefusal = await PublicCapRepository.gate(
      {
        ...request,
        expectedCost: 1.3,
        reservation: { poolKey, spendable: 0.3 },
      },
      logger,
      defaultLocale,
    );
    assert(!nextRefusal.success);
    expect(nextRefusal.allowance?.remaining).toBe(0.05);
  });

  it("bounds a taper refusal by the spendable wallet", async () => {
    // Let the whole hourly slot release so this test reaches the wallet gate.
    setSystemTime(new Date(new Date().setUTCHours(12, 59, 30, 0)));
    await setRow({ spendToday: 998, capAmount: 1000, perLeadCap: 100 });
    const request = {
      leadId: lead("retry-after-shared-cap"),
      ipAddress: undefined,
      model: "fixture",
    };

    const reservation = { poolKey: pool("retry-after-taper"), spendable: 0.25 };
    const tapered = await PublicCapRepository.gate(
      { ...request, expectedCost: 0.6, reservation },
      logger,
      defaultLocale,
    );
    assert(!tapered.success);
    expect(tapered.allowance?.remaining).toBe(0.25);

    const retry = await PublicCapRepository.gate(
      { ...request, expectedCost: 0.25, reservation },
      logger,
      defaultLocale,
    );
    expect(retry.success).toBe(true);
  });

  it("counts a signed-in lead-cap refusal at info with pool math and guest lead-cap too", async () => {
    await setRow({ spendToday: 0, capAmount: 1000, perLeadCap: 10 });
    const id = lead("signed-in");
    await PublicCapRepository.incrementSpend(9.5, logger, { leadId: id });
    const info = vi.spyOn(logger, "info");
    const warn = vi.spyOn(logger, "warn");
    try {
      const blocked = await PublicCapRepository.gate(
        {
          leadId: id,
          ipAddress: undefined,
          expectedCost: 1,
          model: "fixture",
          actor: { userId: "5b0c9b1e-4b0a-4f5e-9c11-0d6a3c1f0a01", isSignedIn: true },
        },
        logger,
        defaultLocale,
      );
      expect(blocked.success).toBe(false);
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.PUBLIC_CAP_SIGNED_IN_LEAD_REFUSED,
        expect.objectContaining({
          kind: "lead-cap",
          actor: "signed-in",
          refusalDetail: expect.objectContaining({
            userId: "5b0c9b1e-4b0a-4f5e-9c11-0d6a3c1f0a01",
            isSignedIn: true,
            subCap: 10,
            subCapSpend: 9.5,
            limitLeft: 0.5,
            overLimitBy: 0.5,
            leadSettledToday: 9.5,
            leadReservedLive: 0,
            effectiveDailyRemaining: 0.5,
            settledOnlyDailyRemaining: 0.5,
          }),
        }),
      );
      expect(warn).not.toHaveBeenCalled();

      const guestBlocked = await PublicCapRepository.gate(
        {
          leadId: id,
          ipAddress: undefined,
          expectedCost: 1,
          model: "fixture",
          actor: { userId: undefined, isSignedIn: false },
        },
        logger,
        defaultLocale,
      );
      expect(guestBlocked.success).toBe(false);
      expect(warn).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[PublicCap] lead-cap: guest request refused",
        expect.objectContaining({
          kind: "lead-cap",
          actor: "guest",
        }),
      );
    } finally {
      info.mockRestore();
      warn.mockRestore();
    }
  });

  it("counts a signed-in ip-cap refusal at info with pool math and guest ip-cap too", async () => {
    await setRow({
      spendToday: 0,
      capAmount: 1000,
      perLeadCap: 100,
      perIpCap: 20,
    });
    const ipAddress = testIpAddress();
    const id = lead("signed-in-ip");
    await PublicCapRepository.incrementSpend(19.5, logger, {
      leadId: lead("other-lead-on-ip"),
      ipAddress,
    });
    const info = vi.spyOn(logger, "info");
    const warn = vi.spyOn(logger, "warn");
    try {
      const blocked = await PublicCapRepository.gate(
        {
          leadId: id,
          ipAddress,
          expectedCost: 1,
          model: "fixture",
          actor: { userId: "5b0c9b1e-4b0a-4f5e-9c11-0d6a3c1f0a02", isSignedIn: true },
        },
        logger,
        defaultLocale,
      );
      expect(blocked.success).toBe(false);
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.PUBLIC_CAP_SIGNED_IN_IP_REFUSED,
        expect.objectContaining({
          kind: "ip-cap",
          actor: "signed-in",
          refusalDetail: expect.objectContaining({
            userId: "5b0c9b1e-4b0a-4f5e-9c11-0d6a3c1f0a02",
            isSignedIn: true,
            subCap: 20,
            subCapSpend: 19.5,
            limitLeft: 0.5,
            overLimitBy: 0.5,
            ipSettledToday: 19.5,
            ipReservedLive: 0,
            effectiveDailyRemaining: 0.5,
            settledOnlyDailyRemaining: 0.5,
          }),
        }),
      );
      expect(warn).not.toHaveBeenCalled();

      const guestBlocked = await PublicCapRepository.gate(
        {
          leadId: id,
          ipAddress,
          expectedCost: 1,
          model: "fixture",
          actor: { userId: undefined, isSignedIn: false },
        },
        logger,
        defaultLocale,
      );
      expect(guestBlocked.success).toBe(false);
      expect(warn).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[PublicCap] ip-cap: guest request refused",
        expect.objectContaining({
          kind: "ip-cap",
          actor: "guest",
        }),
      );
    } finally {
      info.mockRestore();
      warn.mockRestore();
    }
  });

  it("lets an answer that starts below the daily limit use the person's own credits", async () => {
    await setRow({ spendToday: 0, capAmount: SLOT_ROOMY_CAP, perLeadCap: 70 });
    const id = lead("remaining");
    await PublicCapRepository.incrementSpend(68.1, logger, { leadId: id });
    const gate = await PublicCapRepository.gate(
      {
        leadId: id,
        ipAddress: undefined,
        expectedCost: 1,
        model: "fixture",
        reservation: { poolKey: pool("remaining"), spendable: 20 },
      },
      logger,
      defaultLocale,
    );
    assert(gate.success);
    expect(gate.data.remaining).toBe(20);
  });

  it("per-IP sub-cap blocks across different leads on one IP", async () => {
    await setRow({
      spendToday: 0,
      capAmount: 1000,
      perLeadCap: 100,
      perIpCap: 5,
    });
    const ip = testIpAddress();
    await PublicCapRepository.incrementSpend(5, logger, {
      leadId: lead("ip1"),
      ipAddress: ip,
    });
    const res = await PublicCapRepository.gate(
      { leadId: lead("ip2"), ipAddress: ip, expectedCost: 1, model: "m" },
      logger,
      defaultLocale,
    );
    expect(res.success).toBe(false);
  });

  it("fails closed when the cap table is unreadable", async () => {
    await setRow({
      spendToday: 0,
      capAmount: 1000,
      perLeadCap: 20,
      perIpCap: 40,
    });
    // Force a read error: an unparseable spender key query is not possible, so
    // simulate by stubbing the DB read.
    const original = db.select.bind(db);
    db.select = (): never => assert.fail("db down");
    try {
      const res = await PublicCapRepository.gate(
        {
          leadId: lead("x"),
          ipAddress: undefined,
          expectedCost: 1,
          model: "m",
        },
        logger,
        defaultLocale,
      );
      expect(res.success).toBe(false);
    } finally {
      db.select = original;
    }
  });

  it("parallel turns of one pool cannot reserve more than its free credits", async () => {
    await setRow({
      spendToday: 0,
      capAmount: 1000,
      perLeadCap: 1000,
      perIpCap: 1000,
    });
    const poolKey = pool("wallet");
    const id = lead("wallet");
    const results = await Promise.all(
      Array.from({ length: 12 }, () =>
        PublicCapRepository.gate(
          {
            leadId: id,
            ipAddress: undefined,
            expectedCost: 1,
            model: "m",
            reservation: { poolKey, spendable: 5 },
          },
          logger,
          defaultLocale,
        ),
      ),
    );
    expect(results.filter((r) => r.success)).toHaveLength(5);
    const refused = results.find((r) => !r.success);
    expect(refused?.message).toContain(
      "Your last message is still being answered.",
    );
    // Each passing turn's budget excludes what the others already hold.
    const budgets = results.flatMap((r) =>
      r.success ? [r.data.remaining] : [],
    );
    expect(budgets.toSorted()).toEqual([1, 2, 3, 4, 5]);
    // What a passed turn is short of is named truthfully: its own running
    // answers, never traffic for everyone.
    const limits = results.flatMap((r) =>
      r.success && r.data.remaining < 5 ? [r.data.limitedBy?.scope] : [],
    );
    expect(limits).toEqual(Array.from({ length: 4 }, () => "inFlight"));
  });

  it("parallel requests from one IP stop at the IP sub-cap", async () => {
    await setRow({
      spendToday: 0,
      capAmount: 1000,
      perLeadCap: 1000,
      perIpCap: 4,
    });
    const ip = testIpAddress();
    const results = await Promise.all(
      Array.from(Array.from({ length: 10 }).keys(), (i) =>
        PublicCapRepository.gate(
          {
            leadId: lead(`ip-par-${i}`),
            ipAddress: ip,
            expectedCost: 1,
            model: "m",
            reservation: { poolKey: pool(`ip-par-${i}`), spendable: 20 },
          },
          logger,
          defaultLocale,
        ),
      ),
    );
    expect(results.filter((r) => r.success)).toHaveLength(4);
  });

  it("counts exact reservations against chat but releases them by request ID", async () => {
    await setRow({
      spendToday: 0,
      capAmount: 1000,
      perLeadCap: 1000,
      perIpCap: 1000,
    });
    const poolKey = pool("speech-reservation");
    const id = lead("speech-reservation");
    const request = {
      leadId: id,
      ipAddress: undefined,
      expectedCost: 2,
      model: "speech",
      reservation: { poolKey, spendable: 4 },
    };
    const exact = await PublicCapRepository.gate(
      {
        ...request,
        reservation: { ...request.reservation, exact: true },
      },
      logger,
      defaultLocale,
    );
    if (!exact.success || !exact.data.reservationId) {
      expect.unreachable("exact reservation should be granted");
    }
    const reservationId = exact.data.reservationId;
    try {
      expect(
        (await PublicCapRepository.gate(request, logger, defaultLocale))
          .success,
      ).toBe(true);
      expect(
        (await PublicCapRepository.gate(request, logger, defaultLocale))
          .success,
      ).toBe(false);
      await PublicCapRepository.settleSpend(2, logger, { leadId: id, poolKey });
      const held = await db
        .select({ id: publicCapReservations.id })
        .from(publicCapReservations)
        .where(eq(publicCapReservations.id, reservationId));
      expect(held).toHaveLength(1);
      const before = await spend();
      await PublicCapRepository.settleSpend(1, logger, {
        leadId: id,
        reservationId,
      });
      expect(await spend()).toBeCloseTo(before + 1, 5);
      const remaining = await db
        .select({ id: publicCapReservations.id })
        .from(publicCapReservations)
        .where(eq(publicCapReservations.id, reservationId));
      expect(remaining).toHaveLength(0);
    } finally {
      await PublicCapRepository.releaseUnusedReservation(reservationId, logger);
    }
  });

  it("settling a billed turn releases its reservation; expired ones never count", async () => {
    await setRow({
      spendToday: 0,
      capAmount: 1000,
      perLeadCap: 1000,
      perIpCap: 1000,
    });
    const poolKey = pool("settle");
    const id = lead("settle");
    const request = {
      leadId: id,
      ipAddress: undefined,
      expectedCost: 2,
      model: "m",
      reservation: { poolKey, spendable: 4 },
    };
    expect(
      (await PublicCapRepository.gate(request, logger, defaultLocale)).success,
    ).toBe(true);
    expect(
      (await PublicCapRepository.gate(request, logger, defaultLocale)).success,
    ).toBe(true);
    expect(
      (await PublicCapRepository.gate(request, logger, defaultLocale)).success,
    ).toBe(false);

    // The first turn bills: its spend is recorded and one reservation released.
    const before = await spend();
    await PublicCapRepository.settleSpend(2, logger, { leadId: id, poolKey });
    expect(await spend()).toBeCloseTo(before + 2, 5);
    const held = await db
      .select()
      .from(publicCapReservations)
      .where(eq(publicCapReservations.poolKey, poolKey));
    expect(held).toHaveLength(1);
    // The caller's next balance check sees 2 spendable: the live reservation blocks.
    expect(
      (
        await PublicCapRepository.gate(
          { ...request, reservation: { poolKey, spendable: 2 } },
          logger,
          defaultLocale,
        )
      ).success,
    ).toBe(false);

    // A turn that died before billing: its reservation expires.
    await db
      .update(publicCapReservations)
      .set({ expiresAt: new Date(Date.now() - 1000) })
      .where(eq(publicCapReservations.poolKey, poolKey));
    expect(
      (
        await PublicCapRepository.gate(
          { ...request, reservation: { poolKey, spendable: 2 } },
          logger,
          defaultLocale,
        )
      ).success,
    ).toBe(true);
  });

  it("prompts first, then limits each tier per day on the hourly slot, and reports the stage", async () => {
    pinLastReleaseStep();
    const cap = 24_000;
    // Settled spend of the earlier users before this slot's pressure is set.
    const heavyUser = lead("heavy-before-limit");
    await PublicCapRepository.incrementSpend(30, logger, { leadId: heavyUser });
    const partialUser = lead("partial-before-limit");
    await PublicCapRepository.incrementSpend(5, logger, {
      leadId: partialUser,
    });
    const account = lead("account-before-limit");
    await PublicCapRepository.incrementSpend(15, logger, { leadId: account });

    // Prompt stage (60% of the slot): no per-visitor tier limit yet.
    await setSlotPressure(cap, 0.6);
    const statusBefore = await PublicCapRepository.getStatus(logger, t);
    assert(statusBefore.success);
    expect(statusBefore.data).toMatchObject({
      stage: "prompt",
      slotHourUtc: new Date().getUTCHours(),
      slotBudget: cap / HOURLY_SLOTS,
      tierDailyLimits: TIER_DAILY_LIMIT,
    });
    const stillOpen = await PublicCapRepository.gate(
      {
        leadId: heavyUser,
        ipAddress: undefined,
        expectedCost: 10,
        model: "fixture",
      },
      logger,
      defaultLocale,
    );
    expect(stillOpen.success).toBe(true);

    // A charge pushes the slot past 70%: stage-limited records the switch.
    const pusher = lead("slot-pusher");
    await PublicCapRepository.incrementSpend(
      slotAvailable(cap) * 0.15,
      logger,
      { leadId: pusher },
    );
    const statusAfter = await PublicCapRepository.getStatus(logger, t);
    assert(statusAfter.success);
    expect(statusAfter.data.stage).toBe("limited");
    expect(statusAfter.data.stageSwitchedAt).toBeInstanceOf(Date);
    const [switchEvent] = await db
      .select()
      .from(publicCapEvents)
      .where(
        and(
          eq(publicCapEvents.leadId, pusher),
          eq(publicCapEvents.kind, "stage-limited"),
        ),
      );
    expect(switchEvent).toBeDefined();

    // A guest who used 30 today is over the guest limit (10) until 00:00 UTC.
    const blockedHeavy = await PublicCapRepository.gate(
      {
        leadId: heavyUser,
        ipAddress: undefined,
        expectedCost: 0.2,
        model: "fixture",
      },
      logger,
      defaultLocale,
    );
    assert(!blockedHeavy.success);
    expect(blockedHeavy.message).toContain(
      "everyone gets a smaller free share today",
    );
    expect(blockedHeavy.allowance).toEqual({
      scope: "highDemand",
      remaining: 0,
      dailyLimit: TIER_DAILY_LIMIT.guest,
      nextDailyLimit: TIER_DAILY_LIMIT.account,
      freeTier: "guest",
      resetsAt: expect.any(String),
    });

    // A guest who used 5 gets 5 more (6 refused, 5 allowed, then 0 left).
    const tooBig = await PublicCapRepository.gate(
      {
        leadId: partialUser,
        ipAddress: undefined,
        expectedCost: 6,
        model: "fixture",
      },
      logger,
      defaultLocale,
    );
    assert(!tooBig.success);
    expect(tooBig.allowance).toEqual({
      scope: "highDemand",
      remaining: 5,
      requestedCredits: 6,
      dailyLimit: TIER_DAILY_LIMIT.guest,
      nextDailyLimit: TIER_DAILY_LIMIT.account,
      freeTier: "guest",
      resetsAt: expect.any(String),
    });
    const fits = await PublicCapRepository.gate(
      {
        leadId: partialUser,
        ipAddress: undefined,
        expectedCost: 5,
        model: "fixture",
      },
      logger,
      defaultLocale,
    );
    assert(fits.success);
    await PublicCapRepository.incrementSpend(5, logger, {
      leadId: partialUser,
    });
    const exhausted = await PublicCapRepository.gate(
      {
        leadId: partialUser,
        ipAddress: undefined,
        expectedCost: 0.1,
        model: "fixture",
      },
      logger,
      defaultLocale,
    );
    assert(!exhausted.success);
    expect(exhausted.allowance?.remaining).toBe(0);

    // A signed-in account (no newsletter) has the account limit (20): 15 used, 5 left.
    const accountGate = await PublicCapRepository.gate(
      {
        leadId: account,
        ipAddress: undefined,
        expectedCost: 6,
        model: "fixture",
        actor: { userId: crypto.randomUUID(), isSignedIn: true },
        freeHistory: { leadWalletIds: [], leadIds: [] },
      },
      logger,
      defaultLocale,
    );
    assert(!accountGate.success);
    expect(accountGate.allowance).toMatchObject({
      scope: "highDemand",
      remaining: 5,
      dailyLimit: TIER_DAILY_LIMIT.account,
      nextDailyLimit: TIER_DAILY_LIMIT.accountNewsletter,
      freeTier: "account",
    });

    // Free use from YESTERDAY does not count: a returning guest gets 10 today.
    const yesterday = new Date(Date.now() - 36 * 60 * 60 * 1000);
    const veteranWallet = await walletWithFreeUse(60, { createdAt: yesterday });
    const veteranToday = await PublicCapRepository.gate(
      {
        leadId: lead("returning-user-today"),
        ipAddress: undefined,
        expectedCost: TIER_DAILY_LIMIT.guest,
        model: "fixture",
        freeHistory: { leadWalletIds: [veteranWallet], leadIds: [] },
      },
      logger,
      defaultLocale,
    );
    expect(veteranToday.success).toBe(true);
  });

  it("pauses free use when the hourly slot is used up and names the next slot", async () => {
    // In the last hour (23 UTC) a full slot is the whole day: global-cap.
    if (new Date().getUTCHours() === HOURLY_SLOTS - 1) {
      return;
    }
    const cap = 24_000;
    await setSlotPressure(cap, 1);
    const info = vi.spyOn(logger, "info");
    const id = lead("slot-full");
    const refused = await PublicCapRepository.gate(
      { leadId: id, ipAddress: undefined, expectedCost: 0.2, model: "fixture" },
      logger,
      defaultLocale,
    )
      .then((result) => {
        expect(info).toHaveBeenCalledWith(
          "[PublicCap] slot-full: free-tier request refused",
          expect.objectContaining({
            refusalDetail: expect.objectContaining({
              slotSpendSettled: slotAvailable(cap),
              slotFullPercent: expect.any(Number),
              limitLeft: 0,
              overLimitBy: 0.2,
              resetAt: !result.success ? result.allowance?.resetsAt : undefined,
            }),
          }),
        );
        return result;
      })
      .finally(() => info.mockRestore());
    assert(!refused.success);
    expect(refused.message).toContain("Too much traffic right now");
    const now = new Date();
    const nextSlot = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate(),
        now.getUTCHours() + 1,
      ),
    );
    // The refused caller comes back at its own minute of the next slot.
    expect(refused.allowance).toEqual({
      scope: "slot",
      remaining: 0,
      resetsAt: slotOpensForCallerAt(nextSlot, id).toISOString(),
    });
    expect(
      new Date(refused.allowance?.resetsAt ?? 0).getTime() - nextSlot.getTime(),
    ).toBeLessThan(10 * 60 * 1000);
    const [event] = await db
      .select()
      .from(publicCapEvents)
      .where(
        and(
          eq(publicCapEvents.leadId, id),
          eq(publicCapEvents.kind, "slot-full"),
        ),
      );
    expect(event).toBeDefined();
  });

  it("pauses free use until the next release step once the released part of the hour is used up", async () => {
    const slotStart = slotStartOf(new Date());
    const stepMs = (60 / SLOT_RELEASE_STEPS) * 60_000;
    // Use whole credits per step so ledger precision preserves exact saturation.
    const capAmount = HOURLY_SLOTS * SLOT_RELEASE_STEPS * 100;
    const spentBefore = slotStart.getUTCHours() * (capAmount / HOURLY_SLOTS);
    await setSlotPressure(capAmount, 1 / SLOT_RELEASE_STEPS, {
      spendToday: spentBefore + 100,
    });
    setSystemTime(new Date(slotStart.getTime() + 1000));
    const id = lead("step-full");
    const gate = (): ReturnType<typeof PublicCapRepository.gate> =>
      PublicCapRepository.gate(
        {
          leadId: id,
          ipAddress: undefined,
          expectedCost: 0.2,
          model: "fixture",
        },
        logger,
        defaultLocale,
      );
    const refused = await gate();
    assert(!refused.success);
    expect(refused.message).toContain("More people are here for free than we can serve");
    expect(refused.allowance).toEqual({
      scope: "slot",
      remaining: 0,
      paced: true,
      resetsAt: new Date(slotStart.getTime() + stepMs).toISOString(),
    });
    const [event] = await db
      .select({ kind: publicCapEvents.kind })
      .from(publicCapEvents)
      .where(
        // The lead id is unique to this test. The event time is the database's
        // real clock, not the test's fixed one, so it is not compared to the slot.
        eq(publicCapEvents.leadId, id),
      );
    expect(event?.kind).toBe("slot-step-full");

    // The next step releases another share: the same caller is served.
    setSystemTime(new Date(slotStart.getTime() + stepMs + 1000));
    expect((await gate()).success).toBe(true);
  });

  it("spreads the callers a full slot refused over the first minutes of the next slot", async () => {
    const slotStart = slotStartOf(new Date());
    if (slotStart.getUTCHours() === 0) {
      // The previous slot belongs to yesterday's pool.
      return;
    }
    // Half of the first release step: open for everyone not waiting.
    await setSlotPressure(24_000, 0.5 / SLOT_RELEASE_STEPS);
    const refusedBefore = lead("reopen-refused");
    const fresh = lead("reopen-fresh");
    const inPreviousSlot = new Date(slotStart.getTime() - 10 * 60 * 1000);
    const inserted = await db
      .insert(publicCapEvents)
      .values([
        { kind: "stage-slot-full", createdAt: inPreviousSlot },
        { kind: "slot-full", leadId: refusedBefore, createdAt: inPreviousSlot },
      ])
      .returning({ id: publicCapEvents.id });
    const opensAt = slotOpensForCallerAt(slotStart, refusedBefore);
    setSystemTime(new Date(slotStart.getTime() + 500));
    try {
      const gate = (
        leadId: string,
      ): ReturnType<typeof PublicCapRepository.gate> =>
        PublicCapRepository.gate(
          { leadId, ipAddress: undefined, expectedCost: 0.2, model: "fixture" },
          logger,
          defaultLocale,
        );
      const waiting = await gate(refusedBefore);
      assert(!waiting.success);
      expect(waiting.allowance).toEqual({
        scope: "slot",
        remaining: 0,
        resetsAt: opensAt.toISOString(),
      });
      // A wait for the caller's minute, not a refusal of a full slot.
      const waits = await db
        .select({ kind: publicCapEvents.kind })
        .from(publicCapEvents)
        .where(
          // Unique lead id. Only what the gate wrote now: the seeded refusal
          // is excluded by id (the gate stamps events with the database's real
          // clock, not the test's fixed one).
          and(
            eq(publicCapEvents.leadId, refusedBefore),
            notInArray(
              publicCapEvents.id,
              inserted.map((row) => row.id),
            ),
          ),
        );
      expect(waits.map((row) => row.kind)).toEqual(["slot-reopen-wait"]);
      // Nobody else waits: the slot is open and not full.
      expect((await gate(fresh)).success).toBe(true);

      setSystemTime(new Date(opensAt.getTime() + 1));
      expect((await gate(refusedBefore)).success).toBe(true);
    } finally {
      setSystemTime();
      await db.delete(publicCapEvents).where(
        inArray(
          publicCapEvents.id,
          inserted.map((row) => row.id),
        ),
      );
    }
  });

  it("enforces the guest daily limit across linked IP pools and related accounts", async () => {
    pinLastReleaseStep();
    await setSlotPressure(24_000, 0.75);

    // Linked IP pool: lead A spends 6 on one IP, lead B on the same IP gets only 4 more.
    const sharedIp = testIpAddress();
    await PublicCapRepository.incrementSpend(6, logger, {
      leadId: lead("ip-pool-a"),
      ipAddress: sharedIp,
    });
    const overIpLimit = await PublicCapRepository.gate(
      {
        leadId: lead("ip-pool-b"),
        ipAddress: sharedIp,
        expectedCost: 5,
        model: "fixture",
      },
      logger,
      defaultLocale,
    );
    assert(!overIpLimit.success);
    expect(overIpLimit.allowance).toEqual({
      scope: "highDemand",
      remaining: 4,
      requestedCredits: 5,
      dailyLimit: TIER_DAILY_LIMIT.guest,
      nextDailyLimit: TIER_DAILY_LIMIT.account,
      freeTier: "guest",
      resetsAt: expect.any(String),
    });
    const fitsIpLimit = await PublicCapRepository.gate(
      {
        leadId: lead("ip-pool-b-fits"),
        ipAddress: sharedIp,
        expectedCost: 4,
        model: "fixture",
      },
      logger,
      defaultLocale,
    );
    expect(fitsIpLimit.success).toBe(true);
    await PublicCapRepository.incrementSpend(4, logger, {
      leadId: lead("ip-pool-b-fits"),
      ipAddress: sharedIp,
    });
    const blockedIpPool = await PublicCapRepository.gate(
      {
        leadId: lead("ip-pool-c"),
        ipAddress: sharedIp,
        expectedCost: 0.5,
        model: "fixture",
      },
      logger,
      defaultLocale,
    );
    assert(!blockedIpPool.success);
    expect(blockedIpPool.allowance?.scope).toBe("highDemand");
    expect(blockedIpPool.allowance?.remaining).toBe(0);

    // Related accounts linked via anti-farming on different IPs share the limit today.
    const [peerLead] = await db
      .insert(leads)
      .values({
        businessName: "public-cap-test-peer",
        country: "US",
        language: "en",
        source: LeadSource.WEBSITE,
      })
      .returning({ id: leads.id });
    assert(peerLead, "test peer lead missing");
    const peerLeadId = peerLead.id;
    testDbLeadIds.push(peerLeadId);
    const callerLeadId = crypto.randomUUID();
    const anchor = `lead:${peerLeadId}`;
    const period = new Date().toISOString().slice(0, 7);
    testClaimAnchors.push(anchor);
    await walletWithFreeUse(7, { leadId: peerLeadId });
    await db.insert(freePoolClaims).values([
      {
        kind: "related",
        subnet: anchor,
        period,
        poolKey: `lead:${peerLeadId}`,
        granted: true,
      },
      {
        kind: "related",
        subnet: anchor,
        period,
        poolKey: `lead:${callerLeadId}`,
        granted: true,
      },
    ]);
    const relatedFreePool = {
      anchor,
      member: `lead:${callerLeadId}`,
      period,
    };
    const overRelated = await PublicCapRepository.gate(
      {
        leadId: lead("related-caller"),
        ipAddress: undefined,
        expectedCost: 4,
        model: "fixture",
        freeHistory: { leadWalletIds: [], leadIds: [], relatedFreePool },
      },
      logger,
      defaultLocale,
    );
    assert(!overRelated.success);
    expect(overRelated.allowance).toEqual({
      scope: "highDemand",
      remaining: 3,
      requestedCredits: 4,
      dailyLimit: TIER_DAILY_LIMIT.guest,
      nextDailyLimit: TIER_DAILY_LIMIT.account,
      freeTier: "guest",
      resetsAt: expect.any(String),
    });
    const fitsRelated = await PublicCapRepository.gate(
      {
        leadId: lead("related-caller-fits"),
        ipAddress: undefined,
        expectedCost: 3,
        model: "fixture",
        freeHistory: { leadWalletIds: [], leadIds: [], relatedFreePool },
      },
      logger,
      defaultLocale,
    );
    expect(fitsRelated.success).toBe(true);
  });

  it("starts the next UTC day in the normal stage", async () => {
    const yesterday = new Date(Date.now() - 36 * 60 * 60 * 1000);
    const yesterdayDay = yesterday.toISOString().slice(0, 10);
    const id = lead("next-day-reset");
    await db.insert(publicCapSpenders).values({
      day: yesterdayDay,
      kind: "lead",
      key: id,
      spend: 35,
    });
    await setRow({
      spendToday: 800,
      capAmount: 1000,
      perLeadCap: 70,
      perIpCap: 130,
      lastResetAt: yesterday,
    });

    // First request on the new UTC day lazily resets the daily pool.
    const nextDayGate = await PublicCapRepository.gate(
      {
        leadId: id,
        ipAddress: undefined,
        expectedCost: 30,
        model: "fixture",
      },
      logger,
      defaultLocale,
    );
    expect(nextDayGate.success).toBe(true);

    const status = await PublicCapRepository.getStatus(logger, t);
    assert(status.success);
    expect(status.data).toMatchObject({
      spendToday: 0,
      stage: "normal",
      stageSwitchedAt: null,
    });
  });

  it("counts a pool's live reservations against its daily tier limit", async () => {
    pinLastReleaseStep();
    await setSlotPressure(24_000, 0.75, { perLeadCap: 5000 });
    const reservation = { poolKey: pool("tier-limit-parallel"), spendable: 20 };
    const request = {
      ipAddress: undefined,
      model: "fixture",
      expectedCost: 4,
      reservation,
    };
    const results = await Promise.all(
      [1, 2, 3].map((n) =>
        PublicCapRepository.gate(
          { ...request, leadId: lead(`tier-limit-parallel-${n}`) },
          logger,
          defaultLocale,
        ),
      ),
    );
    // 4 + 4 fit into the guest limit of 10, a third 4 does not.
    expect(results.filter((r) => r.success)).toHaveLength(2);
  });

  it("keeps historical incidents open when a cap raise or UTC reset restores quota", async () => {
    const suffix = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
    const fp80 = `cap-t80-${suffix}`;
    const fp100 = `cap-t100-${suffix}`;
    const fpGlobal = `cap-glob-${suffix}`;
    const fpLead = `cap-lead-${suffix}`;
    const testFingerprints = [fp80, fp100, fpGlobal, fpLead];

    const seedOpenAlerts = async (): Promise<void> => {
      await db
        .delete(errorLogs)
        .where(inArray(errorLogs.fingerprint, testFingerprints));
      await db.insert(errorLogs).values([
        {
          fingerprint: fp80,
          message:
            "[PublicCap] threshold-80: shared free-tier pool spend crossed",
          level: "warn",
          resolved: false,
        },
        {
          fingerprint: fp100,
          message:
            "[PublicCap] threshold-100: shared free-tier pool spend crossed",
          level: "warn",
          resolved: false,
        },
        {
          fingerprint: fpGlobal,
          message: "[PublicCap] global-cap: guest request refused",
          level: "warn",
          resolved: false,
        },
        {
          fingerprint: fpLead,
          message: "[PublicCap] lead-cap: guest request refused",
          level: "warn",
          resolved: false,
        },
      ]);
    };
    const resolvedMap = async (): Promise<Record<string, boolean>> => {
      const rows = await db
        .select({
          fingerprint: errorLogs.fingerprint,
          resolved: errorLogs.resolved,
        })
        .from(errorLogs)
        .where(inArray(errorLogs.fingerprint, testFingerprints));
      return Object.fromEntries(rows.map((r) => [r.fingerprint, r.resolved]));
    };

    try {
      await seedOpenAlerts();
      const incidents = {
        [fp80]: false,
        [fp100]: false,
        [fpGlobal]: false,
        [fpLead]: false,
      };
      await setRow({ spendToday: 9525, capAmount: 9500 });
      expect(
        (await PublicCapRepository.updateCap(12_000, logger, t)).success,
      ).toBe(true);
      expect(await resolvedMap()).toEqual(incidents);

      const yesterday = new Date(Date.now() - 36 * 60 * 60 * 1000);
      await setRow({ spendToday: 12_000, lastResetAt: yesterday });
      expect(await PublicCapRepository.getStatus(logger, t)).toMatchObject({
        success: true,
        data: { spendToday: 0 },
      });
      expect(await resolvedMap()).toEqual(incidents);

      await setRow({ spendToday: 12_000, lastResetAt: yesterday });
      await PublicCapRepository.incrementSpend(1, logger);
      expect(await PublicCapRepository.getStatus(logger, t)).toMatchObject({
        success: true,
        data: { spendToday: 1 },
      });
      expect(await resolvedMap()).toEqual(incidents);

      await setRow({ spendToday: 12_000, lastResetAt: yesterday });
      const afterReset = await PublicCapRepository.gate(
        {
          leadId: lead("midnight-recovery"),
          ipAddress: undefined,
          expectedCost: 1,
          model: "fixture",
        },
        logger,
        defaultLocale,
      );
      expect(afterReset.success).toBe(true);
      expect(await resolvedMap()).toEqual(incidents);
    } finally {
      await db
        .delete(errorLogs)
        .where(inArray(errorLogs.fingerprint, testFingerprints));
    }
  });
});
