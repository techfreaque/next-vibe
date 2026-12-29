/**
 * Server helpers shared by the supplier credit note repositories: company
 * access, locked note reads, line preparation with the per-bill-line caps,
 * totals, open amounts and the bill status after credit is used.
 */

import "server-only";

import { and, desc, eq, inArray, ne, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  type ErrorResponseTypesElements,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  LineType,
} from "@/chart-of-accounts/enum";
import { accountingDay } from "@/chart-of-accounts/shared/journal-validation";
import { writeJournalReversal } from "@/chart-of-accounts/shared/ledger-reversal";
import {
  findOpenPeriod,
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import type { CompanyMember } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import {
  getBillPaymentsSubquery,
  getVendorCreditRemainingSubquery,
  vendorCreditRemaining,
} from "@/finance/document-balance";
import {
  type DimensionShare,
  dimensionSharesByLine,
  tagPostedLines,
} from "@/payment/invoice/line/shared/accounting";
import { decimalToUnits, unitsToAmount } from "@/payment/settlement";
import { catalogProducts } from "@/products/db";
import { calculateSettledTaxLine } from "@/tax/line-settlement";

import { paymentBillLines, paymentBills } from "../db";
import { BillStatus } from "../enum";
import {
  type VendorCreditNote,
  vendorCreditNoteLines,
  vendorCreditNotes,
} from "./db";
import type { VendorCreditLineInput } from "./definition-shared";
import { VendorCreditStatus } from "./enum";
import { scopedTranslation, type VendorCreditTranslationKey } from "./i18n";

export type Bill = typeof paymentBills.$inferSelect;

export const VENDOR_CREDIT_WRITE_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
  CompanyMemberRole.MEMBER,
];

/** Accounts a free credit note line may credit. */
const CREDITABLE_SUBTYPES = [
  AccountSubtype.INVENTORY,
  AccountSubtype.GOODS_RECEIVED_NOT_INVOICED,
  AccountSubtype.PREPAID,
  AccountSubtype.FIXED_ASSET,
] as const;

export const billVendorMetadata = z.object({ vendorId: z.uuid() });

/** The vendor a bill belongs to: the column, else the metadata link. */
export function billVendorId(bill: Bill): string | null {
  return (
    bill.vendorId ??
    billVendorMetadata.safeParse(bill.metadata).data?.vendorId ??
    null
  );
}

/** Same supplier: vendor ids when both documents have one, else the exact name. */
export function sameSupplier(note: VendorCreditNote, bill: Bill): boolean {
  const vendorId = billVendorId(bill);
  if (note.vendorId && vendorId) {
    return note.vendorId === vendorId;
  }
  return note.supplierName.trim() === bill.supplierName.trim();
}

export function failWith(
  locale: CountryLanguage,
  key: VendorCreditTranslationKey,
  errorType: ErrorResponseTypesElements[keyof ErrorResponseTypesElements],
): ErrorResponseType {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({ message: t(key), errorType });
}

/**
 * Membership check for the company. Writes post to the ledger like supplier
 * bills, so they need the same ACCOUNTANT role as bill create/approve.
 */
export async function requireVendorCreditMember(
  userId: string,
  companyId: string,
  write: boolean,
  logger: EndpointLogger,
  locale: CountryLanguage,
  client: Pick<typeof db, "select"> = db,
): Promise<ResponseType<CompanyMember>> {
  const access = await CompanyAuthRepository.requireMember(
    userId,
    companyId,
    write ? CompanyMemberRole.ACCOUNTANT : CompanyMemberRole.VIEWER,
    logger,
    locale,
    client,
  );
  if (!access.success) {
    return failWith(
      locale,
      "errors.forbidden.description",
      ErrorResponseTypes.FORBIDDEN,
    );
  }
  return access;
}

/**
 * Run a write on one credit note: checks the write role, locks the company
 * ledger and the note row, then calls `run` inside the transaction.
 */
export async function withNoteForWrite<T>(
  creditNoteId: string,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
  run: (
    tx: LedgerTransaction,
    note: VendorCreditNote,
    functionalCurrency: string,
  ) => Promise<ResponseType<T>>,
): Promise<ResponseType<T>> {
  const [observed] = await db
    .select({ companyId: vendorCreditNotes.companyId })
    .from(vendorCreditNotes)
    .where(eq(vendorCreditNotes.id, creditNoteId))
    .limit(1);
  if (!observed) {
    return failWith(
      locale,
      "errors.notFound.description",
      ErrorResponseTypes.NOT_FOUND,
    );
  }
  const access = await requireVendorCreditMember(
    userId,
    observed.companyId,
    true,
    logger,
    locale,
  );
  if (!access.success) {
    return access;
  }
  return await db.transaction(async (tx) => {
    const company = await lockLedgerCompany(tx, observed.companyId);
    const [note] = await tx
      .select()
      .from(vendorCreditNotes)
      .where(
        and(
          eq(vendorCreditNotes.id, creditNoteId),
          eq(vendorCreditNotes.companyId, observed.companyId),
        ),
      )
      .limit(1)
      .for("update");
    if (!note) {
      return failWith(
        locale,
        "errors.notFound.description",
        ErrorResponseTypes.NOT_FOUND,
      );
    }
    return await run(tx, note, (company?.currency ?? "EUR").toUpperCase());
  });
}

/** Open amount of a bill in 1/10000 units: total minus payments and credit. */
export async function billOpenUnits(
  tx: Pick<typeof db, "select">,
  bill: Bill,
): Promise<number> {
  const payments = getBillPaymentsSubquery(tx, bill.companyId, bill.currency);
  const [row] = await tx
    .select({ paid: payments.paid })
    .from(payments)
    .where(sql`${payments.billId} = ${bill.id}`);
  return decimalToUnits(bill.total) - decimalToUnits(row?.paid ?? 0);
}

/** Remaining credit of a note in 1/10000 units. */
export async function noteRemainingUnits(
  tx: Pick<typeof db, "select">,
  note: VendorCreditNote,
): Promise<number> {
  const remaining = getVendorCreditRemainingSubquery(tx, note.companyId);
  const [row] = await tx
    .select({ remaining: vendorCreditRemaining(remaining) })
    .from(vendorCreditNotes)
    .leftJoin(
      remaining,
      sql`${remaining.creditNoteId} = ${vendorCreditNotes.id}`,
    )
    .where(eq(vendorCreditNotes.id, note.id));
  return decimalToUnits(row?.remaining ?? 0);
}

/**
 * After credit was used or released: a fully settled approved bill becomes
 * PAID, a paid bill with something open again goes back to APPROVED.
 */
export async function syncBillSettlement(
  tx: LedgerTransaction,
  billId: string,
  at: Date,
): Promise<typeof BillStatus.APPROVED | typeof BillStatus.PAID | null> {
  const [bill] = await tx
    .select()
    .from(paymentBills)
    .where(eq(paymentBills.id, billId))
    .limit(1)
    .for("update");
  if (
    !bill ||
    (bill.status !== BillStatus.APPROVED && bill.status !== BillStatus.PAID)
  ) {
    return null;
  }
  const open = await billOpenUnits(tx, bill);
  if (bill.status === BillStatus.APPROVED && open <= 0) {
    await tx
      .update(paymentBills)
      .set({ status: BillStatus.PAID, paidAt: at, updatedAt: new Date() })
      .where(eq(paymentBills.id, bill.id));
    return BillStatus.PAID;
  }
  if (bill.status === BillStatus.PAID && open > 0) {
    await tx
      .update(paymentBills)
      .set({ status: BillStatus.APPROVED, paidAt: null, updatedAt: new Date() })
      .where(eq(paymentBills.id, bill.id));
    return BillStatus.APPROVED;
  }
  return bill.status;
}

/** Recompute the note header from its lines. */
export async function refreshNoteTotals(
  tx: LedgerTransaction,
  creditNoteId: string,
): Promise<{ subtotal: number; taxAmount: number; total: number }> {
  const lines = await tx
    .select({
      taxAmount: vendorCreditNoteLines.taxAmount,
      lineTotal: vendorCreditNoteLines.lineTotal,
    })
    .from(vendorCreditNoteLines)
    .where(eq(vendorCreditNoteLines.creditNoteId, creditNoteId));
  const taxUnits = lines.reduce(
    (sum, l) => sum + decimalToUnits(l.taxAmount),
    0,
  );
  const totalUnits = lines.reduce(
    (sum, l) => sum + decimalToUnits(l.lineTotal),
    0,
  );
  const totals = {
    subtotal: (totalUnits - taxUnits) / 10_000,
    taxAmount: taxUnits / 10_000,
    total: totalUnits / 10_000,
  };
  await tx
    .update(vendorCreditNotes)
    .set({ ...totals, updatedAt: new Date() })
    .where(eq(vendorCreditNotes.id, creditNoteId));
  return totals;
}

type PreparedLine = Omit<
  typeof vendorCreditNoteLines.$inferInsert,
  "creditNoteId" | "sortOrder"
>;

/**
 * Validate one line against the note and, for a bill line, against what is
 * still creditable on it (quantity, gross and VAT across every draft or
 * posted note of the company). Lines already inserted in this transaction
 * count, so several lines of one request share the cap.
 */
export async function prepareLine(
  tx: LedgerTransaction,
  note: Pick<VendorCreditNote, "id" | "companyId" | "originalBillId">,
  input: VendorCreditLineInput,
): Promise<{ line: PreparedLine } | { error: VendorCreditTranslationKey }> {
  if (
    input.productId &&
    !(await isCompanyProduct(tx, note.companyId, input.productId))
  ) {
    return { error: "errors.invalidProduct" };
  }
  if (input.originalBillLineId) {
    if (!note.originalBillId) {
      return { error: "errors.billLineMismatch" };
    }
    const [billLine] = await tx
      .select()
      .from(paymentBillLines)
      .where(
        and(
          eq(paymentBillLines.id, input.originalBillLineId),
          eq(paymentBillLines.billId, note.originalBillId),
        ),
      )
      .limit(1);
    if (!billLine) {
      return { error: "errors.billLineMismatch" };
    }
    // An overriding account must be a creditable account of the company,
    // exactly like on a free line.
    const overrideAccountId = input.accountId
      ? await findCreditableAccount(tx, note.companyId, input.accountId)
      : null;
    if (input.accountId && !overrideAccountId) {
      return { error: "errors.invalidAccount" };
    }
    const unitPrice = input.unitPrice ?? billLine.unitPrice;
    if (unitPrice > billLine.unitPrice) {
      return { error: "errors.unitPriceTooHigh" };
    }
    const amounts = calculateSettledTaxLine({
      quantity: input.quantity,
      unitPrice,
      taxRate: billLine.taxRate,
    });
    if (
      !Number.isFinite(amounts.lineTotal) ||
      amounts.lineTotal <= 0 ||
      amounts.quantity <= 0
    ) {
      return { error: "errors.invalidLine" };
    }
    const [prior] = await tx
      .select({
        quantity: sql<string>`coalesce(sum(${vendorCreditNoteLines.quantity}), 0)`,
        lineTotal: sql<string>`coalesce(sum(${vendorCreditNoteLines.lineTotal}), 0)`,
        taxAmount: sql<string>`coalesce(sum(${vendorCreditNoteLines.taxAmount}), 0)`,
      })
      .from(vendorCreditNoteLines)
      .innerJoin(
        vendorCreditNotes,
        eq(vendorCreditNotes.id, vendorCreditNoteLines.creditNoteId),
      )
      .where(
        and(
          eq(vendorCreditNoteLines.originalBillLineId, billLine.id),
          eq(vendorCreditNotes.companyId, note.companyId),
          ne(vendorCreditNotes.status, VendorCreditStatus.VOIDED),
        ),
      );
    // The credit that takes the last units of the bill line gets exactly
    // what is left of its VAT and gross: per-unit rounding (3 x 0.23 for a
    // 0.68 tax line) must neither block it nor leave a cent behind.
    const completesLine =
      decimalToUnits(prior?.quantity ?? 0) +
        decimalToUnits(amounts.quantity) ===
      decimalToUnits(billLine.quantity);
    if (completesLine) {
      const taxLeft =
        decimalToUnits(billLine.taxAmount) -
        decimalToUnits(prior?.taxAmount ?? 0);
      const totalLeft =
        decimalToUnits(billLine.lineTotal) -
        decimalToUnits(prior?.lineTotal ?? 0);
      const fullPrice =
        decimalToUnits(unitPrice) === decimalToUnits(billLine.unitPrice);
      const netUnits =
        decimalToUnits(amounts.lineTotal) - decimalToUnits(amounts.taxAmount);
      const taxUnits = fullPrice
        ? taxLeft
        : Math.min(decimalToUnits(amounts.taxAmount), taxLeft);
      const totalUnits = fullPrice
        ? totalLeft
        : Math.min(netUnits + taxUnits, totalLeft);
      if (taxUnits >= 0 && totalUnits > 0) {
        amounts.taxAmount = unitsToAmount(taxUnits);
        amounts.lineTotal = unitsToAmount(totalUnits);
        amounts.netAmount = unitsToAmount(totalUnits - taxUnits);
      }
    }
    if (
      decimalToUnits(prior?.quantity ?? 0) + decimalToUnits(amounts.quantity) >
        decimalToUnits(billLine.quantity) ||
      decimalToUnits(prior?.lineTotal ?? 0) +
        decimalToUnits(amounts.lineTotal) >
        decimalToUnits(billLine.lineTotal) ||
      decimalToUnits(prior?.taxAmount ?? 0) +
        decimalToUnits(amounts.taxAmount) >
        decimalToUnits(billLine.taxAmount)
    ) {
      return { error: "errors.lineLimit" };
    }
    return {
      line: {
        originalBillLineId: billLine.id,
        description: input.description ?? billLine.description,
        productId: input.productId ?? billLine.productId,
        accountId: overrideAccountId,
        quantity: amounts.quantity,
        unitPrice: amounts.unitPrice,
        taxRate: amounts.taxRate,
        taxAmount: amounts.taxAmount,
        lineTotal: amounts.lineTotal,
      },
    };
  }

  if (!input.description || input.unitPrice === undefined) {
    return { error: "errors.invalidLine" };
  }
  const chosenAccountId =
    input.accountId ??
    (note.originalBillId
      ? await billCostAccount(tx, note.companyId, note.originalBillId)
      : null);
  if (!chosenAccountId) {
    return { error: "errors.accountRequired" };
  }
  const accountId = await findCreditableAccount(
    tx,
    note.companyId,
    chosenAccountId,
  );
  if (!accountId) {
    return { error: "errors.invalidAccount" };
  }
  const amounts = calculateSettledTaxLine({
    quantity: input.quantity,
    unitPrice: input.unitPrice,
    taxRate: input.taxRate ?? 0,
  });
  if (!Number.isFinite(amounts.lineTotal) || amounts.lineTotal <= 0) {
    return { error: "errors.invalidLine" };
  }
  return {
    line: {
      originalBillLineId: null,
      description: input.description,
      productId: input.productId ?? null,
      accountId,
      quantity: amounts.quantity,
      unitPrice: amounts.unitPrice,
      taxRate: amounts.taxRate,
      taxAmount: amounts.taxAmount,
      lineTotal: amounts.lineTotal,
    },
  };
}

/** True when the product is in the company's catalog. */
async function isCompanyProduct(
  tx: Pick<typeof db, "select">,
  companyId: string,
  productId: string,
): Promise<boolean> {
  const [product] = await tx
    .select({ id: catalogProducts.id })
    .from(catalogProducts)
    .where(
      and(
        eq(catalogProducts.id, productId),
        eq(catalogProducts.companyId, companyId),
      ),
    )
    .limit(1);
  return Boolean(product);
}

/**
 * The expense account a bill booked its largest cost to: a price reduction on
 * the bill lowers the same cost, so nobody has to know the account. Goods that
 * went through stock have none here; their account stays a choice.
 */
async function billCostAccount(
  tx: Pick<typeof db, "select">,
  companyId: string,
  billId: string,
): Promise<string | null> {
  const [cost] = await tx
    .select({ accountId: journalEntryLines.accountId })
    .from(paymentBills)
    .innerJoin(
      journalEntryLines,
      eq(journalEntryLines.journalEntryId, paymentBills.journalEntryId),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        eq(paymentBills.id, billId),
        eq(paymentBills.companyId, companyId),
        eq(journalEntryLines.type, LineType.DEBIT),
        eq(accountNodes.type, AccountType.EXPENSE),
      ),
    )
    .orderBy(desc(journalEntryLines.amount))
    .limit(1);
  return cost?.accountId ?? null;
}

/** An active, postable expense or stock-side account of the company. */
export async function findCreditableAccount(
  tx: Pick<typeof db, "select">,
  companyId: string,
  accountId: string,
): Promise<string | null> {
  const [account] = await tx
    .select({
      id: accountNodes.id,
      type: accountNodes.type,
      subtype: accountNodes.subtype,
    })
    .from(accountNodes)
    .where(
      and(
        eq(accountNodes.id, accountId),
        eq(accountNodes.companyId, companyId),
        eq(accountNodes.isActive, true),
        eq(accountNodes.isPostable, true),
      ),
    )
    .limit(1);
  if (!account) {
    return null;
  }
  return account.type === AccountType.EXPENSE ||
    CREDITABLE_SUBTYPES.some((subtype) => subtype === account.subtype)
    ? account.id
    : null;
}

/** Insert prepared lines one by one so the caps see earlier lines. */
export async function insertLines(
  tx: LedgerTransaction,
  note: Pick<VendorCreditNote, "id" | "companyId" | "originalBillId">,
  inputs: readonly VendorCreditLineInput[],
): Promise<VendorCreditTranslationKey | null> {
  const [last] = await tx
    .select({
      sortOrder:
        sql<number>`coalesce(max(${vendorCreditNoteLines.sortOrder}), -1)`.mapWith(
          Number,
        ),
    })
    .from(vendorCreditNoteLines)
    .where(eq(vendorCreditNoteLines.creditNoteId, note.id));
  let sortOrder = (last?.sortOrder ?? -1) + 1;
  for (const input of inputs) {
    const prepared = await prepareLine(tx, note, input);
    if ("error" in prepared) {
      return prepared.error;
    }
    await tx
      .insert(vendorCreditNoteLines)
      .values({ ...prepared.line, creditNoteId: note.id, sortOrder });
    sortOrder += 1;
  }
  return null;
}

/** All credits of a bill together, free lines included, stay within its total. */
export async function overBilledError(
  tx: Pick<typeof db, "select">,
  note: Pick<VendorCreditNote, "companyId" | "originalBillId">,
): Promise<VendorCreditTranslationKey | null> {
  if (!note.originalBillId) {
    return null;
  }
  const [bill] = await tx
    .select({
      total: paymentBills.total,
      credited: sql<string>`coalesce(sum(${vendorCreditNoteLines.lineTotal}), 0)`,
    })
    .from(paymentBills)
    .innerJoin(
      vendorCreditNotes,
      eq(vendorCreditNotes.originalBillId, paymentBills.id),
    )
    .innerJoin(
      vendorCreditNoteLines,
      eq(vendorCreditNoteLines.creditNoteId, vendorCreditNotes.id),
    )
    .where(
      and(
        eq(paymentBills.id, note.originalBillId),
        eq(vendorCreditNotes.companyId, note.companyId),
        ne(vendorCreditNotes.status, VendorCreditStatus.VOIDED),
      ),
    )
    .groupBy(paymentBills.id);
  return bill && decimalToUnits(bill.credited) > decimalToUnits(bill.total)
    ? "errors.billLimit"
    : null;
}

/** Lines of a bill with what is still creditable (for "credit everything left"). */
export async function remainingBillLines(
  tx: Pick<typeof db, "select">,
  companyId: string,
  billId: string,
): Promise<{ originalBillLineId: string; quantity: number }[]> {
  const billLines = await tx
    .select({ id: paymentBillLines.id, quantity: paymentBillLines.quantity })
    .from(paymentBillLines)
    .where(eq(paymentBillLines.billId, billId))
    .orderBy(paymentBillLines.sortOrder, paymentBillLines.id);
  if (billLines.length === 0) {
    return [];
  }
  const credited = await tx
    .select({
      lineId: vendorCreditNoteLines.originalBillLineId,
      quantity: sql<string>`sum(${vendorCreditNoteLines.quantity})`,
    })
    .from(vendorCreditNoteLines)
    .innerJoin(
      vendorCreditNotes,
      eq(vendorCreditNotes.id, vendorCreditNoteLines.creditNoteId),
    )
    .where(
      and(
        eq(vendorCreditNotes.companyId, companyId),
        ne(vendorCreditNotes.status, VendorCreditStatus.VOIDED),
        inArray(
          vendorCreditNoteLines.originalBillLineId,
          billLines.map(({ id }) => id),
        ),
      ),
    )
    .groupBy(vendorCreditNoteLines.originalBillLineId);
  const done = new Map(
    credited.map((row) => [row.lineId, decimalToUnits(row.quantity)]),
  );
  return billLines.flatMap((line) => {
    const left = decimalToUnits(line.quantity) - (done.get(line.id) ?? 0);
    return left > 0
      ? [{ originalBillLineId: line.id, quantity: left / 10_000 }]
      : [];
  });
}

/** The note state every action returns. */
export async function readNoteState(
  tx: Pick<typeof db, "select">,
  creditNoteId: string,
): Promise<{
  id: string;
  status: VendorCreditNote["status"];
  total: number;
  remaining: number;
  journalEntryId: string | null;
}> {
  const [note] = await tx
    .select()
    .from(vendorCreditNotes)
    .where(eq(vendorCreditNotes.id, creditNoteId))
    .limit(1);
  if (!note) {
    return {
      id: creditNoteId,
      status: VendorCreditStatus.VOIDED,
      total: 0,
      remaining: 0,
      journalEntryId: null,
    };
  }
  const posted = note.status === VendorCreditStatus.POSTED;
  return {
    id: note.id,
    status: note.status,
    total: note.total,
    remaining: posted ? (await noteRemainingUnits(tx, note)) / 10_000 : 0,
    journalEntryId: note.journalEntryId,
  };
}

/**
 * Reverse one posted, unreversed entry of the company today (or on the
 * entry date when that lies in the future). Returns an error key on refusal.
 */
export async function reverseEntry(
  tx: LedgerTransaction,
  companyId: string,
  journalEntryId: string,
  userId: string,
  memo: string,
): Promise<{ id: string } | { error: VendorCreditTranslationKey }> {
  const [entry] = await tx
    .select()
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.id, journalEntryId),
        eq(journalEntries.companyId, companyId),
      ),
    )
    .limit(1)
    .for("update");
  if (
    !entry ||
    entry.status !== JournalEntryStatus.POSTED ||
    entry.reversedById
  ) {
    return { error: "errors.originalPosting" };
  }
  const today = new Date();
  const date =
    accountingDay(entry.date) > accountingDay(today) ? entry.date : today;
  const period = await findOpenPeriod(tx, companyId, date);
  if (!period) {
    return { error: "errors.noPeriod" };
  }
  const lines = await tx
    .select()
    .from(journalEntryLines)
    .where(eq(journalEntryLines.journalEntryId, entry.id))
    .orderBy(journalEntryLines.sortOrder);
  const reversal = await writeJournalReversal(tx, entry, lines, {
    periodId: period.id,
    date,
    userId,
    memo,
  });
  if (!reversal) {
    return { error: "errors.posting" };
  }
  // Dimension tags follow the reversal (same sortOrder), so the P&L by
  // dimension nets to zero for a voided note or reversed allocation.
  const shares = await dimensionSharesByLine(
    tx,
    companyId,
    lines.map((line) => line.id),
  );
  const tags = new Map<number, DimensionShare[]>();
  for (const line of lines) {
    const lineShares = shares.get(line.id);
    if (lineShares?.length && line.sortOrder !== null) {
      tags.set(line.sortOrder, lineShares);
    }
  }
  await tagPostedLines(tx, {
    companyId,
    journalEntryId: reversal.id,
    userId,
    tags,
  });
  return { id: reversal.id };
}
