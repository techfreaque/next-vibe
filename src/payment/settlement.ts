/**
 * Shared settlement building blocks for invoice receipts and bill payments:
 * partial payments, write-offs of a small residual and over-payments parked
 * on a customer/supplier advance account. Every builder returns balanced
 * journal lines in transaction currency (and functional currency when the
 * document is foreign and both rates are known).
 */

import "server-only";

import { and, asc, eq, inArray, isNull, notInArray, sql } from "drizzle-orm";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import type { AutoPostLine } from "@/chart-of-accounts/shared/auto-post";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import {
  splitTax,
  type TaxPart,
} from "@/chart-of-accounts/shared/tax-accounts";

/**
 * Largest residual a payment may write off, as a share of the document
 * total. No company setting exists for this yet; 5% covers bank charges,
 * rounding and the usual 2-3% early-payment discounts.
 */
export const MAX_WRITE_OFF_SHARE = 0.05;

/**
 * Beginnings of the line texts that close a residual without money. The ledger
 * keeps them for good: readers find the write-offs of a document by them.
 */
export const RESIDUAL_TEXT = {
  writeOff: "Write-off: ",
  discount: "Early-payment discount: ",
  vatCorrection: "VAT correction: ",
} as const;

/** Beginning of the two lines that lower the reverse charge with a rest. */
export const REVERSE_CHARGE_TEXT = "Reverse charge correction: ";

/** A posting line that closes a rest without money: write-off, discount, their VAT. */
export function isResidualLine(description: string | null): boolean {
  return Object.values(RESIDUAL_TEXT).some(
    (text) => description?.startsWith(text) === true,
  );
}

/** Amount units used by the ledger (4 decimals). */
export const UNITS_PER_MAJOR = 10_000;

/** Non-negative ledger units, or null when the amount has more than 4 decimals. */
export function toUnits(amount: number): number | null {
  const units = Math.round(amount * UNITS_PER_MAJOR);
  if (
    !Number.isSafeInteger(units) ||
    units < 0 ||
    units / UNITS_PER_MAJOR !== amount
  ) {
    return null;
  }
  return units;
}

/** Ledger units of a stored decimal value (rounded, never fails). */
export function decimalToUnits(value: number | string | null): number {
  return Math.round(Number(value ?? 0) * UNITS_PER_MAJOR);
}

export function unitsToAmount(units: number): number {
  return units / UNITS_PER_MAJOR;
}

/** True when the residual exceeds MAX_WRITE_OFF_SHARE of the document total. */
export function exceedsWriteOffLimit(
  residualUnits: number,
  totalUnits: number,
): boolean {
  return residualUnits > Math.floor(Math.abs(totalUnits) * MAX_WRITE_OFF_SHARE);
}

const NON_WRITE_OFF_SUBTYPES = [
  AccountSubtype.ACCOUNTS_RECEIVABLE,
  AccountSubtype.ACCOUNTS_PAYABLE,
  AccountSubtype.BANK,
  AccountSubtype.CASH,
  AccountSubtype.CUSTOMER_ADVANCE,
  AccountSubtype.SUPPLIER_ADVANCE,
];

/**
 * A write-off account must be an active postable expense or revenue account
 * of the company that is not a control, cash or advance account (those would
 * hide the residual instead of closing it).
 */
export async function findWriteOffAccount(
  tx: LedgerTransaction,
  companyId: string,
  accountId: string,
): Promise<string | null> {
  const [account] = await tx
    .select({ id: accountNodes.id })
    .from(accountNodes)
    .where(
      and(
        eq(accountNodes.id, accountId),
        eq(accountNodes.companyId, companyId),
        eq(accountNodes.isActive, true),
        eq(accountNodes.isPostable, true),
        notInArray(accountNodes.subtype, NON_WRITE_OFF_SUBTYPES),
        // Only a P&L account closes a residual (never equity, stock or tax).
        inArray(accountNodes.type, [AccountType.EXPENSE, AccountType.REVENUE]),
      ),
    )
    .limit(1)
    .for("share");
  return account?.id ?? null;
}

/** First active postable advance account of the company (lowest code). */
export async function findAdvanceAccount(
  tx: LedgerTransaction,
  companyId: string,
  subtype:
    | typeof AccountSubtype.CUSTOMER_ADVANCE
    | typeof AccountSubtype.SUPPLIER_ADVANCE,
): Promise<string | null> {
  const [account] = await tx
    .select({ id: accountNodes.id })
    .from(accountNodes)
    .where(
      and(
        eq(accountNodes.companyId, companyId),
        eq(accountNodes.subtype, subtype),
        eq(accountNodes.isActive, true),
        eq(accountNodes.isPostable, true),
      ),
    )
    .orderBy(asc(accountNodes.code), asc(accountNodes.id))
    .limit(1)
    .for("share");
  return account?.id ?? null;
}

/**
 * Functional units still booked on a foreign document's control line, for a
 * settlement that closes the document. Each earlier part payment relieved
 * `units x rate` rounded to 4 decimals, so the last one must clear exactly
 * what is left (booked functional minus everything relieved so far) or a
 * few ten-thousandths stay on AR/AP for good; the rounding ends in realized
 * FX instead.
 *
 * Counts the live AR_PAYMENT credits (AR) / AP_PAYMENT debits (AP) on the
 * control account for the document. Returns undefined when those do not
 * explain the whole amount relieved so far (bank splits, supplier credits
 * or credit notes also settled it): their functional share per document is
 * not on a line of its own, so the caller keeps the rate translation.
 */
export async function remainingControlFunctionalUnits(
  tx: LedgerTransaction,
  input: {
    side: "AR" | "AP";
    companyId: string;
    documentId: string;
    controlAccountId: string;
    currency: string;
    /** Document total and its booked functional amount (4-decimal units). */
    bookedUnits: number;
    bookedFunctionalUnits: number;
    /** Amount still open before this settlement (4-decimal units). */
    openUnits: number;
  },
): Promise<number | undefined> {
  const [relieved] = await tx
    .select({
      units: sql<string>`coalesce(sum(${journalEntryLines.amount}), 0)`,
      functionalUnits: sql<string>`coalesce(sum(${journalEntryLines.functionalAmount}), 0)`,
      missing:
        sql<number>`count(*) filter (where ${journalEntryLines.functionalAmount} is null)`.mapWith(
          Number,
        ),
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, journalEntryLines.journalEntryId),
    )
    .where(
      and(
        eq(journalEntries.companyId, input.companyId),
        eq(
          journalEntries.sourceType,
          input.side === "AR"
            ? JournalSourceType.AR_PAYMENT
            : JournalSourceType.AP_PAYMENT,
        ),
        eq(journalEntries.sourceId, input.documentId),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
        isNull(journalEntries.reversedById),
        isNull(journalEntries.reversalOfId),
        eq(journalEntryLines.accountId, input.controlAccountId),
        eq(journalEntryLines.currency, input.currency),
        eq(
          journalEntryLines.type,
          input.side === "AR" ? LineType.CREDIT : LineType.DEBIT,
        ),
      ),
    );
  const relievedUnits = decimalToUnits(relieved?.units ?? 0);
  if (
    !relieved ||
    relieved.missing > 0 ||
    relievedUnits + input.openUnits !== input.bookedUnits
  ) {
    return undefined;
  }
  const remaining =
    input.bookedFunctionalUnits - decimalToUnits(relieved.functionalUnits);
  return remaining > 0 ? remaining : undefined;
}

/** Functional amount of transaction units at a rate (4-decimal rounding). */
function functionalAmount(units: number, rate: number | undefined): number {
  return Math.round(units * (rate ?? 1)) / UNITS_PER_MAJOR;
}

/** The part of a self-assessed VAT that a rest takes back, where the bill booked it. */
export interface ReverseChargeRelief {
  units: number;
  currency: string;
  vatAccountId: string;
  /** The cost the VAT was added to; without one the default expense account. */
  costAccountId?: string;
}

export interface SettlementInput {
  /** AR: money in from a customer. AP: money out to a supplier. */
  side: "AR" | "AP";
  currency: string;
  functionalCurrency: string;
  controlAccountId: string;
  bankOrCashSubtype: typeof AccountSubtype.BANK | typeof AccountSubtype.CASH;
  bankOrCashFallbackSubtype?: typeof AccountSubtype.CASH;
  bankOrCashAccountId?: string;
  /** Money moved through bank/cash. */
  cashUnits: number;
  /** Amount relieved on the receivable/payable. */
  controlUnits: number;
  /**
   * Residual closed without money (AR: debit, AP: credit). `taxUnits` of it
   * correct the document's VAT (AR: debit VAT payable) instead of hitting
   * the write-off account: a discount or shortfall lowers the taxable amount.
   */
  writeOff?: {
    accountId: string;
    units: number;
    description: string;
    taxUnits?: number;
    /** The document's own tax accounts; without them the tax goes by type. */
    taxParts?: readonly TaxPart[];
    reverseCharge?: ReverseChargeRelief;
  };
  /** Excess parked on the advance account (AR: credit, AP: debit). */
  advance?: { accountId: string; units: number; description: string };
  /** Rate the document was booked at (1 doc currency = rate functional). */
  historicalRate?: number;
  /**
   * Exact functional amount to relieve on the control line when this
   * settlement closes the document (see remainingControlFunctionalUnits).
   * Without it the control line is translated at historicalRate.
   */
  controlFunctionalUnits?: number;
  /** Rate on the payment date. */
  settlementRate?: number;
  /**
   * Money moved in a currency other than the document's. `cashUnits` stays
   * the document-currency equivalent (it drives the identity); the bank/cash
   * line is written in this currency and amount, translated at
   * `functionalRate` (1 payment currency = functionalRate functional).
   * Needs historicalRate and settlementRate (1 for a functional-currency
   * document) so every line carries its functional amount.
   */
  cashPayment?: {
    currency: string;
    units: number;
    functionalRate: number;
    description?: string;
  };
}

/**
 * The lines that close a residual without money: its net on the chosen
 * account, its VAT share back on the VAT account.
 */
export function buildResidualLines(
  side: SettlementInput["side"],
  currency: string,
  writeOff: NonNullable<SettlementInput["writeOff"]>,
  withRate: (units: number) => Partial<AutoPostLine> = () => ({}),
): AutoPostLine[] {
  const isAr = side === "AR";
  const type = isAr ? LineType.DEBIT : LineType.CREDIT;
  const taxUnits = Math.min(
    Math.max(writeOff.taxUnits ?? 0, 0),
    writeOff.units,
  );
  const netUnits = writeOff.units - taxUnits;
  const lines: AutoPostLine[] = [];
  if (netUnits > 0) {
    lines.push({
      subtype: AccountSubtype.OTHER,
      accountNodeId: writeOff.accountId,
      type,
      amount: unitsToAmount(netUnits),
      currency,
      description: writeOff.description,
      ...withRate(netUnits),
    });
  }
  // Whole cents stay whole cents when the tax is split over accounts.
  const step = taxUnits % 100 === 0 ? 100 : 1;
  for (const { accountNodeId, part } of splitTax(
    writeOff.taxParts ?? [],
    taxUnits / step,
  )) {
    lines.push({
      subtype: isAr
        ? AccountSubtype.VAT_PAYABLE
        : AccountSubtype.VAT_RECEIVABLE,
      accountNodeId,
      type,
      amount: unitsToAmount(part * step),
      currency,
      description: `${RESIDUAL_TEXT.vatCorrection}${writeOff.description}`,
      ...withRate(part * step),
    });
  }
  return lines;
}

/**
 * The lines that lower what the buyer owes as reverse charge: they balance
 * between themselves and never touch the payable.
 */
export function buildReverseChargeLines(
  writeOff: NonNullable<SettlementInput["writeOff"]>,
): AutoPostLine[] {
  const relief = writeOff.reverseCharge;
  if (!relief) {
    return [];
  }
  const shared = {
    amount: unitsToAmount(relief.units),
    currency: relief.currency,
    description: `${REVERSE_CHARGE_TEXT}${writeOff.description}`,
  };
  return [
    {
      ...shared,
      subtype: AccountSubtype.VAT_PAYABLE,
      accountNodeId: relief.vatAccountId,
      type: LineType.DEBIT,
    },
    {
      ...shared,
      subtype: AccountSubtype.OPEX,
      accountNodeId: relief.costAccountId,
      type: LineType.CREDIT,
    },
  ];
}

/**
 * Balanced lines for a settlement with optional write-off and advance.
 * Identity: cash + writeOff = control + advance.
 * Foreign documents with both rates: control and write-off move at the
 * historical rate, cash and advance at the settlement rate; the difference
 * is booked as realized FX gain (credit financial income) or loss (debit
 * financial expense).
 */
export function buildSettlementLines(
  input: SettlementInput,
): AutoPostLine[] | null {
  const woUnits = input.writeOff?.units ?? 0;
  const advUnits = input.advance?.units ?? 0;
  if (
    input.cashUnits < 0 ||
    input.controlUnits <= 0 ||
    woUnits < 0 ||
    advUnits < 0 ||
    input.cashUnits + woUnits !== input.controlUnits + advUnits
  ) {
    return null;
  }

  const isAr = input.side === "AR";
  const debitOnAr = isAr ? LineType.DEBIT : LineType.CREDIT;
  const creditOnAr = isAr ? LineType.CREDIT : LineType.DEBIT;
  const cashPayment = input.cashPayment;
  if (
    cashPayment &&
    (cashPayment.units < 0 ||
      !(cashPayment.functionalRate > 0) ||
      cashPayment.units > 0 !== input.cashUnits > 0 ||
      input.historicalRate === undefined ||
      input.settlementRate === undefined)
  ) {
    return null;
  }
  const foreign =
    (cashPayment !== undefined ||
      input.currency.toUpperCase() !==
        input.functionalCurrency.toUpperCase()) &&
    input.historicalRate !== undefined &&
    input.settlementRate !== undefined;

  const withRate = (
    units: number,
    rate: number | undefined,
  ): Pick<
    AutoPostLine,
    "functionalAmount" | "functionalCurrency" | "exchangeRate"
  > =>
    foreign
      ? {
          functionalAmount: functionalAmount(units, rate),
          functionalCurrency: input.functionalCurrency,
          exchangeRate: rate,
        }
      : {};

  const lines: AutoPostLine[] = [];
  const control: AutoPostLine = {
    subtype: isAr
      ? AccountSubtype.ACCOUNTS_RECEIVABLE
      : AccountSubtype.ACCOUNTS_PAYABLE,
    accountNodeId: input.controlAccountId,
    type: creditOnAr,
    amount: unitsToAmount(input.controlUnits),
    currency: input.currency,
    ...withRate(input.controlUnits, input.historicalRate),
    ...(foreign && input.controlFunctionalUnits !== undefined
      ? { functionalAmount: unitsToAmount(input.controlFunctionalUnits) }
      : {}),
  };
  const cash: AutoPostLine | undefined =
    input.cashUnits > 0
      ? {
          subtype: input.bankOrCashSubtype,
          fallbackSubtype: input.bankOrCashFallbackSubtype,
          accountNodeId: input.bankOrCashAccountId,
          type: debitOnAr,
          ...(cashPayment
            ? {
                amount: unitsToAmount(cashPayment.units),
                currency: cashPayment.currency.toUpperCase(),
                description: cashPayment.description,
                ...withRate(cashPayment.units, cashPayment.functionalRate),
              }
            : {
                amount: unitsToAmount(input.cashUnits),
                currency: input.currency,
                ...withRate(input.cashUnits, input.settlementRate),
              }),
        }
      : undefined;
  // Keep the established order: AR = bank first, AP = payable first.
  if (isAr) {
    if (cash) {
      lines.push(cash);
    }
    lines.push(control);
  } else {
    lines.push(control);
    if (cash) {
      lines.push(cash);
    }
  }
  if (input.writeOff) {
    lines.push(
      ...buildResidualLines(
        input.side,
        input.currency,
        input.writeOff,
        (units) => withRate(units, input.historicalRate),
      ),
    );
  }
  if (input.advance && advUnits > 0) {
    lines.push({
      subtype: isAr
        ? AccountSubtype.CUSTOMER_ADVANCE
        : AccountSubtype.SUPPLIER_ADVANCE,
      accountNodeId: input.advance.accountId,
      type: creditOnAr,
      amount: unitsToAmount(advUnits),
      currency: input.currency,
      description: input.advance.description,
      ...withRate(advUnits, input.settlementRate),
    });
  }

  if (foreign) {
    const toFunctionalUnits = (line: AutoPostLine): number =>
      Math.round((line.functionalAmount ?? 0) * UNITS_PER_MAJOR);
    const debit = lines
      .filter((line) => line.type === LineType.DEBIT)
      .reduce((sum, line) => sum + toFunctionalUnits(line), 0);
    const credit = lines
      .filter((line) => line.type === LineType.CREDIT)
      .reduce((sum, line) => sum + toFunctionalUnits(line), 0);
    const imbalance = debit - credit;
    const fxCurrency =
      cashPayment &&
      input.currency.toUpperCase() === input.functionalCurrency.toUpperCase()
        ? cashPayment.currency.toUpperCase()
        : input.currency.toUpperCase();
    const pair = `${fxCurrency}/${input.functionalCurrency.toUpperCase()}`;
    if (imbalance !== 0) {
      const amount = unitsToAmount(Math.abs(imbalance));
      lines.push({
        subtype:
          imbalance > 0
            ? AccountSubtype.FINANCIAL_INCOME
            : AccountSubtype.FINANCIAL_EXPENSE,
        type: imbalance > 0 ? LineType.CREDIT : LineType.DEBIT,
        amount,
        currency: input.functionalCurrency,
        functionalAmount: amount,
        functionalCurrency: input.functionalCurrency,
        exchangeRate: 1,
        description:
          imbalance > 0
            ? `Realized FX gain (${pair})`
            : `Realized FX loss (${pair})`,
      });
    }
  }

  if (input.writeOff) {
    lines.push(...buildReverseChargeLines(input.writeOff));
  }

  return lines;
}
