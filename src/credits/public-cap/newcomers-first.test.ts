/**
 * The newcomers-first window of the shared free pool (constants.ts
 * NewcomersFirst): who waits in a full hour, when it applies, and that a
 * second server follows the same stored setting.
 */

import assert from "node:assert/strict";

import { setSystemTime } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import { freePoolClaims } from "../anti-farming/db";
import { creditPacks, creditTransactions, creditWallets } from "../db";
import { CreditPackType, CreditTransactionType } from "../enum";
import { DEFAULT_PACING, HOURLY_SLOTS, SLOT_RELEASE_STEPS } from "./constants";
import {
  publicCapEvents,
  publicCapSpenders,
  publicFreeTierDailyCap,
} from "./db";
import { scopedTranslation } from "./i18n";
import type { PublicCapGateParams } from "./gate/situation";
import { PublicCapRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

/** 100 credits per release step. */
const CAP = HOURLY_SLOTS * SLOT_RELEASE_STEPS * 100;
const STEP_MS = (60 / SLOT_RELEASE_STEPS) * 60_000;
const DAY_MS = 86_400_000;

let saved: typeof publicFreeTierDailyCap.$inferSelect;
let savedSlots: (typeof publicCapSpenders.$inferSelect)[] = [];
const leadKeys: string[] = [];
const walletIds: string[] = [];
const anchors: string[] = [];

/** Third release step of 12:xx UTC today. */
const now = new Date(new Date().setUTCHours(12, 0, 0, 0) + 2.5 * STEP_MS);
const day = now.toISOString().slice(0, 10);
const iso = (offsetMs: number): string =>
  new Date(now.getTime() + offsetMs).toISOString();
const running = { from: iso(-DAY_MS), until: iso(DAY_MS), credits: 10 };

function lead(tag: string): string {
  const id = `newcomers-first-${tag}-${crypto.randomUUID()}`;
  leadKeys.push(id);
  return id;
}

async function spentToday(tag: string, spend: number): Promise<string> {
  const key = lead(tag);
  await db.insert(publicCapSpenders).values({ day, kind: "lead", key, spend });
  return key;
}

/** `stepsSpent` steps of this hour are spent and every earlier hour is full. */
async function setPool(
  stepsSpent: number,
  newcomersFirst: typeof running | undefined,
  at: Date = now,
): Promise<void> {
  const hour = at.getUTCHours();
  const slotSpend = stepsSpent * 100;
  await db
    .update(publicFreeTierDailyCap)
    .set({
      capAmount: CAP,
      perLeadCap: 5000,
      perIpCap: 5000,
      spendToday: (hour * CAP) / HOURLY_SLOTS + slotSpend,
      lastResetAt: at,
      // One case runs on the real clock: at the end of an hour the limit stage would refuse too.
      pacing: { ...DEFAULT_PACING, rule: "hours", limitedPercent: 100, newcomersFirst },
    })
    .where(eq(publicFreeTierDailyCap.id, saved.id));
  await db
    .insert(publicCapSpenders)
    .values({
      day: at.toISOString().slice(0, 10),
      kind: "hour",
      key: String(hour).padStart(2, "0"),
      spend: slotSpend,
    })
    .onConflictDoUpdate({
      target: [
        publicCapSpenders.day,
        publicCapSpenders.kind,
        publicCapSpenders.key,
      ],
      set: { spend: slotSpend },
    });
}

function gate(
  leadId: string,
  params: Partial<PublicCapGateParams> = {},
): ReturnType<typeof PublicCapRepository.gate> {
  return PublicCapRepository.gate(
    {
      leadId,
      ipAddress: undefined,
      expectedCost: 1,
      model: "fixture",
      ...params,
    },
    logger,
    defaultLocale,
  );
}

beforeAll(async () => {
  assert((await PublicCapRepository.getStatus(logger, t)).success);
  const [row] = await db.select().from(publicFreeTierDailyCap).limit(1);
  assert(row, "cap row missing");
  saved = row;
  savedSlots = await db
    .select()
    .from(publicCapSpenders)
    .where(eq(publicCapSpenders.kind, "hour"));
});

beforeEach(() => {
  setSystemTime(now);
});

afterEach(() => {
  setSystemTime();
});

afterAll(async () => {
  const { id, ...values } = saved;
  await db
    .update(publicFreeTierDailyCap)
    .set(values)
    .where(eq(publicFreeTierDailyCap.id, id));
  await db.delete(publicCapSpenders).where(eq(publicCapSpenders.kind, "hour"));
  if (savedSlots.length > 0) {
    await db.insert(publicCapSpenders).values(savedSlots);
  }
  await db
    .delete(publicCapSpenders)
    .where(inArray(publicCapSpenders.key, leadKeys));
  await db
    .delete(publicCapEvents)
    .where(inArray(publicCapEvents.leadId, leadKeys));
  if (walletIds.length > 0) {
    await db.delete(creditWallets).where(inArray(creditWallets.id, walletIds));
  }
  if (anchors.length > 0) {
    await db
      .delete(freePoolClaims)
      .where(inArray(freePoolClaims.subnet, anchors));
  }
});

describe("newcomers first", () => {
  it("lets a heavy visitor wait for the next step while a newcomer is answered", async () => {
    await setPool(2, running);
    const heavy = await spentToday("heavy", 10);
    const refused = await gate(heavy);
    assert(!refused.success);
    // The card of a full step, unchanged.
    expect(refused.message).toContain(
      "More people are here for free than we can serve",
    );
    expect(refused.allowance).toEqual({
      scope: "slot",
      remaining: 0,
      paced: true,
      resetsAt: iso(0.5 * STEP_MS),
    });
    const events = await db
      .select({ kind: publicCapEvents.kind })
      .from(publicCapEvents)
      .where(eq(publicCapEvents.leadId, heavy));
    expect(events).toEqual([{ kind: "newcomers-first" }]);

    expect((await gate(lead("new"))).success).toBe(true);
    expect((await gate(await spentToday("light", 9.9))).success).toBe(true);
  });

  it("gives a heavy visitor what newcomers left from earlier steps", async () => {
    await setPool(1.5, running);
    expect((await gate(await spentToday("calm", 30))).success).toBe(true);
  });

  it("treats everyone alike when off, before the start and from the end on", async () => {
    const heavy = await spentToday("window", 30);
    for (const rule of [
      undefined,
      { ...running, from: iso(1) },
      { ...running, until: iso(0) },
    ]) {
      await setPool(2, rule);
      expect((await gate(heavy)).success).toBe(true);
    }
    await setPool(2, { ...running, from: iso(0), until: iso(1) });
    expect((await gate(heavy)).success).toBe(false);
  });

  it("counts a new account or device by its linked pool", async () => {
    await setPool(2, running);
    const [wallet] = await db
      .insert(creditWallets)
      .values({ freeCreditsRemaining: 0 })
      .returning({ id: creditWallets.id });
    assert(wallet);
    walletIds.push(wallet.id);
    await db.insert(creditTransactions).values({
      walletId: wallet.id,
      amount: -12,
      balanceAfter: 0,
      type: CreditTransactionType.USAGE,
      freePeriodId: day.slice(0, 7),
      createdAt: now,
      metadata: { cost: 12, freeCreditsUsed: 12, packCreditsUsed: 0 },
    });
    const switched = await gate(lead("second-device"), {
      freeHistory: { leadWalletIds: [wallet.id], leadIds: [] },
    });
    expect(switched.success).toBe(false);

    const ipAddress = "2001:db8:0:8::15";
    const ipKey = PublicCapRepository.hashIp(ipAddress);
    leadKeys.push(ipKey);
    await db
      .insert(publicCapSpenders)
      .values({ day, kind: "ip", key: ipKey, spend: 12 });
    expect((await gate(lead("same-ip"), { ipAddress })).success).toBe(false);
  });

  it("never lets a buyer wait", async () => {
    await setPool(2, running);
    const account = await createTestUser(
      `newcomers-first-${crypto.randomUUID()}@example.com`,
    );
    assert(account.success);
    const { user } = account.data;
    try {
      const actor = { userId: user.id, isSignedIn: true };
      const heavy = await spentToday("buyer", 15);
      expect((await gate(heavy, { actor })).success).toBe(false);
      const [existing] = await db
        .select({ id: creditWallets.id })
        .from(creditWallets)
        .where(eq(creditWallets.userId, user.id));
      const [wallet] = existing
        ? [existing]
        : await db
            .insert(creditWallets)
            .values({ userId: user.id })
            .returning({ id: creditWallets.id });
      assert(wallet);
      await db.insert(creditPacks).values({
        walletId: wallet.id,
        type: CreditPackType.PERMANENT,
        originalAmount: 500,
        remaining: 0,
      });
      expect((await gate(heavy, { actor })).success).toBe(true);
    } finally {
      await deleteTestUser(user.id);
    }
  });

  it("stores the window, needs an end, and switches off", async () => {
    await setPool(2, undefined);
    const heavy = await spentToday("settings", 10);
    const update = (
      patch: Parameters<typeof PublicCapRepository.updateCap>[3],
    ): ReturnType<typeof PublicCapRepository.updateCap> =>
      PublicCapRepository.updateCap(undefined, logger, t, patch);

    const from = new Date(running.from);
    const until = new Date(running.until);
    expect((await update({ newcomersFirstFrom: from })).success).toBe(false);
    expect(
      (await update({ newcomersFirstFrom: until, newcomersFirstUntil: from }))
        .success,
    ).toBe(false);
    expect((await gate(heavy)).success).toBe(true);

    expect(
      (await update({ newcomersFirstFrom: from, newcomersFirstUntil: until }))
        .success,
    ).toBe(true);
    const status = await PublicCapRepository.getStatus(logger, t, now);
    assert(status.success);
    expect(status.data.newcomersFirst).toEqual({ from, until, credits: 10 });
    expect((await gate(heavy)).success).toBe(false);

    // Another setting leaves the window alone; an earlier end stops it.
    expect((await update({ guestDailyLimit: 10 })).success).toBe(true);
    expect((await gate(heavy)).success).toBe(false);
    expect((await update({ newcomersFirstUntil: now })).success).toBe(true);
    expect((await gate(heavy)).success).toBe(true);

    expect(
      (await update({ newcomersFirstFrom: null, newcomersFirstUntil: null }))
        .success,
    ).toBe(true);
    const off = await PublicCapRepository.getStatus(logger, t, now);
    assert(off.success);
    expect(off.data.newcomersFirst).toBeNull();
  });

  it("starts and ends on a second server through the shared setting", async () => {
    // The other process runs on the real clock: stay clear of a step change.
    setSystemTime();
    const rest = STEP_MS - (Date.now() % STEP_MS);
    if (rest < 40_000) {
      await Bun.sleep(rest + 100);
    }
    const real = new Date();
    const steps = Math.floor((real.getTime() % 3_600_000) / STEP_MS);
    const heavy = lead("two-servers");
    await db.insert(publicCapSpenders).values({
      day: real.toISOString().slice(0, 10),
      kind: "lead",
      key: heavy,
      spend: 12,
    });
    const around = (from: number, until: number): typeof running => ({
      from: new Date(real.getTime() + from).toISOString(),
      until: new Date(real.getTime() + until).toISOString(),
      credits: 10,
    });
    const script = `
      const { PublicCapRepository } = await import("./src/credits/public-cap/repository");
      const { createEndpointLogger } = await import("./src/vibe/logger/server");
      const logger = createEndpointLogger(false, "en-US");
      for await (const line of console) {
        const result = await PublicCapRepository.gate(
          { leadId: line, ipAddress: undefined, expectedCost: 0.1, model: "fixture" },
          logger,
          "en-US",
        );
        console.log("SERVED " + result.success);
      }
      process.exit(0);`;
    const server = Bun.spawn(
      [
        process.execPath,
        "--preload",
        "./src/vibe/agent/ai-stream/testing/setup-tests.ts",
        "-e",
        script,
      ],
      { env: process.env, stdin: "pipe", stdout: "pipe", stderr: "inherit" },
    );
    const answers = server.stdout
      .pipeThrough(new TextDecoderStream())
      .getReader();
    const askSecondServer = async (): Promise<boolean> => {
      void server.stdin.write(`${heavy}\n`);
      await server.stdin.flush();
      let text = "";
      while (!/SERVED (true|false)\n/.test(text)) {
        const { value, done } = await answers.read();
        assert(!done, `second server ended: ${text}`);
        text += value;
      }
      return text.includes("SERVED true");
    };
    try {
      for (const [rule, served] of [
        [around(60_000, DAY_MS), true],
        [around(-60_000, DAY_MS), false],
        [around(-60_000, -1), true],
      ] as const) {
        await setPool(steps, rule, real);
        expect(await askSecondServer()).toBe(served);
        expect((await gate(heavy, { expectedCost: 0.1 })).success).toBe(served);
      }
    } finally {
      server.kill();
      await server.exited;
    }
  }, 120_000);
});
