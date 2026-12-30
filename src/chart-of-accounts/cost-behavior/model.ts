/**
 * Cost behaviour and break-even model (pure).
 *
 * Every P&L account gets a role: revenue, variable cost, fixed cost or left
 * out (income tax, financial items). A stored choice on the account wins,
 * otherwise the subtype suggests one. From the period movements it computes
 * contribution margin, break-even revenue and margin of safety, with zero and
 * negative denominators reported as a status instead of a number, plus the
 * per-unit view when the units sold are given.
 */

import { roundToTwoDecimals } from "@/finance/money";

import { AccountSubtype, AccountType } from "../enum";
import {
  BreakEvenRole,
  BreakEvenStatus,
  CostBehavior,
  type CostBehaviorDB,
  CostClass,
  type CostClassDB,
} from "./enum";

type CostBehaviorValue = (typeof CostBehaviorDB)[number];
type CostClassValue = (typeof CostClassDB)[number];
type BreakEvenRoleValue = (typeof BreakEvenRole)[keyof typeof BreakEvenRole];
type BreakEvenStatusValue =
  (typeof BreakEvenStatus)[keyof typeof BreakEvenStatus];

export interface CostAccountMovement {
  accountId: string;
  code: string;
  name: string;
  type: string;
  subtype: string;
  costBehavior: CostBehaviorValue | null;
  costClass: CostClassValue | null;
  /** Net movement in 1/10,000 report-currency units, debit positive. */
  debitUnits: bigint;
}

export interface CostAccountLine {
  accountId: string;
  code: string;
  name: string;
  role: BreakEvenRoleValue;
  roleSuggested: boolean;
  costClass: CostClassValue | null;
  costClassSuggested: boolean;
  amount: number;
}

export interface BreakEvenResult {
  revenue: number;
  variableCosts: number;
  contributionMargin: number;
  contributionMarginPercent: number | null;
  fixedCosts: number;
  operatingResult: number;
  breakEvenRevenue: number | null;
  marginOfSafety: number | null;
  marginOfSafetyPercent: number | null;
  status: BreakEvenStatusValue;
  directCosts: number;
  indirectCosts: number;
  excludedNet: number;
  unclassifiedAccounts: number;
  perUnit: {
    unitsSold: number;
    revenuePerUnit: number;
    variableCostPerUnit: number;
    contributionPerUnit: number;
    breakEvenUnits: number | null;
  } | null;
  accounts: CostAccountLine[];
}

/** Suggested behaviour when the account has no stored choice. */
export function suggestedBehavior(
  type: string,
  subtype: string,
): BreakEvenRoleValue {
  if (type === AccountType.REVENUE) {
    return subtype === AccountSubtype.FINANCIAL_INCOME
      ? BreakEvenRole.EXCLUDED
      : BreakEvenRole.REVENUE;
  }
  if (subtype === AccountSubtype.COGS) {
    return BreakEvenRole.VARIABLE;
  }
  if (subtype === AccountSubtype.TAX_EXPENSE) {
    return BreakEvenRole.EXCLUDED;
  }
  return BreakEvenRole.FIXED;
}

/** Suggested cost class: cost of goods sold is direct, the rest overhead. */
export function suggestedCostClass(
  type: string,
  subtype: string,
): CostClassValue | null {
  if (type !== AccountType.EXPENSE) {
    return null;
  }
  return subtype === AccountSubtype.COGS
    ? CostClass.DIRECT
    : CostClass.INDIRECT;
}

/** Role of an account: the stored choice, else the suggestion. */
export function accountRole(account: {
  type: string;
  subtype: string;
  costBehavior: CostBehaviorValue | null;
}): { role: BreakEvenRoleValue; suggested: boolean } {
  if (account.costBehavior === CostBehavior.EXCLUDED) {
    return { role: BreakEvenRole.EXCLUDED, suggested: false };
  }
  if (account.type === AccountType.REVENUE) {
    // Revenue is counted unless left out; variable/fixed do not apply.
    return account.costBehavior === null
      ? {
          role: suggestedBehavior(account.type, account.subtype),
          suggested: true,
        }
      : { role: BreakEvenRole.REVENUE, suggested: false };
  }
  if (account.costBehavior === CostBehavior.VARIABLE) {
    return { role: BreakEvenRole.VARIABLE, suggested: false };
  }
  if (account.costBehavior === CostBehavior.FIXED) {
    return { role: BreakEvenRole.FIXED, suggested: false };
  }
  return {
    role: suggestedBehavior(account.type, account.subtype),
    suggested: true,
  };
}

const UNIT = 10_000;

function money(units: bigint): number {
  return Math.round(Number(units) / 100) / 100;
}

export function computeBreakEven(
  movements: readonly CostAccountMovement[],
  unitsSold: number | null,
): BreakEvenResult {
  let revenue = BigInt(0);
  let variable = BigInt(0);
  let fixed = BigInt(0);
  let direct = BigInt(0);
  let indirect = BigInt(0);
  let excluded = BigInt(0);
  let unclassified = 0;
  const accounts: CostAccountLine[] = [];

  for (const movement of movements) {
    const { role, suggested } = accountRole(movement);
    const isRevenue = movement.type === AccountType.REVENUE;
    // Revenue and costs both shown as positive amounts in their section.
    const units = isRevenue ? -movement.debitUnits : movement.debitUnits;
    const costClass = isRevenue
      ? null
      : (movement.costClass ??
        suggestedCostClass(movement.type, movement.subtype));
    const costClassSuggested = !isRevenue && movement.costClass === null;
    if (suggested || costClassSuggested) {
      unclassified += 1;
    }
    if (role === BreakEvenRole.REVENUE) {
      revenue += units;
    } else if (role === BreakEvenRole.VARIABLE) {
      variable += units;
    } else if (role === BreakEvenRole.FIXED) {
      fixed += units;
    } else {
      // Left out: income counts as a gain, costs as a charge.
      excluded += isRevenue ? units : -units;
    }
    if (role === BreakEvenRole.VARIABLE || role === BreakEvenRole.FIXED) {
      if (costClass === CostClass.DIRECT) {
        direct += units;
      } else {
        indirect += units;
      }
    }
    accounts.push({
      accountId: movement.accountId,
      code: movement.code,
      name: movement.name,
      role,
      roleSuggested: suggested,
      costClass,
      costClassSuggested,
      amount: money(units),
    });
  }

  const contribution = revenue - variable;
  const operating = contribution - fixed;
  const revenueAmount = Number(revenue) / UNIT;
  const contributionAmount = Number(contribution) / UNIT;
  const fixedAmount = Number(fixed) / UNIT;

  let status: BreakEvenStatusValue;
  let breakEvenRevenue: number | null = null;
  let marginOfSafety: number | null = null;
  let marginOfSafetyPercent: number | null = null;
  const ratio = revenue > BigInt(0) ? contributionAmount / revenueAmount : null;
  if (ratio === null) {
    status = BreakEvenStatus.NO_REVENUE;
  } else if (ratio <= 0) {
    status = BreakEvenStatus.NO_CONTRIBUTION;
  } else {
    const threshold = Math.max(fixedAmount, 0) / ratio;
    breakEvenRevenue = roundToTwoDecimals(threshold);
    marginOfSafety = roundToTwoDecimals(revenueAmount - threshold);
    marginOfSafetyPercent = roundToTwoDecimals(
      ((revenueAmount - threshold) / revenueAmount) * 100,
    );
    status =
      revenueAmount >= threshold
        ? BreakEvenStatus.REACHED
        : BreakEvenStatus.NOT_REACHED;
  }

  let perUnit: BreakEvenResult["perUnit"] = null;
  if (unitsSold !== null && unitsSold > 0) {
    const variablePerUnit = Number(variable) / UNIT / unitsSold;
    const revenuePerUnit = revenueAmount / unitsSold;
    const contributionPerUnit = revenuePerUnit - variablePerUnit;
    perUnit = {
      unitsSold,
      revenuePerUnit: roundToTwoDecimals(revenuePerUnit),
      variableCostPerUnit: roundToTwoDecimals(variablePerUnit),
      contributionPerUnit: roundToTwoDecimals(contributionPerUnit),
      breakEvenUnits:
        contributionPerUnit > 0
          ? Math.ceil(Math.max(fixedAmount, 0) / contributionPerUnit)
          : null,
    };
  }

  return {
    revenue: money(revenue),
    variableCosts: money(variable),
    contributionMargin: money(contribution),
    contributionMarginPercent:
      ratio === null ? null : roundToTwoDecimals(ratio * 100),
    fixedCosts: money(fixed),
    operatingResult: money(operating),
    breakEvenRevenue,
    marginOfSafety,
    marginOfSafetyPercent,
    status,
    directCosts: money(direct),
    indirectCosts: money(indirect),
    excludedNet: money(excluded),
    unclassifiedAccounts: unclassified,
    perUnit,
    accounts,
  };
}
