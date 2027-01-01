/**
 * Who the plan rule serves: new people, whoever comes back, buyers, linked
 * devices and accounts, a wave of new people, an empty day, a running reply.
 */

import assert from "node:assert/strict";

import { setSystemTime } from "bun:test";
import { eq, inArray, like, or } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource } from "next-vibe/identity/lead/enum";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { paymentTransactions } from "@/payment/db";
import { PaymentStatus } from "@/payment/enum";

import {
  creditPacks,
  creditTransactions,
  creditWallets,
} from "../../db";
import { CreditPackType, CreditTransactionType } from "../../enum";
import { CreditUsageChannel } from "../../usage-channel";
import { runWithChatCreditUsage } from "../../usage-channel-context";
import { DEFAULT_PACING } from "../constants";
import {
  publicCapEvents,
  publicCapReservations,
  publicCapSpenders,
  publicFreeTierDailyCap,
} from "../db";
import { scopedTranslation } from "../i18n";
import { readPlanPeople } from "../plan-stats";
import { PublicCapRepository } from "../repository";
import type { PublicCapGateParams } from "./situation";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const CAP = 10_000;
const noon = new Date(new Date().setUTCHours(12, 0, 0, 0));
const prefix = `plan-rule-${crypto.randomUUID()}`;
const DAY_MS = 86_400_000;
const userIds: string[] = [];
const leadIds: string[] = [];
let saved: typeof publicFreeTierDailyCap.$inferSelect;
const people: string[] = [];

function person(): string {
  const id = crypto.randomUUID();
  people.push(id);
  return id;
}

const day = (daysAgo = 0): string =>
  new Date(noon.getTime() - daysAgo * DAY_MS).toISOString().slice(0, 10);

/**
 * At noon: 5,000 spent = on plan, 5,300 = 60 % of the daily limit for whoever
 * comes back, 6,000 = nothing for them and 5.25 credits for a first answer,
 * 7,000 = light first answers.
 */
async function setDay(spendToday: number, rule?: "hours"): Promise<void> {
  await db
    .update(publicFreeTierDailyCap)
    .set({
      capAmount: CAP,
      perLeadCap: 70,
      perIpCap: 70,
      spendToday,
      lastResetAt: noon,
      pacing: { ...DEFAULT_PACING, rule },
    })
    .where(eq(publicFreeTierDailyCap.id, saved.id));
}

async function spent(
  key: string,
  spend: number,
  daysAgo = 0,
  kind = "lead",
): Promise<string> {
  await db
    .insert(publicCapSpenders)
    .values({ day: day(daysAgo), kind, key, spend });
  return key;
}

async function ask(
  leadId: string,
  { cost = 1, ...params }: Partial<PublicCapGateParams> & { cost?: number } = {},
): Promise<string> {
  const result = await PublicCapRepository.gate(
    {
      leadId,
      ipAddress: undefined,
      expectedCost: cost,
      model: "fixture",
      reservation: { poolKey: `lead:${leadId}`, spendable: 40 },
      actor: { isSignedIn: false },
      ...params,
    },
    logger,
    defaultLocale,
  );
  return result.success ? "served" : (result.allowance?.scope ?? "error");
}

const kindsOf = async (leadId: string): Promise<string[]> =>
  (
    await db
      .select({ kind: publicCapEvents.kind })
      .from(publicCapEvents)
      .where(eq(publicCapEvents.leadId, leadId))
      .orderBy(publicCapEvents.createdAt)
  ).map(({ kind }) => kind);

async function account(createdAt: Date): Promise<string> {
  const [user] = await db
    .insert(users)
    .values({
      email: `${person()}@example.com`,
      password: "fixture",
      privateName: "Fixture",
      publicName: "Fixture",
      locale: defaultLocale,
      createdAt,
    })
    .returning({ id: users.id });
  assert(user);
  userIds.push(user.id);
  return user.id;
}

const signedIn = (
  userId: string,
  leadId: string,
): Partial<PublicCapGateParams> => ({
  actor: { userId, isSignedIn: true },
  freeHistory: { leadWalletIds: [], leadIds: [leadId] },
});

async function clear(): Promise<void> {
  await db
    .delete(publicCapSpenders)
    .where(eq(publicCapSpenders.kind, "buyers"));
  const ids = [crypto.randomUUID(), ...people];
  await db
    .delete(publicCapSpenders)
    .where(inArray(publicCapSpenders.key, ids));
  await db
    .delete(publicCapEvents)
    .where(
      or(
        inArray(publicCapEvents.leadId, ids),
        like(publicCapEvents.leadId, `${prefix}%`),
        inArray(publicCapEvents.kind, ["new-person", "signup-answer"]),
      ),
    );
  await db
    .delete(publicCapReservations)
    .where(
      or(
        inArray(publicCapReservations.leadId, ids),
        like(publicCapReservations.leadId, `${prefix}%`),
      ),
    );
}

beforeAll(async () => {
  assert((await PublicCapRepository.getStatus(logger, t)).success);
  const [row] = await db.select().from(publicFreeTierDailyCap).limit(1);
  assert(row, "cap row missing");
  saved = row;
});

beforeEach(async () => {
  setSystemTime(noon);
  await clear();
});

afterAll(async () => {
  setSystemTime();
  await clear();
  const { id, ...values } = saved;
  await db
    .update(publicFreeTierDailyCap)
    .set(values)
    .where(eq(publicFreeTierDailyCap.id, id));
  if (userIds.length > 0) {
    await db.delete(users).where(inArray(users.id, userIds));
  }
  if (leadIds.length > 0) {
    await db.delete(leads).where(inArray(leads.id, leadIds));
  }
});

describe("the plan rule", () => {
  it("answers a new person on a busy day, and lets whoever comes back wait", async () => {
    await setDay(6000);
    const fresh = person();
    expect(await ask(fresh)).toBe("served");
    expect(await kindsOf(fresh)).toEqual(["new-person"]);
    // The second answer is no first one, also while the first still runs.
    expect(await ask(fresh)).toBe("slot");
    expect(await ask(await spent(person(), 1, 6))).toBe("slot");
    expect(await ask(await spent(person(), 1, 9))).toBe("served");
    // A small call before the answer uses nothing up.
    const early = person();
    expect(
      await ask(early, {
        cost: 0.01,
        reservation: { poolKey: `lead:${early}`, exact: true },
      }),
    ).toBe("served");
    expect(await ask(early)).toBe("served");
    expect(await kindsOf(early)).toEqual(["new-person"]);
  });

  it("gives light use more room than heavy use, up to the daily limit", async () => {
    await setDay(5300); // 6 of a guest's 10 credits.
    expect(await ask(await spent(person(), 3))).toBe("served");
    expect(await ask(await spent(person(), 6))).toBe("slot");
    await setDay(4000);
    expect(await ask(await spent(person(), 6))).toBe("served");
    const heavy = await spent(person(), 9.5);
    expect(await ask(heavy)).toBe("highDemand");
    expect(await kindsOf(heavy)).toEqual(["tier-limit"]);
  });

  it("counts the IP and linked devices as the same person", async () => {
    await setDay(7000);
    const ipAddress = "203.0.113.77";
    const ipHash = PublicCapRepository.hashIp(ipAddress);
    await db
      .delete(publicCapSpenders)
      .where(eq(publicCapSpenders.key, ipHash));
    await spent(ipHash, 3, 2, "ip");
    expect(await ask(person(), { ipAddress })).toBe("slot");
    await db
      .delete(publicCapSpenders)
      .where(eq(publicCapSpenders.key, ipHash));

    const [device] = await db
      .insert(leads)
      .values({
        businessName: "",
        country: "GLOBAL",
        language: "en",
        source: LeadSource.WEBSITE,
      })
      .returning({ id: leads.id });
    assert(device);
    leadIds.push(device.id);
    const [wallet] = await db
      .insert(creditWallets)
      .values({ leadId: device.id, balance: 0 })
      .returning({ id: creditWallets.id });
    assert(wallet);
    await db.insert(creditTransactions).values({
      walletId: wallet.id,
      amount: -2,
      balanceAfter: 0,
      type: CreditTransactionType.USAGE,
      createdAt: new Date(noon.getTime() - 3 * DAY_MS),
      metadata: { cost: 2, freeCreditsUsed: 2, packCreditsUsed: 0 },
    });
    const freeHistory = { leadWalletIds: [wallet.id], leadIds: [device.id] };
    expect(await ask(person(), { freeHistory })).toBe("slot");
  });

  it("never stops somebody who ever bought", async () => {
    const buyer = await account(new Date(noon.getTime() - 90 * DAY_MS));
    const [wallet] = await db
      .insert(creditWallets)
      .values({ userId: buyer, balance: 0 })
      .returning({ id: creditWallets.id });
    assert(wallet);
    await db.insert(creditPacks).values({
      walletId: wallet.id,
      originalAmount: 500,
      remaining: 0,
      type: CreditPackType.PERMANENT,
    });
    await setDay(CAP);
    const id = await spent(person(), 30);
    expect(await ask(id, signedIn(buyer, id))).toBe("served");
    // Their own running answers still hold their credits.
    expect(
      await ask(id, {
        ...signedIn(buyer, id),
        cost: 5,
        reservation: { poolKey: `lead:${id}`, spendable: 5 },
      }),
    ).toBe("inFlight");
  });

  it("counts a buyer's free credits beside the pool, also when the last pack is used up", async () => {
    await setDay(5000);
    // The ledger deleted the pack with its last credit: only the payment is left.
    const buyer = await account(new Date(noon.getTime() - 90 * DAY_MS));
    await db.insert(paymentTransactions).values({
      userId: buyer,
      amount: "8.00",
      currency: "EUR",
      status: PaymentStatus.SUCCEEDED,
    });
    const id = person();
    expect(await ask(id, { ...signedIn(buyer, id), cost: 30 })).toBe("served");
    const status = async (): Promise<{
      pool: number;
      buyers: number;
      total: number;
      poolToday: number;
      room: number | undefined;
    }> => {
      const result = await PublicCapRepository.getStatus(logger, t);
      assert(result.success);
      const { freeUse, spendToday, plan } = result.data;
      return {
        pool: spendToday,
        buyers: freeUse.buyers,
        total: freeUse.total,
        poolToday: freeUse.poolToday,
        room: plan?.roomPercent,
      };
    };
    // The running answer holds nothing of the pool: 5,000 at noon is on plan.
    expect(await ask(await spent(person(), 8))).toBe("served");

    await PublicCapRepository.settleSpend(30, logger, {
      userId: buyer,
      leadId: id,
      poolKey: `lead:${id}`,
    });
    expect(await status()).toEqual({
      pool: 5000,
      buyers: 30,
      total: 5030,
      poolToday: CAP,
      room: 100,
    });
    const guest = person();
    await PublicCapRepository.settleSpend(2, logger, { leadId: guest });
    expect(await status()).toMatchObject({ pool: 5002, buyers: 30 });
  });

  it("keeps both together at the ceiling, and people without a plan never at zero", async () => {
    await setDay(3000);
    const buyers = async (spend: number): Promise<number | undefined> => {
      await db
        .delete(publicCapSpenders)
        .where(eq(publicCapSpenders.kind, "buyers"));
      await spent("09", spend, 0, "buyers");
      const result = await PublicCapRepository.getStatus(logger, t);
      assert(result.success);
      return result.data.freeUse.poolToday;
    };
    expect(await buyers(8000)).toBe(CAP);
    // 11,000 of buyers leave 7,000 of 18,000: 3,000 spent at noon is on plan.
    expect(await buyers(11_000)).toBe(7000);
    expect(await ask(await spent(person(), 5))).toBe("served");
    expect(await buyers(17_999)).toBe(CAP / 2);
    expect(await ask(person())).toBe("served");
    await setDay(CAP / 2);
    expect(await ask(person())).toBe("pool");
  });

  it("gives whoever signs up after a pause one answer, once per person", async () => {
    await setDay(6000);
    const id = await spent(person(), 2);
    const ipAddress = "203.0.113.78";
    expect(await ask(id, { ipAddress })).toBe("slot");
    const userId = await account(new Date(noon.getTime() + 60_000));
    setSystemTime(new Date(noon.getTime() + 120_000));
    const me = { ...signedIn(userId, id), ipAddress };
    expect(await ask(id, me)).toBe("served");
    expect(await ask(id, me)).toBe("slot");
    expect(await kindsOf(id)).toEqual([
      "plan-room",
      "signup-answer",
      "plan-room",
    ]);

    // A second account behind the same address, and one nobody stopped.
    const second = await spent(person(), 2);
    await db.insert(publicCapEvents).values({
      kind: "plan-room",
      leadId: second,
      createdAt: noon,
    });
    const secondUser = await account(new Date(noon.getTime() + 60_000));
    expect(
      await ask(second, { ...signedIn(secondUser, second), ipAddress }),
    ).toBe("slot");
    expect(await ask(second, signedIn(secondUser, second))).toBe("served");
    const calm = await spent(person(), 2);
    expect(
      await ask(
        calm,
        signedIn(await account(new Date(noon.getTime() + 60_000)), calm),
      ),
    ).toBe("slot");
  });

  it("gives a wave light answers once it used a tenth of the day in an hour", async () => {
    await setDay(1000);
    const cost = 9;
    const asked = await Promise.all(
      Array.from({ length: 160 }, () => ask(person(), { cost })),
    );
    // 111 x 9 = 999 of 1,000 credits.
    expect(asked.filter((result) => result === "served")).toHaveLength(111);
    expect(asked.filter((result) => result === "pool")).toHaveLength(49);
    // The rest of the wave gets light answers, and so does everybody else new.
    expect(await ask(person(), { cost: 0.4 })).toBe("served");
    setSystemTime(new Date(noon.getTime() + 3_600_001));
    expect(await ask(person(), { cost })).toBe("served");
  }, 60_000);

  it("holds a wave that reaches two servers at once to the same tenth", async () => {
    setSystemTime();
    await setDay(0);
    await db
      .update(publicFreeTierDailyCap)
      .set({ lastResetAt: new Date() })
      .where(eq(publicFreeTierDailyCap.id, saved.id));
    const script = `
      const { PublicCapRepository } = await import("./src/credits/public-cap/repository");
      const { createEndpointLogger } = await import("./src/vibe/logger/server");
      const logger = createEndpointLogger(false, "en-US");
      const ask = (id) => PublicCapRepository.gate(
        { leadId: "${prefix}-second-" + id, ipAddress: undefined, expectedCost: 9, model: "fixture",
          reservation: { poolKey: "lead:${prefix}-second-" + id, spendable: 20 } },
        logger, "en-US");
      console.log("READY");
      for await (const line of console) {
        const results = await Promise.all(Array.from({ length: Number(line) }, (_, id) => ask(id)));
        console.log("SERVED " + results.filter((result) => result.success).length + ";");
        break;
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
    let text = "";
    const waitFor = async (pattern: RegExp): Promise<string> => {
      for (;;) {
        const match = pattern.exec(text);
        if (match) {
          return match[1] ?? "";
        }
        const { done, value } = await answers.read();
        assert(!done, `second server ended: ${text}`);
        text += value;
      }
    };
    try {
      await waitFor(/READY/);
      server.stdin.write("80\n");
      await server.stdin.flush();
      const [here, there] = await Promise.all([
        Promise.all(Array.from({ length: 80 }, () => ask(person(), { cost: 9 }))),
        waitFor(/SERVED (\d+);/),
      ]);
      const served = here.filter((result) => result === "served").length;
      expect(Number(there)).toBeGreaterThan(0);
      expect(served).toBeGreaterThan(0);
      expect(served + Number(there)).toBe(111);
    } finally {
      server.kill();
      await server.exited;
    }
  }, 120_000);

  it("makes first answers smaller on a busy day, at every hour, and ends them only with the money", async () => {
    const offer = async (
      leadId: string,
      expectedCost: number,
    ): Promise<number | undefined> => {
      const result = await PublicCapRepository.gate(
        { leadId, ipAddress: undefined, expectedCost, model: "fixture" },
        logger,
        defaultLocale,
      );
      return result.success ? undefined : result.allowance?.remaining;
    };
    await setDay(6000);
    const dear = person();
    expect(await offer(dear, 8.2)).toBeCloseTo(5.25, 6);
    expect(await kindsOf(dear)).toEqual(["plan-light"]);
    await setDay(CAP * 0.86);
    expect(await offer(person(), 1)).toBe(0.5);
    expect(await ask(dear, { cost: 0.4 })).toBe("served");
    setSystemTime(new Date(new Date(noon).setUTCHours(23)));
    await setDay(CAP * 0.98);
    expect(await ask(person(), { cost: 0.4 })).toBe("served");
    await setDay(CAP);
    const none = person();
    expect(await ask(none)).toBe("pool");
    expect(await kindsOf(none)).toEqual(["global-cap"]);
    expect(await ask(await spent(person(), 1))).toBe("slot");
    expect(
      await readPlanPeople(noon, new Date(noon.getTime() + DAY_MS)),
    ).toEqual({
      newAnswered: 2,
      newWithoutAnswer: 2,
      returningWaited: 1,
      signupAnswered: 0,
    });
  });

  it("lets a running reply finish on an empty day and past the daily limit, up to the person's own credits", async () => {
    await setDay(6000);
    const id = person();
    await runWithChatCreditUsage(
      DefaultFolderId.PRIVATE,
      crypto.randomUUID(),
      id,
      { channel: CreditUsageChannel.WEB },
      async () => {
        expect(await ask(id)).toBe("served");
        await setDay(CAP);
        const tool = { poolKey: `lead:${id}`, spendable: 20, exact: true };
        expect(await ask(id, { reservation: tool })).toBe("served");
        // 2 credits are held: the daily limit of 10 is passed, 20 are theirs.
        expect(await ask(id, { reservation: tool, cost: 9 })).toBe("served");
        expect(await ask(id, { reservation: tool, cost: 9.1 })).toBe(
          "inFlight",
        );
      },
    );
    // The next message is a new question.
    expect(await ask(id)).toBe("highDemand");
  });

  it("answers people who come back right after midnight", async () => {
    const midnight = new Date(new Date(noon).setUTCHours(0));
    setSystemTime(midnight);
    await setDay(0);
    await db
      .update(publicFreeTierDailyCap)
      .set({ lastResetAt: midnight })
      .where(eq(publicFreeTierDailyCap.id, saved.id));
    expect(await ask(await spent(person(), 3, 1))).toBe("served");
    expect(await ask(await spent(person(), 6))).toBe("served");
  });

  it("names what still fits whoever comes back on a busy day", async () => {
    await setDay(5300); // 6 of a guest's 10 credits.
    const leadId = await spent(person(), 1);
    const gate = (
      expectedCost: number,
    ): ReturnType<typeof PublicCapRepository.gate> =>
      PublicCapRepository.gate(
        { leadId, ipAddress: undefined, expectedCost, model: "fixture" },
        logger,
        defaultLocale,
      );
    const dear = await gate(5.5);
    assert(!dear.success);
    expect(dear.allowance?.scope).toBe("slot");
    expect(dear.allowance?.remaining).toBeCloseTo(5, 6);
    expect((await gate(0.38)).success).toBe(true);
  });

  it("switches both ways by one stored value", async () => {
    const id = await spent(person(), 1);
    await setDay(7000);
    expect(await ask(id)).toBe("slot");
    expect(
      (
        await PublicCapRepository.updateCap(undefined, logger, t, {
          rule: "hours",
        })
      ).success,
    ).toBe(true);
    expect((await PublicCapRepository.readPool()).opensAt).toEqual(
      new Date(noon.getTime() + 3_600_000),
    );
    expect(await ask(id)).toBe("served");
    await PublicCapRepository.updateCap(undefined, logger, t, { rule: "plan" });
    expect(await PublicCapRepository.readPool()).toMatchObject({
      stage: "slotFull",
      openedAt: new Date(`${day()}T00:00:00.000Z`),
      opensAt: new Date(`${day(-1)}T00:00:00.000Z`),
    });
    expect(await ask(id)).toBe("slot");
  });
});
