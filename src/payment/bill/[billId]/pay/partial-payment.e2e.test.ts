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

import { paymentBills } from "../../../db";
import { BillStatus } from "../../../enum";

const payResponse = z.object({
  success: z.literal(true),
  data: z.object({
    status: z.string(),
    amountPaid: z.number(),
    openAmount: z.number(),
    writtenOff: z.number(),
  }),
});

describe("E2E: pay a supplier bill in instalments and write off the rest", () => {
  const e2e = useE2E("payment/bill/partial-payment");

  e2e.it(
    "approves a 100.00 bill, pays 40.00, then 59.50 with a 0.50 write-off",
    async (fixtures) => {
      const { companyId } = await prepareAtlasCompany(
        fixtures,
        "E2E Partial Supplier Payments",
      );
      fixtures.cleanup(async () => {
        await db
          .delete(paymentBills)
          .where(eq(paymentBills.companyId, companyId));
      });
      const expenseId = crypto.randomUUID();
      const bankId = crypto.randomUUID();
      const payableId = crypto.randomUUID();
      const discountId = crypto.randomUUID();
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
          name: "Partial payments bank",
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
        {
          id: discountId,
          companyId,
          name: "Discounts received",
          code: "4900",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.FINANCIAL_INCOME,
        },
      ]);
      const now = Date.now();
      await db.insert(accountingPeriods).values({
        companyId,
        name: "Partial payment period",
        startDate: new Date(now - 14 * 86_400_000),
        endDate: new Date(now + 86_400_000),
      });

      const created = await postAtlas(fixtures, "payment/bill/create", {
        companyId,
        supplierName: "E2E Birch Tools",
        billNumber: "AP-E2E-PART-1",
        currency: "EUR",
        lineItems: [
          { description: "Tools", quantity: 1, unitPrice: 100, taxRate: 0 },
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

      const pay = (data: Record<string, string | number>): Promise<Response> =>
        postAtlas(fixtures, `payment/bill/${billId}/pay`, {
          accountNodeId: bankId,
          paidAt: new Date().toISOString(),
          ...data,
        });

      const first = payResponse.parse(await (await pay({ amount: 40 })).json());
      expect(first.data).toEqual({
        status: BillStatus.APPROVED,
        amountPaid: 40,
        openAmount: 60,
        writtenOff: 0,
      });

      const tooMuch = await pay({ amount: 60.01 });
      expect(tooMuch.ok).toBe(false);
      const tooLarge = await pay({
        amount: 50,
        writeOffAccountId: discountId,
        writeOffReason: "Too large",
      });
      expect(tooLarge.ok).toBe(false);

      const second = payResponse.parse(
        await (
          await pay({
            amount: 59.5,
            writeOffAccountId: discountId,
            writeOffReason: "Supplier accepted the short payment",
          })
        ).json(),
      );
      expect(second.data).toEqual({
        status: BillStatus.PAID,
        amountPaid: 99.5,
        openAmount: 0,
        writtenOff: 0.5,
      });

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
        .where(
          and(
            eq(journalEntries.companyId, companyId),
            eq(journalEntries.sourceId, billId),
          ),
        )
        .groupBy(journalEntryLines.accountId);
      const balanceOf = (id: string): string | undefined =>
        balances.find((row) => row.accountId === id)?.debitMinusCredit;
      expect(balanceOf(payableId)).toBe("0.00");
      expect(balanceOf(expenseId)).toBe("100.00");
      expect(balanceOf(bankId)).toBe("-99.50");
      expect(balanceOf(discountId)).toBe("-0.50");

      const paymentEntries = await db
        .select({ id: journalEntries.id })
        .from(journalEntries)
        .where(
          and(
            eq(journalEntries.companyId, companyId),
            eq(journalEntries.sourceId, billId),
            eq(journalEntries.sourceType, JournalSourceType.AP_PAYMENT),
          ),
        );
      expect(paymentEntries).toHaveLength(2);

      const [bill] = await db
        .select({ status: paymentBills.status })
        .from(paymentBills)
        .where(eq(paymentBills.id, billId));
      expect(bill?.status).toBe(BillStatus.PAID);
    },
  );
});
