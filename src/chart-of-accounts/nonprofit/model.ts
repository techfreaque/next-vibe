/**
 * Non-profit statements (pure): income and expenses split by activity
 * sphere, and assets and liabilities at the period end, plus the checks a
 * reviewing accountant needs first. Amounts arrive in 1/10,000 units.
 */

import { AccountType } from "../enum";
import {
  NonprofitControl,
  type NonprofitControlType,
  type NonprofitSphereType,
} from "./enum";
import type { NonprofitProfile } from "./profile";

export interface SphereMovement {
  accountId: string;
  code: string;
  name: string;
  type: string;
  /** Null = not tagged with a sphere dimension. */
  sphere: NonprofitSphereType | null;
  /** Debit positive. */
  debitUnits: bigint;
}

export interface BalanceMovement {
  accountId: string;
  code: string;
  name: string;
  type: string;
  /** Debit positive. */
  balanceUnits: bigint;
}

export interface IncomeAccountLine {
  accountId: string;
  code: string;
  name: string;
  isRevenue: boolean;
  /** Aligned with `spheres`; revenue and expenses both positive. */
  amounts: number[];
  total: number;
}

export interface SphereTotal {
  sphere: NonprofitSphereType;
  revenue: number;
  expenses: number;
  result: number;
  taxable: boolean;
}

export interface BalanceLine {
  accountId: string;
  code: string;
  name: string;
  amount: number;
}

export interface NonprofitControlResult {
  control: NonprofitControlType;
  sphere: NonprofitSphereType | null;
  amount: number | null;
}

export interface NonprofitStatements {
  spheres: SphereTotal[];
  incomeAccounts: IncomeAccountLine[];
  totalRevenue: number;
  totalExpenses: number;
  totalResult: number;
  assets: BalanceLine[];
  liabilities: BalanceLine[];
  totalAssets: number;
  totalLiabilities: number;
  netAssets: number;
  isBalanced: boolean;
  controls: NonprofitControlResult[];
}

const UNIT = 10_000;

function toAmount(units: bigint): number {
  return Number(units) / UNIT;
}

export function buildNonprofitStatements(input: {
  profile: NonprofitProfile;
  isNonprofit: boolean;
  configuredSpheres: ReadonlySet<NonprofitSphereType>;
  movements: readonly SphereMovement[];
  balances: readonly BalanceMovement[];
}): NonprofitStatements {
  const { profile } = input;
  const spheres = profile.spheres;
  const defaultSphere = spheres[0];
  const index = new Map(spheres.map((sphere, i) => [sphere, i]));

  const accounts = new Map<
    string,
    { line: Omit<IncomeAccountLine, "amounts" | "total">; units: bigint[] }
  >();
  const revenueUnits = spheres.map(() => BigInt(0));
  const expenseUnits = spheres.map(() => BigInt(0));
  for (const row of input.movements) {
    const isRevenue = row.type === AccountType.REVENUE;
    const at = index.get(row.sphere ?? defaultSphere) ?? 0;
    // Present revenue as a positive credit, expenses as a positive debit.
    const units = isRevenue ? -row.debitUnits : row.debitUnits;
    const entry = accounts.get(row.accountId) ?? {
      line: {
        accountId: row.accountId,
        code: row.code,
        name: row.name,
        isRevenue,
      },
      units: spheres.map(() => BigInt(0)),
    };
    entry.units[at] += units;
    accounts.set(row.accountId, entry);
    if (isRevenue) {
      revenueUnits[at] += units;
    } else {
      expenseUnits[at] += units;
    }
  }

  const incomeAccounts = [...accounts.values()]
    .map(({ line, units }) => ({
      ...line,
      amounts: units.map(toAmount),
      total: toAmount(units.reduce((s, u) => s + u, BigInt(0))),
    }))
    .filter((line) => line.amounts.some((amount) => amount !== 0))
    .toSorted(
      (a, b) =>
        Number(b.isRevenue) - Number(a.isRevenue) ||
        a.code.localeCompare(b.code),
    );

  const sphereTotals = spheres.map((sphere, i): SphereTotal => ({
    sphere,
    revenue: toAmount(revenueUnits[i]),
    expenses: toAmount(expenseUnits[i]),
    result: toAmount(revenueUnits[i] - expenseUnits[i]),
    taxable: profile.taxableSpheres.includes(sphere),
  }));
  const totalRevenueUnits = revenueUnits.reduce((s, u) => s + u, BigInt(0));
  const totalExpenseUnits = expenseUnits.reduce((s, u) => s + u, BigInt(0));

  const assets: BalanceLine[] = [];
  const liabilities: BalanceLine[] = [];
  let assetUnits = BigInt(0);
  let liabilityUnits = BigInt(0);
  let fundUnits = BigInt(0);
  for (const row of input.balances) {
    switch (row.type) {
      case AccountType.ASSET:
        assetUnits += row.balanceUnits;
        assets.push({
          accountId: row.accountId,
          code: row.code,
          name: row.name,
          amount: toAmount(row.balanceUnits),
        });
        break;
      case AccountType.LIABILITY:
        liabilityUnits -= row.balanceUnits;
        liabilities.push({
          accountId: row.accountId,
          code: row.code,
          name: row.name,
          amount: toAmount(-row.balanceUnits),
        });
        break;
      default:
        // Equity (own funds) and any result not yet closed into it.
        fundUnits -= row.balanceUnits;
        break;
    }
  }
  const nonZero = (line: BalanceLine): boolean => line.amount !== 0;
  const isBalanced = assetUnits === liabilityUnits + fundUnits;

  const controls: NonprofitControlResult[] = [];
  if (!input.isNonprofit) {
    controls.push({
      control: NonprofitControl.NOT_MARKED,
      sphere: null,
      amount: null,
    });
  }
  if (profile.generic) {
    controls.push({
      control: NonprofitControl.NO_COUNTRY_PROFILE,
      sphere: null,
      amount: null,
    });
  }
  for (const sphere of spheres.slice(1)) {
    if (!input.configuredSpheres.has(sphere)) {
      controls.push({
        control: NonprofitControl.SPHERE_WITHOUT_DIMENSION,
        sphere,
        amount: null,
      });
    }
  }
  for (const total of sphereTotals) {
    if (total.taxable && total.result > 0) {
      controls.push({
        control: NonprofitControl.TAXABLE_PROFIT,
        sphere: total.sphere,
        amount: total.result,
      });
    }
  }
  if (profile.threshold) {
    const at = index.get(profile.threshold.sphere);
    // Annual limit: any period inside one year above it is over for that year.
    const limit = Number(profile.threshold.grossReceipts);
    if (at !== undefined && toAmount(revenueUnits[at]) > limit) {
      controls.push({
        control: NonprofitControl.THRESHOLD_EXCEEDED,
        sphere: profile.threshold.sphere,
        amount: Number(profile.threshold.grossReceipts),
      });
    }
  }
  if (!isBalanced) {
    controls.push({
      control: NonprofitControl.NOT_BALANCED,
      sphere: null,
      amount: toAmount(assetUnits - liabilityUnits - fundUnits),
    });
  }

  return {
    spheres: sphereTotals,
    incomeAccounts,
    totalRevenue: toAmount(totalRevenueUnits),
    totalExpenses: toAmount(totalExpenseUnits),
    totalResult: toAmount(totalRevenueUnits - totalExpenseUnits),
    assets: assets.filter(nonZero),
    liabilities: liabilities.filter(nonZero),
    totalAssets: toAmount(assetUnits),
    totalLiabilities: toAmount(liabilityUnits),
    netAssets: toAmount(fundUnits),
    isBalanced,
    controls,
  };
}
