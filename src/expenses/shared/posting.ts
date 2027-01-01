/**
 * Journal entries of an expense report.
 *
 * Post (EXPENSE_REPORT, source = report id), one balanced entry:
 *   Dr each line's expense account   net (gross when input VAT is not deductible)
 *   Dr input VAT                     sum of line VAT
 *   Cr employee payable              gross of EMPLOYEE lines
 *   Cr company card / bank / cash    gross of COMPANY lines
 * Each expense line gets its own debit line so its dimension can be carried
 * onto that journal line (100 %).
 *
 * Reimburse (EXPENSE_REIMBURSEMENT, source = report id):
 *   Dr employee payable / Cr bank    reimbursable total
 */

import "server-only";

import { and, asc, eq, inArray } from "drizzle-orm";

import { accountNodes, journalEntryLines } from "@/chart-of-accounts/db";
import { journalLineDimensions } from "@/chart-of-accounts/dimensions/db";
import { AccountSubtype, LineType } from "@/chart-of-accounts/enum";
import type { AutoPostLine } from "@/chart-of-accounts/shared/auto-post";
import {
  splitTax,
  type TaxPart,
} from "@/chart-of-accounts/shared/tax-accounts";

import type { ExpenseLine } from "../db";
import { ExpensePaidBy } from "../enum";
import { type ExpensesTransaction, fromCents, toCents } from "./report";

/** Subtypes a company-paid line may be credited to: card, bank, cash. */
export const COMPANY_PAID_SUBTYPES = [
  AccountSubtype.BANK,
  AccountSubtype.CASH,
  AccountSubtype.SHORT_TERM_DEBT,
] as const;

/** Subtypes a reimbursement may be paid from. */
export const REIMBURSE_SUBTYPES = [
  AccountSubtype.BANK,
  AccountSubtype.CASH,
] as const;

export interface ExpensePostingInput {
  currency: string;
  lines: readonly ExpenseLine[];
  employeeName: string;
  employeePayableAccountId: string | null;
  companyPaidAccountId: string | null;
  inputVatDeductible: boolean;
  /** Input tax account of a rate, for charts with one per rate. */
  taxAccount?: (rate: number) => string | undefined;
}

export interface ExpensePosting {
  lines: AutoPostLine[];
  /** journal line index (sortOrder) -> expense line, for dimensions. */
  dimensionTargets: { sortOrder: number; dimensionId: string; cents: number }[];
}

export function buildExpensePosting(
  input: ExpensePostingInput,
): ExpensePosting | null {
  const currency = input.currency.toUpperCase();
  const lines: AutoPostLine[] = [];
  const dimensionTargets: ExpensePosting["dimensionTargets"] = [];
  const taxParts: TaxPart[] = [];
  let taxCents = 0;
  let employeeCents = 0;
  let companyCents = 0;

  for (const line of input.lines) {
    const gross = toCents(line.amount);
    const tax = input.inputVatDeductible ? toCents(line.taxAmount) : 0;
    const net = gross - tax;
    if (gross <= 0 || net < 0) {
      return null;
    }
    taxCents += tax;
    taxParts.push({
      accountNodeId: input.taxAccount?.(Number(line.taxRate ?? 0)),
      weight: tax,
    });
    if (line.paidBy === ExpensePaidBy.EMPLOYEE) {
      employeeCents += gross;
    } else {
      companyCents += gross;
    }
    if (net > 0) {
      if (line.dimensionId) {
        dimensionTargets.push({
          sortOrder: lines.length,
          dimensionId: line.dimensionId,
          cents: net,
        });
      }
      lines.push({
        subtype: AccountSubtype.OPEX,
        accountNodeId: line.accountId ?? undefined,
        type: LineType.DEBIT,
        amount: fromCents(net),
        currency,
        description: line.merchant
          ? `${line.description} (${line.merchant})`
          : line.description,
      });
    }
  }
  for (const { accountNodeId, part } of splitTax(taxParts, taxCents)) {
    lines.push({
      subtype: AccountSubtype.VAT_RECEIVABLE,
      accountNodeId,
      type: LineType.DEBIT,
      amount: fromCents(part),
      currency,
      description: "Input VAT",
    });
  }
  if (employeeCents > 0) {
    if (!input.employeePayableAccountId) {
      return null;
    }
    lines.push({
      subtype: AccountSubtype.EMPLOYEE_PAYABLE,
      accountNodeId: input.employeePayableAccountId,
      type: LineType.CREDIT,
      amount: fromCents(employeeCents),
      currency,
      description: input.employeeName,
    });
  }
  if (companyCents > 0) {
    if (!input.companyPaidAccountId) {
      return null;
    }
    lines.push({
      subtype: AccountSubtype.BANK,
      accountNodeId: input.companyPaidAccountId,
      type: LineType.CREDIT,
      amount: fromCents(companyCents),
      currency,
      description: input.employeeName,
    });
  }
  return { lines, dimensionTargets };
}

/** First active, postable account of a subtype (lowest code). */
export async function findSubtypeAccount(
  tx: ExpensesTransaction,
  companyId: string,
  subtype: (typeof AccountSubtype)[keyof typeof AccountSubtype],
): Promise<string | null> {
  const [row] = await tx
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
    .limit(1);
  return row?.id ?? null;
}

/** True when the account is an active, postable account of the company with one of the subtypes. */
export async function isCompanyAccount(
  tx: ExpensesTransaction,
  companyId: string,
  accountId: string,
  subtypes?: readonly (typeof AccountSubtype)[keyof typeof AccountSubtype][],
): Promise<boolean> {
  const [row] = await tx
    .select({ id: accountNodes.id })
    .from(accountNodes)
    .where(
      and(
        eq(accountNodes.id, accountId),
        eq(accountNodes.companyId, companyId),
        eq(accountNodes.isActive, true),
        eq(accountNodes.isPostable, true),
        subtypes ? inArray(accountNodes.subtype, [...subtypes]) : undefined,
      ),
    )
    .limit(1);
  return Boolean(row);
}

/** Carry each line's dimension onto its debit journal line (100 %). */
export async function writeLineDimensions(
  tx: ExpensesTransaction,
  companyId: string,
  journalEntryId: string,
  targets: ExpensePosting["dimensionTargets"],
  userId: string,
): Promise<void> {
  if (targets.length === 0) {
    return;
  }
  const journalLines = await tx
    .select({
      id: journalEntryLines.id,
      sortOrder: journalEntryLines.sortOrder,
    })
    .from(journalEntryLines)
    .where(eq(journalEntryLines.journalEntryId, journalEntryId));
  const bySort = new Map(
    journalLines.map((line) => [line.sortOrder, line.id] as const),
  );
  const rows = targets.flatMap((target) => {
    const lineId = bySort.get(target.sortOrder);
    return lineId
      ? [
          {
            companyId,
            journalEntryLineId: lineId,
            dimensionId: target.dimensionId,
            amount: fromCents(target.cents),
            percentage: 100,
            assignedBy: "MANUAL" as const,
            assignedByUserId: userId,
          },
        ]
      : [];
  });
  if (rows.length > 0) {
    await tx.insert(journalLineDimensions).values(rows);
  }
}
