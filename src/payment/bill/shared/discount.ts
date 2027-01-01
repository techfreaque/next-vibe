/**
 * Early-payment discounts on supplier bills: what each bill's terms allow, the
 * account they are booked to and the input VAT that goes back with them.
 */

import "server-only";

import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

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
  companyCharts,
  companyPosting,
} from "@/chart-of-accounts/shared/company-chart";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { postedTaxParts } from "@/chart-of-accounts/shared/tax-accounts";
import { ensureTemplateAccount } from "@/chart-of-accounts/shared/template-account";
import { contactPartners } from "@/contacts/db";
import { bankStatementLineSplits } from "@/finance/bank/db";
import { type PaymentBill, paymentBills } from "@/payment/db";
import {
  applyEarlyDiscount,
  type DiscountOutcome,
  type EarlyDiscount,
  earlyDiscount,
} from "@/payment/payment-terms/early-discount";
import type { PaymentTermLineInput } from "@/payment/payment-terms/schedule";
import { loadTerms } from "@/payment/payment-terms/shared";
import {
  decimalToUnits,
  findWriteOffAccount,
  RESIDUAL_TEXT,
  REVERSE_CHARGE_TEXT,
  type SettlementInput,
} from "@/payment/settlement";
import {
  vendorCreditAllocations,
  vendorCreditNotes,
} from "@/payment/vendor-credit/db";
import {
  VendorCreditAllocationKind,
  VendorCreditStatus,
} from "@/payment/vendor-credit/enum";
import { getCountryProfile } from "@/tax/compliance/profiles";

import {
  billSnapshot,
  readBillPosting,
  reverseChargeLegs,
} from "./posted-bill";

type Reader = Pick<typeof db, "select">;

/** The payment terms of each supplier; one without terms is absent. */
export async function loadSupplierTermLines(
  client: Reader,
  companyId: string,
  vendorIds: readonly (string | null)[],
): Promise<Map<string, PaymentTermLineInput[]>> {
  const ids = [...new Set(vendorIds.flatMap((id) => (id ? [id] : [])))];
  if (ids.length === 0) {
    return new Map();
  }
  const vendors = await client
    .select({
      id: contactPartners.id,
      termId: contactPartners.vendorPaymentTermsId,
    })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.companyId, companyId),
        inArray(contactPartners.id, ids),
      ),
    );
  const termIds = [
    ...new Set(vendors.flatMap(({ termId }) => (termId ? [termId] : []))),
  ];
  const terms = await loadTerms(client, companyId, termIds, false);
  const lines = new Map(terms.map((term) => [term.term.id, term.lines]));
  return new Map(
    vendors.flatMap(({ id, termId }) => {
      const found = termId ? lines.get(termId) : undefined;
      return found ? [[id, found] as const] : [];
    }),
  );
}

/** What supplier credit notes settled on each bill, and the VAT in it. */
export async function loadBillCredits(
  client: Reader,
  companyId: string,
  billIds: readonly string[],
): Promise<Map<string, { cents: number; taxUnits: number }>> {
  if (billIds.length === 0) {
    return new Map();
  }
  const rows = await client
    .select({
      billId: vendorCreditAllocations.billId,
      amount: sql<string>`sum(${vendorCreditAllocations.amount})`,
      tax: sql<string>`sum(${vendorCreditAllocations.amount} * ${vendorCreditNotes.taxAmount} / nullif(${vendorCreditNotes.total}, 0))`,
    })
    .from(vendorCreditAllocations)
    .innerJoin(
      vendorCreditNotes,
      eq(vendorCreditNotes.id, vendorCreditAllocations.creditNoteId),
    )
    .where(
      and(
        eq(vendorCreditAllocations.companyId, companyId),
        inArray(vendorCreditAllocations.billId, [...billIds]),
        eq(vendorCreditAllocations.kind, VendorCreditAllocationKind.BILL),
        eq(vendorCreditNotes.status, VendorCreditStatus.POSTED),
        isNull(vendorCreditAllocations.reversedAt),
      ),
    )
    .groupBy(vendorCreditAllocations.billId);
  return new Map(
    rows.flatMap(({ billId, amount, tax }) =>
      billId
        ? [
            [
              billId,
              {
                cents: Math.round(Number(amount) * 100),
                taxUnits: decimalToUnits(tax),
              },
            ] as const,
          ]
        : [],
    ),
  );
}

/** The discount each bill still allows; one without is absent. */
export async function loadBillDiscounts(
  client: Reader,
  companyId: string,
  billIds: readonly string[],
  open: ReadonlyMap<string, { openCents: number }>,
): Promise<Map<string, EarlyDiscount>> {
  if (billIds.length === 0) {
    return new Map();
  }
  const bills = await client
    .select({
      id: paymentBills.id,
      vendorId: paymentBills.vendorId,
      billDate: paymentBills.billDate,
      total: paymentBills.total,
    })
    .from(paymentBills)
    .where(
      and(
        eq(paymentBills.companyId, companyId),
        inArray(paymentBills.id, [...billIds]),
      ),
    );
  const terms = await loadSupplierTermLines(
    client,
    companyId,
    bills.map(({ vendorId }) => vendorId),
  );
  const credits = await loadBillCredits(
    client,
    companyId,
    bills.flatMap(({ id, vendorId }) =>
      vendorId && terms.has(vendorId) ? [id] : [],
    ),
  );
  return new Map(
    bills.flatMap((bill) => {
      const discount = earlyDiscount({
        termLines: (bill.vendorId && terms.get(bill.vendorId)) || null,
        date: bill.billDate,
        totalCents: Math.round(bill.total * 100),
        creditedCents: credits.get(bill.id)?.cents ?? 0,
        openCents: open.get(bill.id)?.openCents ?? 0,
      });
      return discount ? [[bill.id, discount] as const] : [];
    }),
  );
}

/** The discount a bill still allows, null when its terms give none. */
export async function loadBillDiscount(
  client: Reader,
  bill: Pick<PaymentBill, "id" | "companyId">,
  openCents: number,
): Promise<EarlyDiscount | null> {
  const found = await loadBillDiscounts(
    client,
    bill.companyId,
    [bill.id],
    new Map([[bill.id, { openCents }]]),
  );
  return found.get(bill.id) ?? null;
}

/**
 * Why money is still owed on a bill whose supplier gives a discount: what its
 * first payment did with it. Undefined while nothing was paid or kept back.
 */
export async function readMissedDiscount(
  client: Pick<typeof db, "select">,
  bill: Pick<PaymentBill, "id" | "companyId" | "currency" | "total">,
  creditedCents: number,
): Promise<Extract<DiscountOutcome, { kind: "missed" }> | undefined> {
  const owedCents = Math.round(bill.total * 100) - creditedCents;
  const discount = await loadBillDiscount(client, bill, owedCents);
  if (!discount) {
    return undefined;
  }
  const live = and(
    eq(journalEntries.companyId, bill.companyId),
    eq(journalEntries.status, JournalEntryStatus.POSTED),
    isNull(journalEntries.reversalOfId),
    isNull(journalEntries.reversedById),
  );
  const payments = await client
    .select({ date: journalEntries.date, amount: journalEntryLines.amount })
    .from(journalEntries)
    .innerJoin(
      journalEntryLines,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        live,
        eq(journalEntries.sourceType, JournalSourceType.AP_PAYMENT),
        eq(journalEntries.sourceId, bill.id),
        eq(accountNodes.subtype, AccountSubtype.ACCOUNTS_PAYABLE),
        eq(journalEntryLines.type, LineType.DEBIT),
        eq(journalEntryLines.currency, bill.currency),
      ),
    );
  const splits = await client
    .select({
      date: journalEntries.date,
      amount: sql<number>`-${bankStatementLineSplits.amount}`.mapWith(Number),
    })
    .from(bankStatementLineSplits)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, bankStatementLineSplits.createdJournalEntryId),
    )
    .where(and(live, eq(bankStatementLineSplits.billId, bill.id)));
  const [first] = [...payments, ...splits].toSorted(
    (left, right) => left.date.getTime() - right.date.getTime(),
  );
  const outcome = first
    ? applyEarlyDiscount(discount, {
        openCents: owedCents,
        paidCents: Math.round(first.amount * 100),
        paidOn: first.date.toISOString().slice(0, 10),
      })
    : undefined;
  return outcome?.kind === "missed" ? outcome : undefined;
}

type PostedBill = Pick<
  typeof paymentBills.$inferSelect,
  "id" | "companyId" | "journalEntryId" | "currency" | "total" | "metadata"
>;

/**
 * The share of the deducted input VAT in an amount that is never paid: the VAT
 * booked with the bill over its payable, both less what credit notes took back.
 */
export async function inputVatShareUnits(
  tx: Reader,
  bill: PostedBill,
  residualUnits: number,
): Promise<number> {
  const receivable = (await readBillPosting(tx, bill)).reduce(
    (units, line) =>
      line.subtype === AccountSubtype.VAT_RECEIVABLE &&
      line.type === LineType.DEBIT &&
      line.currency === bill.currency
        ? units + decimalToUnits(line.amount)
        : units,
    0,
  );
  if (
    receivable <= 0 ||
    billSnapshot.safeParse(bill.metadata).data?.reverseCharge
  ) {
    return 0;
  }
  const credit = (await loadBillCredits(tx, bill.companyId, [bill.id])).get(
    bill.id,
  );
  const taxUnits = receivable - (credit?.taxUnits ?? 0);
  const grossUnits = decimalToUnits(bill.total) - (credit?.cents ?? 0) * 100;
  return taxUnits > 0 && grossUnits > taxUnits
    ? Math.round((residualUnits * taxUnits) / grossUnits / 100) * 100
    : 0;
}

/**
 * What the payment that closes a bill for less takes back of its VAT. A
 * reverse charge falls with the price on the side that owes it (DE § 17 (1)
 * S. 5 UStG). Deducted input VAT goes back at once, unless the country waits
 * for the supplier's corrected invoice: see vat-correction.ts.
 */
export async function billVatCorrection(
  tx: LedgerTransaction,
  country: string | null | undefined,
  bill: PostedBill,
  residualUnits: number,
): Promise<Pick<DiscountWriteOff, "taxUnits" | "taxParts" | "reverseCharge">> {
  const profile = getCountryProfile(country);
  if (!profile.settlementVatCorrection) {
    return {};
  }
  const charge = billSnapshot.safeParse(bill.metadata).data?.reverseCharge;
  if (charge) {
    const { tax, cost } = reverseChargeLegs(await readBillPosting(tx, bill));
    const units =
      Math.round(
        (decimalToUnits(tax?.amount ?? 0) * residualUnits) /
          decimalToUnits(bill.total) /
          100,
      ) * 100;
    return tax && units > 0
      ? {
          reverseCharge: {
            units,
            currency: tax.currency,
            vatAccountId: tax.accountId,
            costAccountId: cost?.accountId,
          },
        }
      : {};
  }
  return profile.inputVatCorrectionPeriod.kind === "payment"
    ? {
        taxUnits: await inputVatShareUnits(tx, bill, residualUnits),
        taxParts: await postedTaxParts(tx, bill, AccountSubtype.VAT_RECEIVABLE),
      }
    : {};
}

export type DiscountWriteOff = NonNullable<SettlementInput["writeOff"]>;

/**
 * The lines that close a bill with its discount, or the code of the account
 * they need when the company switched it off.
 */
export async function billDiscountWriteOff(
  tx: LedgerTransaction,
  country: string | null | undefined,
  bill: PostedBill & Pick<PaymentBill, "billNumber" | "supplierName">,
  cents: number,
): Promise<{ writeOff: DiscountWriteOff } | { missingAccount: string }> {
  const profile = getCountryProfile(country);
  const [chart = profile.country] = await companyCharts(tx, bill.companyId);
  const code =
    (await companyPosting(tx, bill.companyId))?.discountReceived ??
    profile.discountReceivedAccount;
  const found = await ensureTemplateAccount(tx, bill.companyId, chart, code);
  const accountId =
    found && (await findWriteOffAccount(tx, bill.companyId, found));
  return accountId
    ? {
        writeOff: {
          accountId,
          units: cents * 100,
          description: `${RESIDUAL_TEXT.discount}${bill.billNumber ?? bill.supplierName}`,
          ...(await billVatCorrection(tx, country, bill, cents * 100)),
        },
      }
    : { missingAccount: code };
}

/**
 * The live entry that closed a bill with its discount without moving money
 * itself, because the money came with a split bank line.
 */
export async function findDiscountOnlyEntry(
  tx: LedgerTransaction,
  bill: Pick<PaymentBill, "id" | "companyId">,
): Promise<string | undefined> {
  const [entry] = await tx
    .select({ id: journalEntries.id })
    .from(journalEntries)
    .innerJoin(
      journalEntryLines,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .where(
      and(
        eq(journalEntries.companyId, bill.companyId),
        eq(journalEntries.sourceId, bill.id),
        eq(journalEntries.sourceType, JournalSourceType.AP_PAYMENT),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
        isNull(journalEntries.reversalOfId),
        isNull(journalEntries.reversedById),
      ),
    )
    .groupBy(journalEntries.id)
    .having(
      sql`bool_and(${journalEntryLines.type} = ${LineType.DEBIT} or ${journalEntryLines.description} like ${`${RESIDUAL_TEXT.discount}%`} or ${journalEntryLines.description} like ${`${RESIDUAL_TEXT.vatCorrection}${RESIDUAL_TEXT.discount}%`} or ${journalEntryLines.description} like ${`${REVERSE_CHARGE_TEXT}${RESIDUAL_TEXT.discount}%`})`,
    )
    .limit(1);
  return entry?.id;
}
