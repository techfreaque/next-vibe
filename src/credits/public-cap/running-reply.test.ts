/**
 * The free limits are asked once, when a reply starts (FreePoolReply).
 * What the running reply still needs is granted from the person's own credits.
 */

import assert from "node:assert/strict";

import { setSystemTime } from "bun:test";
import { and, eq, inArray, like } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { type CreditUsageAttribution, CreditUsageChannel } from "../usage-channel";
import {
  runWithChatCreditUsage,
  runWithCreditUsageChannel,
} from "../usage-channel-context";
import { DEFAULT_PACING, HOURLY_SLOTS } from "./constants";
import {
  publicCapEvents,
  publicCapReservations,
  publicCapSpenders,
  publicFreeTierDailyCap,
} from "./db";
import { scopedTranslation } from "./i18n";
import { PublicCapRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

const HOUR_BUDGET = 1200;
const CAP = HOURLY_SLOTS * HOUR_BUDGET;
/** Third release step of 12:xx UTC today. */
const now = new Date(new Date().setUTCHours(12, 12, 0, 0));
const prefix = `running-reply-${crypto.randomUUID()}`;

let saved: typeof publicFreeTierDailyCap.$inferSelect;
let savedHours: (typeof publicCapSpenders.$inferSelect)[] = [];
let leads = 0;

function newLead(): string {
  leads += 1;
  return `${prefix}-${leads}`;
}

/** Every earlier hour is spent, and this much of the current one. */
async function setHourSpend(slotSpend: number, extra = 0): Promise<void> {
  await db
    .update(publicFreeTierDailyCap)
    .set({
      capAmount: CAP,
      perLeadCap: 5000,
      perIpCap: 5000,
      spendToday: 12 * HOUR_BUDGET + slotSpend + extra,
      lastResetAt: now,
      pacing: { ...DEFAULT_PACING, rule: "hours" },
    })
    .where(eq(publicFreeTierDailyCap.id, saved.id));
  await db.delete(publicCapSpenders).where(eq(publicCapSpenders.kind, "hour"));
  await db.insert(publicCapSpenders).values({
    day: now.toISOString().slice(0, 10),
    kind: "hour",
    key: "12",
    spend: slotSpend,
  });
}

/** The answer itself, or a tool call inside it (exact). */
async function ask(
  leadId: string,
  { exact = false, cost = 1 } = {},
): Promise<string> {
  const result = await PublicCapRepository.gate(
    {
      leadId,
      ipAddress: undefined,
      expectedCost: cost,
      model: "fixture",
      reservation: { poolKey: `lead:${leadId}`, spendable: 20, exact },
      actor: { isSignedIn: false },
    },
    logger,
    defaultLocale,
  );
  return result.success ? "served" : (result.allowance?.scope ?? "error");
}

function reply<T>(
  leadId: string,
  run: () => Promise<T>,
  {
    channel = { channel: CreditUsageChannel.WEB },
    continues = false,
  }: { channel?: CreditUsageAttribution; continues?: boolean } = {},
): Promise<T> {
  return runWithChatCreditUsage(
    DefaultFolderId.PRIVATE,
    crypto.randomUUID(),
    leadId,
    channel,
    run,
    continues,
  );
}

const tool: CreditUsageAttribution = {
  channel: CreditUsageChannel.AI_TOOL,
  parentThreadId: crypto.randomUUID(),
  toolCallId: "call",
};

beforeAll(async () => {
  assert((await PublicCapRepository.getStatus(logger, t)).success);
  const [row] = await db.select().from(publicFreeTierDailyCap).limit(1);
  assert(row, "cap row missing");
  saved = row;
  savedHours = await db
    .select()
    .from(publicCapSpenders)
    .where(eq(publicCapSpenders.kind, "hour"));
  setSystemTime(now);
});

afterAll(async () => {
  setSystemTime();
  const { id, ...values } = saved;
  await db
    .update(publicFreeTierDailyCap)
    .set(values)
    .where(eq(publicFreeTierDailyCap.id, id));
  await db.delete(publicCapSpenders).where(eq(publicCapSpenders.kind, "hour"));
  if (savedHours.length > 0) {
    await db.insert(publicCapSpenders).values(savedHours);
  }
  await db
    .delete(publicCapSpenders)
    .where(
      and(
        inArray(publicCapSpenders.kind, ["lead", "ip"]),
        like(publicCapSpenders.key, `${prefix}%`),
      ),
    );
  await db
    .delete(publicCapEvents)
    .where(like(publicCapEvents.leadId, `${prefix}%`));
  await db
    .delete(publicCapReservations)
    .where(like(publicCapReservations.leadId, `${prefix}%`));
});

describe("a running reply and the shared pool", () => {
  it("finishes with tools and sub-agents when the step, the hour or the day is used up", async () => {
    const id = newLead();
    await setHourSpend(0);
    await reply(id, async () => {
      expect(await ask(id)).toBe("served");
      for (const [spend, extra] of [
        [400, 0],
        [HOUR_BUDGET, 0],
        [HOUR_BUDGET, 11 * HOUR_BUDGET],
      ] as const) {
        await setHourSpend(spend, extra);
        expect(await ask(id, { exact: true })).toBe("served");
        await runWithCreditUsageChannel(tool, async () => {
          expect(await ask(id, { exact: true })).toBe("served");
          await reply(
            id,
            async () => {
              expect(await ask(id)).toBe("served");
            },
            { channel: tool },
          );
        });
        expect(await reply(newLead(), () => ask(newLead()))).not.toBe("served");
      }
    });
    // The next message is a new reply.
    expect(await reply(id, () => ask(id))).toBe("pool");
  });

  it("finishes past the daily limit, and the next message waits", async () => {
    const id = newLead();
    await setHourSpend(0);
    await reply(id, async () => {
      expect(await ask(id)).toBe("served");
      await setHourSpend(HOUR_BUDGET);
      expect(
        await ask(id, {
          exact: true,
          cost: DEFAULT_PACING.guestDailyLimit,
        }),
      ).toBe("served");
      // The person's own credits stay the hard end: 11 of 20 are held.
      expect(await ask(id, { exact: true, cost: 9.1 })).toBe("inFlight");
    });
    await setHourSpend(HOUR_BUDGET * 0.15);
    await db
      .update(publicFreeTierDailyCap)
      .set({
        pacing: {
          ...DEFAULT_PACING,
          rule: "hours",
          promptPercent: 5,
          limitedPercent: 10,
        },
      })
      .where(eq(publicFreeTierDailyCap.id, saved.id));
    expect(await reply(id, () => ask(id))).toBe("highDemand");
  });

  it("goes on after a wake-up or an approval, and is not started by a small call before the answer", async () => {
    await setHourSpend(HOUR_BUDGET);
    const woken = newLead();
    expect(await reply(woken, () => ask(woken), { continues: true })).toBe(
      "served",
    );
    const early = newLead();
    await setHourSpend(0);
    await reply(early, async () => {
      expect(await ask(early, { exact: true })).toBe("served");
      await setHourSpend(HOUR_BUDGET);
      expect(await ask(early)).toBe("slot");
    });
  });

  it("never cuts an admitted reply to what the day has left", async () => {
    await setHourSpend(0);
    // Two credits left today: the answer starts, its budget is the person's.
    await db
      .update(publicFreeTierDailyCap)
      .set({
        spendToday: CAP - 2,
        pacing: { ...DEFAULT_PACING, rule: "hours", exhaustedPercent: 0 },
      })
      .where(eq(publicFreeTierDailyCap.id, saved.id));
    const id = newLead();
    const result = await PublicCapRepository.gate(
      {
        leadId: id,
        ipAddress: undefined,
        expectedCost: 0.1,
        model: "fixture",
        actor: { isSignedIn: false },
      },
      logger,
      defaultLocale,
    );
    assert(result.success);
    expect(result.data.remaining).toBeGreaterThan(2);
  });
});
