/**
 * The own history counts and pages what a person sees: a burst of the same
 * charge is one row, built before paging. Requires the dev DB, like the other
 * credits repository tests.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { creditTransactions, creditWallets } from "../db";
import {
  CreditFeature,
  CreditHistoryDirection,
  CreditTransactionType,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { CreditRepository } from "../repository";
import {
  type CreditUsageAttribution,
  CreditUsageChannel,
} from "../usage-channel";
import type {
  CreditsHistoryGetRequestOutput,
  CreditsHistoryGetResponseOutput,
} from "./definition";

const LOCALE: CountryLanguage = "en-US";
const logger = createEndpointLogger(false, LOCALE);
const { t } = scopedTranslation.scopedT(LOCALE);
const MINUTE = 60_000;
type Row = CreditsHistoryGetResponseOutput["transactions"][number];

describe("grouped credit history", () => {
  const users: TestUser[] = [];

  /** An account whose ledger holds only what the test puts in. */
  async function account(name: string): Promise<{
    user: TestUser["user"];
    walletId: string;
    leadWalletId: string;
  }> {
    const created = await createTestUser(
      `history-rows-${name}-${Date.now()}@example.com`,
    );
    if (!created.success) {
      // eslint-disable-next-line restricted/no-throw -- the suite cannot run without its account
      throw new Error(created.message);
    }
    users.push(created.data);
    const { user } = created.data;
    const granted = await CreditRepository.addUserCredits(
      user.id,
      1000,
      "permanent",
      logger,
      t,
      undefined,
      `history-rows-${name}-${Date.now()}`,
    );
    expect(granted.success).toBe(true);
    // Creates the device's wallet and this month's grant
    await read(user, {});
    const [wallet] = await db
      .select({ id: creditWallets.id })
      .from(creditWallets)
      .where(eq(creditWallets.userId, user.id));
    const [leadWallet] = user.leadId
      ? await db
          .select({ id: creditWallets.id })
          .from(creditWallets)
          .where(eq(creditWallets.leadId, user.leadId))
      : [];
    expect(wallet).toBeDefined();
    return {
      user,
      walletId: wallet?.id ?? "",
      leadWalletId: leadWallet?.id ?? "",
    };
  }

  function attributionOf(
    channel: typeof CreditUsageChannel.WEB | undefined,
    otherDevice: boolean | undefined,
  ): Partial<CreditUsageAttribution> {
    if (otherDevice) {
      return {
        channel: CreditUsageChannel.GUEST,
        actorLeadId: crypto.randomUUID(),
      };
    }
    return channel ? { channel } : {};
  }

  /** Usage entries, one per age; the id ends in the entry's index. */
  async function spend(
    walletId: string,
    entries: readonly {
      ago: number;
      amount?: number;
      channel?: typeof CreditUsageChannel.WEB;
      otherDevice?: boolean;
    }[],
  ): Promise<string[]> {
    const now = Date.now();
    const period = new Date();
    const rows = await db
      .insert(creditTransactions)
      .values(
        entries.map(
          ({
            ago,
            amount = -1,
            channel,
            otherDevice,
          }): typeof creditTransactions.$inferInsert => ({
            walletId,
            amount,
            balanceAfter: 0,
            type: CreditTransactionType.USAGE,
            feature: CreditFeature.MEMORY_WRITE,
            freePeriodId: otherDevice
              ? `${period.getFullYear()}-${String(period.getMonth() + 1).padStart(2, "0")}`
              : null,
            metadata: {
              cost: Math.abs(amount),
              freeCreditsUsed: 0,
              packCreditsUsed: Math.abs(amount),
              ...attributionOf(channel, otherDevice),
            },
            createdAt: new Date(now - ago),
          }),
        ),
      )
      .returning({ id: creditTransactions.id });
    return rows.map(({ id }) => id);
  }

  async function read(
    user: TestUser["user"],
    request: Partial<CreditsHistoryGetRequestOutput>,
  ): Promise<CreditsHistoryGetResponseOutput> {
    const result = await CreditRepository.getTransactionHistory(
      { paginationInfo: { page: 1, limit: 20 }, ...request },
      user,
      logger,
      t,
      LOCALE,
    );
    if (!result.success) {
      // eslint-disable-next-line restricted/no-throw -- the assertion below needs the data
      throw new Error(result.message);
    }
    return result.data;
  }

  const usageRows = (rows: readonly Row[]): (readonly [number, number])[] =>
    rows
      .filter(({ typeKey }) => typeKey === CreditTransactionType.USAGE)
      .map(({ amount, group }) => [group?.count ?? 1, amount] as const);

  let busy: Awaited<ReturnType<typeof account>>;
  let ids: string[];

  beforeAll(async () => {
    busy = await account("busy");
    // 70 charges in one burst, then 25 single ones ten minutes apart
    ids = await spend(busy.walletId, [
      ...Array.from({ length: 70 }, (_, index) => ({
        ago: (index + 1) * MINUTE,
      })),
      ...Array.from({ length: 25 }, (_, index) => ({
        ago: (90 + index * 10) * MINUTE,
      })),
    ]);
  });

  afterAll(async () => {
    for (const { user } of users) {
      await deleteTestUser(user.id);
    }
  });

  it("counts a burst as one row and never cuts it by a page", async () => {
    const plain = await read(busy.user, {});
    const others = plain.paginationInfo.totalCount - 95;
    const first = await read(busy.user, { grouped: true });
    expect(first.paginationInfo.totalCount).toBe(26 + others);
    expect(first.paginationInfo.pageCount).toBe(2);
    expect(first.transactions).toHaveLength(20);
    const burst = first.transactions.find(({ group }) => group);
    expect(burst?.id).toBe(ids[0]);
    expect(burst?.group).toEqual({ count: 70, oldestId: ids[69] ?? "" });
    expect(burst?.amount).toBe(-70);

    const second = await read(busy.user, {
      grouped: true,
      paginationInfo: { page: 2, limit: 20 },
    });
    const shown = [...first.transactions, ...second.transactions];
    expect(shown).toHaveLength(first.paginationInfo.totalCount);
    expect(new Set(shown.map(({ id }) => id)).size).toBe(shown.length);
    // Every entry stands in exactly one row, and the sums are the entries'.
    expect(usageRows(shown).reduce((sum, [entries]) => sum + entries, 0)).toBe(
      95,
    );
    expect(first.totals).toEqual(plain.totals);
  });

  it("shows the same rows whatever the page size", async () => {
    const six = await read(busy.user, {
      grouped: true,
      paginationInfo: { page: 1, limit: 6 },
    });
    const twenty = await read(busy.user, { grouped: true });
    expect(six.transactions).toEqual(twenty.transactions.slice(0, 6));
  });

  it("opens a row to all of its entries, page by page", async () => {
    const groupOf = ids[69];
    const first = await read(busy.user, {
      groupOf,
      paginationInfo: { page: 1, limit: 50 },
    });
    const second = await read(busy.user, {
      groupOf,
      paginationInfo: { page: 2, limit: 50 },
    });
    expect(first.paginationInfo.totalCount).toBe(70);
    expect(
      [...first.transactions, ...second.transactions].map(({ id }) => id),
    ).toEqual(ids.slice(0, 70));
    expect(first.transactions.every(({ group }) => !group)).toBe(true);
  });

  it("does not show another account's entries through a row id", async () => {
    const other = await account("other");
    const result = await read(other.user, { groupOf: ids[0] });
    expect(result.transactions).toEqual([]);
  });

  it("keeps different charges and long pauses apart", async () => {
    const mixed = await account("mixed");
    await spend(mixed.walletId, [
      { ago: 1 * MINUTE },
      { ago: 2 * MINUTE },
      // Free ones never hide among paid ones
      { ago: 3 * MINUTE, amount: 0 },
      { ago: 4 * MINUTE, amount: 0 },
      { ago: 5 * MINUTE },
      // Another surface
      { ago: 6 * MINUTE, channel: CreditUsageChannel.WEB },
      { ago: 7 * MINUTE, channel: CreditUsageChannel.WEB },
      // Exactly five minutes is still the same burst, more is not
      { ago: 12 * MINUTE, channel: CreditUsageChannel.WEB },
      { ago: 17 * MINUTE + 1, channel: CreditUsageChannel.WEB },
    ]);
    const result = await read(mixed.user, {
      grouped: true,
      direction: CreditHistoryDirection.OUT,
    });
    expect(usageRows(result.transactions)).toEqual([
      [2, -2],
      [2, 0],
      [1, -1],
      [3, -3],
      [1, -1],
    ]);
    expect(result.paginationInfo.totalCount).toBe(5);
  });

  it("lets the row about other devices end a burst and counts it", async () => {
    const shared = await account("shared");
    expect(shared.leadWalletId).not.toBe("");
    await spend(shared.walletId, [
      { ago: 1 * MINUTE },
      { ago: 2 * MINUTE },
      { ago: 4 * MINUTE },
    ]);
    await spend(shared.leadWalletId, [{ ago: 3 * MINUTE, otherDevice: true }]);
    const all = await read(shared.user, { grouped: true });
    const from = all.transactions.findIndex(({ group }) => group);
    expect(
      all.transactions
        .slice(from, from + 3)
        .map(({ id, group }) => group?.count ?? id),
    ).toEqual([2, "other-devices-summary", all.transactions[from + 2]?.id]);
    expect(all.paginationInfo.totalCount).toBe(all.transactions.length);
    // The same place on a page of its own
    const alone = await read(shared.user, {
      grouped: true,
      paginationInfo: { page: from + 2, limit: 1 },
    });
    expect(alone.transactions.map(({ id }) => id)).toEqual([
      "other-devices-summary",
    ]);
  });
});
