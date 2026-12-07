/**
 * Builds the journal lines of a supplier credit note:
 *   Dr payables (total) / Cr each line's account (net) / Cr input VAT (tax).
 * A line with no account credits what the original bill line debited (its
 * expense account, or GRNI when the bill line cleared goods received).
 * A credited reverse-charge bill gets its reverse-charge booking inverted
 * pro rata. Foreign notes translate at the bill's rate (else the issue-date
 * rate); payables take the rounding so the entry balances.
 */

import "server-only";

import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  convertToFunctional,
  lookupExchangeRate,
} from "@/chart-of-accounts/exchange-rates/ecb";
import type { AutoPostLine } from "@/chart-of-accounts/shared/auto-post";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { decimalToUnits } from "@/payment/settlement";
import { getCompanyTaxRegime } from "@/tax/regime/policy";

import { paymentBillLines } from "../db";
import type { VendorCreditNote, VendorCreditNoteLine } from "./db";
import type { VendorCreditTranslationKey } from "./i18n";
import type { Bill } from "./shared";

const billSnapshot = z.object({
  inputVatDeductible: z.boolean().optional(),
  grniCleared: z.array(z.object({ poLineId: z.string() })).optional(),
  reverseCharge: z
    .object({
      base: z.number(),
      amount: z.number(),
      ratePercent: z.number(),
      eurBase: z.number().optional(),
      eurAmount: z.number().optional(),
      scope: z.enum(["eu", "thirdCountry"]).nullish(),
      taxDate: z.string().optional(),
    })
    .nullish(),
});

export interface ReverseChargeSnapshot {
  base: number;
  amount: number;
  ratePercent: number;
  eurBase: number;
  eurAmount: number;
  scope: "eu" | "thirdCountry" | null;
  taxDate: string;
}

export interface CreditNotePosting {
  lines: AutoPostLine[];
  inputVatDeductible: boolean;
  reverseCharge: ReverseChargeSnapshot | null;
}

type PostingLine = Awaited<ReturnType<typeof readBillPosting>>[number];

const round2 = (value: number): number => Math.round(value * 100) / 100;
const round4 = (value: number): number => Math.round(value * 10_000) / 10_000;

/** Posted, unreversed AP_BILL lines of a bill with their account subtype. */
async function readBillPosting(
  tx: LedgerTransaction,
  bill: Bill,
): Promise<
  {
    accountId: string;
    subtype: string;
    type: string;
    amount: number;
    currency: string;
    exchangeRate: number | null;
    functionalAmount: number | null;
    description: string | null;
  }[]
> {
  if (!bill.journalEntryId) {
    return [];
  }
  return await tx
    .select({
      accountId: journalEntryLines.accountId,
      subtype: accountNodes.subtype,
      type: journalEntryLines.type,
      amount: journalEntryLines.amount,
      currency: journalEntryLines.currency,
      exchangeRate: journalEntryLines.exchangeRate,
      functionalAmount: journalEntryLines.functionalAmount,
      description: journalEntryLines.description,
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, journalEntryLines.journalEntryId),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        eq(journalEntries.id, bill.journalEntryId),
        eq(journalEntries.companyId, bill.companyId),
        eq(journalEntries.sourceType, JournalSourceType.AP_BILL),
        eq(journalEntries.sourceId, bill.id),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
        isNull(journalEntries.reversedById),
        eq(accountNodes.companyId, bill.companyId),
      ),
    )
    .orderBy(journalEntryLines.sortOrder);
}

const NON_COST_SUBTYPES: readonly string[] = [
  AccountSubtype.ACCOUNTS_PAYABLE,
  AccountSubtype.VAT_RECEIVABLE,
  AccountSubtype.VAT_PAYABLE,
  AccountSubtype.GOODS_RECEIVED_NOT_INVOICED,
  AccountSubtype.INVENTORY,
  AccountSubtype.COGS,
];

export async function buildCreditNotePosting(
  tx: LedgerTransaction,
  note: VendorCreditNote,
  noteLines: readonly VendorCreditNoteLine[],
  bill: Bill | null,
  functionalCurrency: string,
  labels: { reverseCharge: string; vat: string },
): Promise<CreditNotePosting | { error: VendorCreditTranslationKey }> {
  const currency = note.currency.toUpperCase();
  let posting: PostingLine[] = [];
  let snapshot: z.infer<typeof billSnapshot> | undefined;
  let rate: number | null = null;

  if (bill) {
    posting = await readBillPosting(tx, bill);
    const payable = posting.filter(
      (line) =>
        line.type === LineType.CREDIT &&
        line.subtype === AccountSubtype.ACCOUNTS_PAYABLE &&
        line.currency.toUpperCase() === bill.currency.toUpperCase(),
    );
    if (payable.length !== 1 || payable[0]?.amount !== bill.total) {
      return { error: "errors.originalPosting" };
    }
    snapshot = billSnapshot.safeParse(bill.metadata).data;
    const historical = payable[0];
    if (currency !== functionalCurrency && historical) {
      rate =
        historical.exchangeRate ??
        (historical.functionalAmount && historical.amount > 0
          ? historical.functionalAmount / historical.amount
          : null);
    }
  }
  if (currency !== functionalCurrency && rate === null) {
    rate =
      (
        await lookupExchangeRate(
          tx,
          currency,
          functionalCurrency,
          note.issueDate,
        )
      )?.rate ?? null;
    if (!rate || !Number.isFinite(rate) || rate <= 0) {
      return { error: "errors.missingRate" };
    }
  }

  const inputVatDeductible = bill
    ? snapshot?.inputVatDeductible !== false
    : !(await getCompanyTaxRegime(tx, note.companyId, note.issueDate)).exempt;

  // Resolve the credited account of each bill line from the bill posting.
  const billLineIds = noteLines.flatMap(({ originalBillLineId }) =>
    originalBillLineId ? [originalBillLineId] : [],
  );
  const billLines =
    bill && billLineIds.length
      ? await tx
          .select()
          .from(paymentBillLines)
          .where(eq(paymentBillLines.billId, bill.id))
      : [];
  const grniPoLines = new Set(
    (snapshot?.grniCleared ?? []).map(({ poLineId }) => poLineId),
  );
  const accountFor = (line: VendorCreditNoteLine): AutoPostLine | null => {
    if (line.accountId) {
      return {
        subtype: AccountSubtype.OPEX,
        accountNodeId: line.accountId,
        type: LineType.CREDIT,
        amount: 0,
        currency,
      };
    }
    const billLine = billLines.find(({ id }) => id === line.originalBillLineId);
    if (!billLine) {
      return null;
    }
    const debits = posting.filter((p) => p.type === LineType.DEBIT);
    if (
      billLine.purchaseOrderLineId &&
      grniPoLines.has(billLine.purchaseOrderLineId)
    ) {
      const grni =
        debits.find(
          (p) =>
            p.subtype === AccountSubtype.GOODS_RECEIVED_NOT_INVOICED &&
            p.description === billLine.description,
        ) ??
        debits.find(
          (p) => p.subtype === AccountSubtype.GOODS_RECEIVED_NOT_INVOICED,
        );
      return grni
        ? {
            subtype: AccountSubtype.GOODS_RECEIVED_NOT_INVOICED,
            accountNodeId: grni.accountId,
            type: LineType.CREDIT,
            amount: 0,
            currency,
          }
        : null;
    }
    if (billLine.expenseAccountId) {
      return {
        subtype: AccountSubtype.OPEX,
        accountNodeId: billLine.expenseAccountId,
        type: LineType.CREDIT,
        amount: 0,
        currency,
      };
    }
    const cost = debits.find(
      (p) =>
        !NON_COST_SUBTYPES.includes(p.subtype) &&
        p.description === billLine.description &&
        p.currency.toUpperCase() === bill?.currency.toUpperCase(),
    );
    return cost
      ? {
          subtype: AccountSubtype.OPEX,
          accountNodeId: cost.accountId,
          type: LineType.CREDIT,
          amount: 0,
          currency,
        }
      : null;
  };

  const lines: AutoPostLine[] = [
    {
      subtype: AccountSubtype.ACCOUNTS_PAYABLE,
      accountNodeId: posting.find(
        (p) =>
          p.type === LineType.CREDIT &&
          p.subtype === AccountSubtype.ACCOUNTS_PAYABLE,
      )?.accountId,
      type: LineType.DEBIT,
      amount: note.total,
      currency,
      description: note.supplierName,
    },
  ];
  let taxUnits = 0;
  for (const line of noteLines) {
    const target = accountFor(line);
    if (!target) {
      return { error: "errors.originalPosting" };
    }
    const net = inputVatDeductible
      ? round4(line.lineTotal - line.taxAmount)
      : line.lineTotal;
    taxUnits += inputVatDeductible ? decimalToUnits(line.taxAmount) : 0;
    if (net > 0) {
      lines.push({ ...target, amount: net, description: line.description });
    }
  }
  if (taxUnits > 0) {
    const vat = posting.find(
      (p) =>
        p.type === LineType.DEBIT &&
        p.subtype === AccountSubtype.VAT_RECEIVABLE,
    );
    lines.push({
      subtype: AccountSubtype.VAT_RECEIVABLE,
      accountNodeId: vat?.accountId,
      type: LineType.CREDIT,
      amount: taxUnits / 10_000,
      currency,
      description: labels.vat,
    });
  }

  // Reverse charge: invert the bill's Dr cost / Cr VAT payable pro rata.
  let reverseCharge: ReverseChargeSnapshot | null = null;
  const charge = snapshot?.reverseCharge;
  if (
    bill &&
    charge &&
    charge.eurAmount !== undefined &&
    charge.eurBase !== undefined
  ) {
    const share =
      bill.subtotal > 0 ? Math.min(1, note.subtotal / bill.subtotal) : 0;
    const eurAmount = round2(charge.eurAmount * share);
    if (eurAmount > 0) {
      const vatPayable = posting.find(
        (p) =>
          p.type === LineType.CREDIT &&
          p.subtype === AccountSubtype.VAT_PAYABLE &&
          p.currency.toUpperCase() === "EUR",
      );
      const cost = posting.find(
        (p) =>
          p.type === LineType.DEBIT &&
          p.currency.toUpperCase() === "EUR" &&
          vatPayable !== undefined &&
          p.amount === vatPayable.amount &&
          !NON_COST_SUBTYPES.includes(p.subtype),
      );
      lines.push(
        {
          subtype: AccountSubtype.VAT_PAYABLE,
          accountNodeId: vatPayable?.accountId,
          type: LineType.DEBIT,
          amount: eurAmount,
          currency: "EUR",
          description: labels.reverseCharge,
        },
        {
          subtype: AccountSubtype.OPEX,
          accountNodeId: cost?.accountId,
          type: LineType.CREDIT,
          amount: eurAmount,
          currency: "EUR",
          description: labels.reverseCharge,
        },
      );
      reverseCharge = {
        base: round2(charge.base * share),
        amount: round2(charge.amount * share),
        ratePercent: charge.ratePercent,
        eurBase: round2(charge.eurBase * share),
        eurAmount,
        scope: charge.scope ?? null,
        taxDate: note.issueDate.toISOString().slice(0, 10),
      };
    }
  }

  // Explicit translation whenever any line is foreign; payables balance it.
  if (
    lines.some((line) => line.currency.toUpperCase() !== functionalCurrency)
  ) {
    if (rate === null) {
      return { error: "errors.missingRate" };
    }
    const fxRate = rate;
    let balanceUnits = 0;
    for (const line of lines.slice(1)) {
      const native = line.currency.toUpperCase() === functionalCurrency;
      const functionalAmount = native
        ? line.amount
        : convertToFunctional(line.amount, fxRate);
      line.functionalAmount = functionalAmount;
      line.functionalCurrency = functionalCurrency;
      line.exchangeRate = native ? 1 : fxRate;
      balanceUnits +=
        (line.type === LineType.CREDIT ? 1 : -1) *
        Math.round(functionalAmount * 10_000);
    }
    const payable = lines[0];
    if (payable) {
      payable.functionalAmount = balanceUnits / 10_000;
      payable.functionalCurrency = functionalCurrency;
      payable.exchangeRate = currency === functionalCurrency ? 1 : fxRate;
    }
  }

  return { lines, inputVatDeductible, reverseCharge };
}
