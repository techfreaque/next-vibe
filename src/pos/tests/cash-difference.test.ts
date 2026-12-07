/**
 * Closing a till posts the cash over/short, on the real database:
 * a 3.50 shortage books Dr cash difference expense / Cr cash, a 2.00
 * overage the reverse into income, a balanced drawer posts nothing, and a
 * second close is refused without a second entry.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  createLedgerFixture,
  type LedgerFixture,
} from "@/chart-of-accounts/reports/ledger-test-fixture";

import { posSessions, posTerminals } from "../db";
import sessionGet from "../session/[sessionId]/get/definition";
import sessionClose from "../session/close/definition";
import sessionOpen from "../session/open/definition";

const TIMEOUT = 60_000;

describe("POS cash over/short on close", () => {
  let owner: JwtPrivatePayloadType;
  let books: LedgerFixture;
  const terminalId = crypto.randomUUID();
  const acc: Record<string, string> = {};

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    books = await createLedgerFixture({
      ownerUserId: owner.id,
      name: "POS cash difference books",
    });
    acc.cash = await books.account(
      "1000",
      "Till",
      AccountType.ASSET,
      AccountSubtype.CASH,
    );
    acc.otherCash = await books.account(
      "1010",
      "Safe",
      AccountType.ASSET,
      AccountSubtype.CASH,
    );
    acc.shortage = await books.account(
      "6800",
      "Cash shortages",
      AccountType.EXPENSE,
      AccountSubtype.OPEX,
    );
    acc.overage = await books.account(
      "7100",
      "Cash overages",
      AccountType.REVENUE,
      AccountSubtype.FINANCIAL_INCOME,
    );
    await db.insert(posTerminals).values({
      id: terminalId,
      companyId: books.companyId,
      name: "Counter 1",
      currency: "EUR",
      cashAccountNodeId: acc.cash,
    });
  }, TIMEOUT);

  afterAll(async () => {
    await books?.dispose(async () => {
      await db.delete(posSessions).where(eq(posSessions.terminalId, terminalId));
      await db.delete(posTerminals).where(eq(posTerminals.id, terminalId));
    });
  }, TIMEOUT);

  const shift = async (
    closingFloat: number,
  ): Promise<{
    sessionId: string;
    close: Awaited<ReturnType<typeof closeSession>>;
  }> => {
    const opened = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: sessionOpen.POST,
      user: owner,
      data: { details: { terminalId, openingFloat: 50 } },
    });
    expect(opened.success).toBe(true);
    const sessionId = opened.success ? opened.data.result.id : "";
    return { sessionId, close: await closeSession(sessionId, closingFloat) };
  };
  const closeSession = (sessionId: string, closingFloat: number) =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: sessionClose.POST,
      user: owner,
      data: { details: { sessionId, closingFloat } },
    });
  const ledgerOf = async (sessionId: string) => {
    const entries = await db
      .select({ id: journalEntries.id })
      .from(journalEntries)
      .where(
        and(
          eq(journalEntries.companyId, books.companyId),
          eq(journalEntries.sourceType, JournalSourceType.POS_CASH_DIFFERENCE),
          eq(journalEntries.sourceId, sessionId),
        ),
      );
    const lines = entries[0]
      ? await db
          .select({
            accountId: journalEntryLines.accountId,
            type: journalEntryLines.type,
            amount: journalEntryLines.amount,
          })
          .from(journalEntryLines)
          .where(eq(journalEntryLines.journalEntryId, entries[0].id))
      : [];
    return { entries, lines };
  };

  it(
    "posts a 3.50 shortage to expense against the till's cash account",
    async () => {
      const { sessionId, close } = await shift(46.5);
      expect(close.success).toBe(true);
      if (!close.success) {
        return;
      }
      expect(close.data.result.variance).toBe(-3.5);
      const { entries, lines } = await ledgerOf(sessionId);
      expect(entries).toHaveLength(1);
      expect(close.data.result.cashDifferenceEntryId).toBe(entries[0]?.id);
      expect(lines).toHaveLength(2);
      expect(lines).toEqual(
        expect.arrayContaining([
          { accountId: acc.shortage, type: LineType.DEBIT, amount: 3.5 },
          { accountId: acc.cash, type: LineType.CREDIT, amount: 3.5 },
        ]),
      );

      const record = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: sessionGet.GET,
        user: owner,
        urlPathParams: { sessionId },
      });
      expect(record.success && record.data.result.cashDifferenceEntryId).toBe(
        entries[0]?.id ?? "missing",
      );

      // A second close is refused and posts nothing more.
      const again = await closeSession(sessionId, 40);
      expect(again.success).toBe(false);
      expect((await ledgerOf(sessionId)).entries).toHaveLength(1);
    },
    TIMEOUT,
  );

  it(
    "posts a 2.00 overage from cash to income",
    async () => {
      const { sessionId, close } = await shift(52);
      expect(close.success && close.data.result.variance).toBe(2);
      const { entries, lines } = await ledgerOf(sessionId);
      expect(entries).toHaveLength(1);
      expect(close.success && close.data.result.cashDifferenceEntryId).toBe(
        entries[0]?.id ?? "missing",
      );
      expect(lines).toEqual(
        expect.arrayContaining([
          { accountId: acc.cash, type: LineType.DEBIT, amount: 2 },
          { accountId: acc.overage, type: LineType.CREDIT, amount: 2 },
        ]),
      );
      expect(lines).toHaveLength(2);
    },
    TIMEOUT,
  );

  it(
    "posts nothing when the drawer matches",
    async () => {
      const { sessionId, close } = await shift(50);
      expect(close.success).toBe(true);
      expect(close.success && close.data.result.variance).toBe(0);
      expect(close.success && close.data.result.cashDifferenceEntryId).toBe(
        null,
      );
      expect((await ledgerOf(sessionId)).entries).toHaveLength(0);
    },
    TIMEOUT,
  );
});
