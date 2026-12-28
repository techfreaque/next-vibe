import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";
import { z } from "zod";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  postAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { paymentBillLines, paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

import { vendorCreditAllocations, vendorCreditNotes } from "./db";
import { VendorCreditStatus } from "./enum";

const noteResponse = z.object({
  success: z.literal(true),
  data: z.object({
    note: z.object({
      id: z.uuid(),
      status: z.string(),
      total: z.number(),
    }),
  }),
});

const postResponse = z.object({
  success: z.literal(true),
  data: z.object({
    note: z.object({ status: z.string(), remaining: z.number() }),
    allocatedToBill: z.number(),
  }),
});

const payResponse = z.object({
  success: z.literal(true),
  data: z.object({ status: z.string(), openAmount: z.number() }),
});

describe("E2E: supplier credit note settles part of a bill", () => {
  const e2e = useE2E("payment/vendor-credit/workflow");

  e2e.it(
    "approves a 100.00 bill, credits one of two units, pays the other 50.00 and the bill is paid",
    async (fixtures) => {
      const { companyId } = await prepareAtlasCompany(
        fixtures,
        "E2E Supplier Credit Notes",
      );
      fixtures.cleanup(async () => {
        await db
          .delete(vendorCreditAllocations)
          .where(eq(vendorCreditAllocations.companyId, companyId));
        await db
          .delete(vendorCreditNotes)
          .where(eq(vendorCreditNotes.companyId, companyId));
        await db
          .delete(paymentBills)
          .where(eq(paymentBills.companyId, companyId));
      });
      const expenseId = crypto.randomUUID();
      const bankId = crypto.randomUUID();
      const payableId = crypto.randomUUID();
      await db.insert(accountNodes).values([
        {
          id: expenseId,
          companyId,
          name: "Supplies expense",
          code: "6000",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.OPEX,
        },
        {
          id: bankId,
          companyId,
          name: "Credit note bank",
          code: "1001",
          type: AccountType.ASSET,
          subtype: AccountSubtype.BANK,
        },
        {
          id: payableId,
          companyId,
          name: "Supplier payable",
          code: "2000",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.ACCOUNTS_PAYABLE,
        },
      ]);
      const now = Date.now();
      await db.insert(accountingPeriods).values({
        companyId,
        name: "Credit note period",
        startDate: new Date(now - 14 * 86_400_000),
        endDate: new Date(now + 86_400_000),
      });

      const created = await postAtlas(fixtures, "payment/bill/create", {
        companyId,
        supplierName: "E2E Birch Tools",
        billNumber: "AP-E2E-CN-1",
        currency: "EUR",
        lineItems: [
          { description: "Chairs", quantity: 2, unitPrice: 50, taxRate: 0 },
        ],
      });
      expect(created.ok).toBe(true);
      const billId = z
        .object({ data: z.object({ id: z.uuid() }) })
        .parse(await created.json()).data.id;
      for (const expectedStatus of [BillStatus.DRAFT, BillStatus.RECEIVED]) {
        const approved = await postAtlas(
          fixtures,
          `payment/bill/${billId}/approve`,
          { expectedStatus },
        );
        expect(approved.ok).toBe(true);
      }
      const [billLine] = await db
        .select({ id: paymentBillLines.id })
        .from(paymentBillLines)
        .where(eq(paymentBillLines.billId, billId));
      expect(billLine).toBeDefined();

      const tooMany = await postAtlas(
        fixtures,
        "payment/vendor-credit/create",
        {
          companyId,
          originalBillId: billId,
          creditNoteNumber: "CN-E2E-0",
          issueDate: new Date(now).toISOString().slice(0, 10),
          lines: [{ originalBillLineId: billLine?.id ?? "", quantity: 3 }],
        },
      );
      expect(tooMany.ok).toBe(false);

      const draft = noteResponse.parse(
        await (
          await postAtlas(fixtures, "payment/vendor-credit/create", {
            companyId,
            originalBillId: billId,
            creditNoteNumber: "CN-E2E-1",
            issueDate: new Date(now).toISOString().slice(0, 10),
            reason: "One chair returned",
            lines: [{ originalBillLineId: billLine?.id ?? "", quantity: 1 }],
          })
        ).json(),
      );
      expect(draft.data.note).toMatchObject({
        status: VendorCreditStatus.DRAFT,
        total: 50,
      });
      const noteId = draft.data.note.id;

      const posted = postResponse.parse(
        await (
          await postAtlas(fixtures, `payment/vendor-credit/${noteId}/post`, {})
        ).json(),
      );
      expect(posted.data).toEqual({
        note: expect.objectContaining({
          status: VendorCreditStatus.POSTED,
          remaining: 0,
        }),
        allocatedToBill: 50,
      });

      const pay = (amount: number): Promise<Response> =>
        postAtlas(fixtures, `payment/bill/${billId}/pay`, {
          accountNodeId: bankId,
          paidAt: new Date().toISOString(),
          amount,
        });
      const overpay = await pay(50.01);
      expect(overpay.ok).toBe(false);
      const paid = payResponse.parse(await (await pay(50)).json());
      expect(paid.data).toEqual({ status: BillStatus.PAID, openAmount: 0 });

      // Ledger: bill, credit note and payment all net out on payables.
      const balances = await db
        .select({
          accountId: journalEntryLines.accountId,
          debitMinusCredit: sql<string>`sum(case when ${journalEntryLines.type} = ${LineType.DEBIT} then ${journalEntryLines.amount} else -${journalEntryLines.amount} end)::numeric(14,2)::text`,
        })
        .from(journalEntryLines)
        .innerJoin(
          journalEntries,
          eq(journalEntries.id, journalEntryLines.journalEntryId),
        )
        .where(eq(journalEntries.companyId, companyId))
        .groupBy(journalEntryLines.accountId);
      const balanceOf = (id: string): string | undefined =>
        balances.find((row) => row.accountId === id)?.debitMinusCredit;
      expect(balanceOf(payableId)).toBe("0.00");
      expect(balanceOf(expenseId)).toBe("50.00");
      expect(balanceOf(bankId)).toBe("-50.00");

      const creditEntries = await db
        .select({ id: journalEntries.id })
        .from(journalEntries)
        .where(
          and(
            eq(journalEntries.companyId, companyId),
            eq(journalEntries.sourceId, noteId),
            eq(journalEntries.sourceType, JournalSourceType.AP_CREDIT_NOTE),
          ),
        );
      expect(creditEntries).toHaveLength(1);

      const [bill] = await db
        .select({ status: paymentBills.status, paidAt: paymentBills.paidAt })
        .from(paymentBills)
        .where(eq(paymentBills.id, billId));
      expect(bill?.status).toBe(BillStatus.PAID);
      expect(bill?.paidAt).not.toBeNull();
    },
  );
});
