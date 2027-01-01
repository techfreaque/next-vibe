/**
 * Perpetual inventory valuation (anglo-saxon, Odoo style).
 *
 * Every stock movement that changes the value on hand books a balanced journal
 * entry between the Inventory account and a counter account:
 * - stock in:  Dr Inventory / Cr counter (GRNI for purchase receipts, a P&L
 *   account for manual receipts and positive adjustments)
 * - stock out: Dr counter / Cr Inventory (COGS or a chosen expense account)
 *
 * Amounts are in the company's functional currency, rounded to cents per line.
 * Companies without an Inventory or counter account, or without any accounting
 * period at all, move stock without a booking and get a skip reason back.
 * A closed or locked period, or a date no period covers in a company that
 * keeps periods, refuses the whole operation (CONFLICT): the move would
 * otherwise change stock value without ever reaching the ledger.
 */

import "server-only";

import { and, eq, gte, inArray, lt } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { accountingPeriods, accountNodes } from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  type JournalSourceTypeDB,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  convertToFunctional,
  lookupExchangeRate,
} from "@/chart-of-accounts/exchange-rates/ecb";
import {
  automaticPostingAccountOrder,
  type AutoPostLine,
  postJournalEntry,
} from "@/chart-of-accounts/shared/auto-post";
import {
  accountingDay,
  nextAccountingDay,
} from "@/chart-of-accounts/shared/journal-validation";
import {
  findOpenPeriod,
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";

import { stockMovements } from "../db";
import { scopedTranslation } from "../i18n";
import {
  type StockValuation,
  ValuationSkipReason,
  type ValuationSkipReasonValue,
} from "./valuation-enum";

type SubtypeValue = (typeof AccountSubtype)[keyof typeof AccountSubtype];

/** Money in cents precision, computed from 4-decimal storage units. */
export function roundMoney(amount: number): number {
  return Math.round(Math.round(amount * 10_000) / 100) / 100;
}

/** Value of a quantity at a unit cost, rounded to cents. */
export function movementValue(quantity: number, unitCost: number): number {
  return roundMoney(Math.abs(quantity) * unitCost);
}

/** Round a unit cost to the 4-decimal storage scale. */
export function roundUnitCost(unitCost: number): number {
  return Math.round(unitCost * 10_000) / 10_000;
}

export function skippedValuation(
  reason: typeof ValuationSkipReasonValue,
): StockValuation {
  return { posted: false, journalEntryId: null, reason };
}

/**
 * Convert a unit cost from a document currency into the company's functional
 * currency at the rate of `date`. Returns null when no rate is known.
 */
export async function toFunctionalUnitCost(
  tx: LedgerTransaction,
  opts: {
    companyId: string;
    unitCost: number;
    currency: string;
    functionalCurrency: string;
    date: Date;
  },
): Promise<number | null> {
  const from = opts.currency.trim().toUpperCase();
  const to = opts.functionalCurrency.trim().toUpperCase();
  if (from === to) {
    return roundUnitCost(opts.unitCost);
  }
  const rate = await lookupExchangeRate(
    tx,
    from,
    to,
    opts.date,
    opts.companyId,
  );
  if (!rate || !Number.isFinite(rate.rate) || rate.rate <= 0) {
    return null;
  }
  return roundUnitCost(convertToFunctional(opts.unitCost, rate.rate));
}

/** Company functional currency; also takes the ledger lock (call it first). */
export async function lockValuationCompany(
  tx: LedgerTransaction,
  companyId: string,
): Promise<string | null> {
  const company = await lockLedgerCompany(tx, companyId);
  if (!company) {
    return null;
  }
  return (company.currency ?? "EUR").toUpperCase();
}

/** The account automatic postings take for a subtype, e.g. never the one for discounts. */
export async function findPostableAccountBySubtype(
  tx: LedgerTransaction,
  companyId: string,
  subtype: SubtypeValue,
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
    .orderBy(...automaticPostingAccountOrder())
    .limit(1);
  return account?.id ?? null;
}

/** True when the account belongs to the company and can take postings. */
export async function isPostableCompanyAccount(
  tx: LedgerTransaction,
  companyId: string,
  accountId: string,
): Promise<boolean> {
  const [account] = await tx
    .select({ id: accountNodes.id })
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
  return Boolean(account);
}

/**
 * "open" when an open period covers the date, "closed" when only a closed or
 * locked period does, "missing" when the company keeps periods but none
 * covers the date, "none" when the company has no period at all.
 */
export async function valuationPeriodState(
  tx: LedgerTransaction,
  companyId: string,
  date: Date,
): Promise<"open" | "closed" | "missing" | "none"> {
  if (await findOpenPeriod(tx, companyId, date)) {
    return "open";
  }
  const [period] = await tx
    .select({ id: accountingPeriods.id })
    .from(accountingPeriods)
    .where(
      and(
        eq(accountingPeriods.companyId, companyId),
        lt(accountingPeriods.startDate, nextAccountingDay(date)),
        gte(accountingPeriods.endDate, accountingDay(date)),
      ),
    )
    .limit(1);
  if (period) {
    return "closed";
  }
  const [anyPeriod] = await tx
    .select({ id: accountingPeriods.id })
    .from(accountingPeriods)
    .where(eq(accountingPeriods.companyId, companyId))
    .limit(1);
  return anyPeriod ? "missing" : "none";
}

export interface StockValuationLine {
  /** Functional-currency value, positive. Rounded to cents here. */
  amount: number;
  description?: string;
}

export interface StockValuationParams {
  companyId: string;
  date: Date;
  description: string;
  sourceType: (typeof JournalSourceTypeDB)[number];
  sourceId: string;
  userId: string;
  logger: EndpointLogger;
  locale: CountryLanguage;
  /** IN: Dr Inventory / Cr counter. OUT: Dr counter / Cr Inventory. */
  direction: "IN" | "OUT";
  lines: StockValuationLine[];
  /** Explicit counter account chosen by the user; must be postable. */
  counterAccountId?: string;
  /** Counter account subtype used when no explicit account is given. */
  counterSubtype: SubtypeValue;
  /** Stock movements to link to the posted entry. */
  movementIds: string[];
  /**
   * Stock in over negative stock: cost difference of the units issued short
   * (see applyStockMovement). Positive: Dr COGS / Cr Inventory.
   */
  shortfallCostDifference?: number;
}

/**
 * Book the value of one or more stock movements. Run inside the transaction
 * that moved the stock; a failure means the caller must roll back.
 */
export async function postStockValuation(
  tx: LedgerTransaction,
  params: StockValuationParams,
): Promise<ResponseType<StockValuation>> {
  const { t } = scopedTranslation.scopedT(params.locale);
  const functionalCurrency = await lockValuationCompany(tx, params.companyId);
  if (!functionalCurrency) {
    return fail({
      message: t("valuation.errors.postingFailed"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }

  if (
    params.counterAccountId &&
    !(await isPostableCompanyAccount(
      tx,
      params.companyId,
      params.counterAccountId,
    ))
  ) {
    return fail({
      message: t("valuation.errors.invalidAccount"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }

  const lines = params.lines
    .map((line) => ({ ...line, amount: roundMoney(line.amount) }))
    .filter((line) => line.amount > 0);
  if (lines.length === 0) {
    return success(skippedValuation(ValuationSkipReason.NO_VALUE));
  }

  const inventoryAccountId = await findPostableAccountBySubtype(
    tx,
    params.companyId,
    AccountSubtype.INVENTORY,
  );
  const counterAccountId =
    params.counterAccountId ??
    (await findPostableAccountBySubtype(
      tx,
      params.companyId,
      params.counterSubtype,
    ));
  if (!inventoryAccountId || !counterAccountId) {
    params.logger.info("Stock moved without a valuation booking", {
      companyId: params.companyId,
      sourceId: params.sourceId,
      reason: ValuationSkipReason.MISSING_ACCOUNTS,
    });
    return success(skippedValuation(ValuationSkipReason.MISSING_ACCOUNTS));
  }

  const periodState = await valuationPeriodState(
    tx,
    params.companyId,
    params.date,
  );
  if (periodState === "closed") {
    return fail({
      message: t("valuation.errors.periodClosed"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  if (periodState === "missing") {
    return fail({
      message: t("valuation.errors.noPeriod"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  if (periodState === "none") {
    return success(skippedValuation(ValuationSkipReason.NO_OPEN_PERIOD));
  }

  const totalCents = lines.reduce(
    (sum, line) => sum + Math.round(line.amount * 100),
    0,
  );
  const total = totalCents / 100;
  const inventoryType =
    params.direction === "IN" ? LineType.DEBIT : LineType.CREDIT;
  const counterType =
    params.direction === "IN" ? LineType.CREDIT : LineType.DEBIT;
  const inventoryLines: AutoPostLine[] = lines.map((line) => ({
    subtype: AccountSubtype.INVENTORY,
    accountNodeId: inventoryAccountId,
    type: inventoryType,
    amount: line.amount,
    currency: functionalCurrency,
    description: line.description ?? params.description,
  }));
  const counterLine: AutoPostLine = {
    subtype: params.counterSubtype,
    accountNodeId: counterAccountId,
    type: counterType,
    amount: total,
    currency: functionalCurrency,
    description: params.description,
  };
  const catchUpLines = buildShortfallCatchUpLines({
    amount: params.shortfallCostDifference ?? 0,
    cogsAccountId:
      (await findPostableAccountBySubtype(
        tx,
        params.companyId,
        AccountSubtype.COGS,
      )) ?? counterAccountId,
    inventoryAccountId,
    currency: functionalCurrency,
    description: t("valuation.shortfallCatchUp"),
  });
  const journalEntryId = await postJournalEntry(
    {
      companyId: params.companyId,
      date: params.date,
      description: params.description,
      sourceType: params.sourceType,
      sourceId: params.sourceId,
      postedByUserId: params.userId,
      logger: params.logger,
      lines: [
        ...(params.direction === "IN"
          ? [...inventoryLines, counterLine]
          : [counterLine, ...inventoryLines]),
        ...catchUpLines,
      ],
    },
    tx,
  );
  if (!journalEntryId) {
    return fail({
      message: t("valuation.errors.postingFailed"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  if (params.movementIds.length > 0) {
    await tx
      .update(stockMovements)
      .set({ journalEntryId })
      .where(inArray(stockMovements.id, params.movementIds));
  }
  return success({ posted: true, journalEntryId, reason: null });
}

/**
 * Dr COGS / Cr Inventory (positive amount) or the other way round (negative)
 * for the units issued short before stock arrived. Empty when it rounds to 0.
 */
export function buildShortfallCatchUpLines(opts: {
  amount: number;
  cogsAccountId: string;
  inventoryAccountId: string;
  currency: string;
  description: string;
}): AutoPostLine[] {
  const catchUp = roundMoney(opts.amount);
  if (catchUp === 0) {
    return [];
  }
  return [
    {
      subtype: AccountSubtype.COGS,
      accountNodeId: opts.cogsAccountId,
      type: catchUp > 0 ? LineType.DEBIT : LineType.CREDIT,
      amount: Math.abs(catchUp),
      currency: opts.currency,
      description: opts.description,
    },
    {
      subtype: AccountSubtype.INVENTORY,
      accountNodeId: opts.inventoryAccountId,
      type: catchUp > 0 ? LineType.CREDIT : LineType.DEBIT,
      amount: Math.abs(catchUp),
      currency: opts.currency,
      description: opts.description,
    },
  ];
}

export interface ShortfallCatchUpParams {
  companyId: string;
  date: Date;
  sourceType: (typeof JournalSourceTypeDB)[number];
  sourceId: string;
  userId: string;
  logger: EndpointLogger;
  locale: CountryLanguage;
  /** Sum of applyStockMovement's shortfallCostDifference, functional. */
  amount: number;
  /** Inventory account the caller books to; default: first INVENTORY account. */
  inventoryAccountId?: string;
}

/**
 * Book the negative-stock cost catch-up on its own for stock-in moves that
 * have no valuation entry of their own (transfer receive, stocktake surplus
 * in the session currency, POS refund without a posted sale). Same period
 * rules as postStockValuation: closed or missing period refuses, a company
 * without periods or accounts moves stock unbooked.
 */
export async function postShortfallCatchUp(
  tx: LedgerTransaction,
  params: ShortfallCatchUpParams,
): Promise<ResponseType<StockValuation>> {
  const { t } = scopedTranslation.scopedT(params.locale);
  if (roundMoney(params.amount) === 0) {
    return success(skippedValuation(ValuationSkipReason.NO_VALUE));
  }
  const functionalCurrency = await lockValuationCompany(tx, params.companyId);
  if (!functionalCurrency) {
    return fail({
      message: t("valuation.errors.postingFailed"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  const inventoryAccountId =
    params.inventoryAccountId ??
    (await findPostableAccountBySubtype(
      tx,
      params.companyId,
      AccountSubtype.INVENTORY,
    ));
  const cogsAccountId = await findPostableAccountBySubtype(
    tx,
    params.companyId,
    AccountSubtype.COGS,
  );
  if (!inventoryAccountId || !cogsAccountId) {
    params.logger.info("Stock cost catch-up not booked", {
      companyId: params.companyId,
      sourceId: params.sourceId,
      reason: ValuationSkipReason.MISSING_ACCOUNTS,
    });
    return success(skippedValuation(ValuationSkipReason.MISSING_ACCOUNTS));
  }
  const periodState = await valuationPeriodState(
    tx,
    params.companyId,
    params.date,
  );
  if (periodState === "closed") {
    return fail({
      message: t("valuation.errors.periodClosed"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  if (periodState === "missing") {
    return fail({
      message: t("valuation.errors.noPeriod"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  if (periodState === "none") {
    return success(skippedValuation(ValuationSkipReason.NO_OPEN_PERIOD));
  }
  const description = t("valuation.shortfallCatchUp");
  const journalEntryId = await postJournalEntry(
    {
      companyId: params.companyId,
      date: params.date,
      description,
      sourceType: params.sourceType,
      sourceId: params.sourceId,
      postedByUserId: params.userId,
      logger: params.logger,
      lines: buildShortfallCatchUpLines({
        amount: params.amount,
        cogsAccountId,
        inventoryAccountId,
        currency: functionalCurrency,
        description,
      }),
    },
    tx,
  );
  if (!journalEntryId) {
    return fail({
      message: t("valuation.errors.postingFailed"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  return success({ posted: true, journalEntryId, reason: null });
}
