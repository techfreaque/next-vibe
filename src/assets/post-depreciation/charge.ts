import {
  ledgerDecimalUnits,
  ledgerUnitsDecimal,
} from "@/finance/monthly-profit/amount";

import { buildBookPlan } from "../book-plan";
import type { FixedAsset } from "../db";
import { AssetStatus, BOOK_POLICY } from "../enum";
import { assetCurrencySchema } from "../schema";

const msPerDay = 86_400_000;

export function bookMonthEnd(month: string): string {
  const start = new Date(`${month}-01T00:00:00.000Z`);
  start.setUTCMonth(start.getUTCMonth() + 1, 0);
  return start.toISOString().slice(0, 10);
}

export function currencyIncrement(currency: string): bigint | null {
  const parsed = assetCurrencySchema.safeParse(currency);
  if (!parsed.success || parsed.data !== currency) {
    return null;
  }
  const digits = new Intl.NumberFormat("en", {
    style: "currency",
    currency,
  }).resolvedOptions().maximumFractionDigits;
  return digits !== undefined && digits <= 4
    ? BigInt(10 ** (4 - digits))
    : null;
}

type Charge =
  | { problem: "unsupported" | "precision" | "zero" }
  | { from: string; through: string; amount: string };

export function bookCharge(
  asset: FixedAsset,
  month: string,
  increment: bigint,
): Charge {
  if (
    (asset.status !== AssetStatus.COMMISSIONED &&
      asset.status !== AssetStatus.RETIRED) ||
    asset.bookPolicy !== BOOK_POLICY ||
    !asset.depreciationStartOn ||
    asset.usefulLifeMonths === null ||
    asset.residualValue === null ||
    asset.fiscalStartMonth === null
  ) {
    return { problem: "unsupported" };
  }
  const cost = ledgerDecimalUnits(asset.acquisitionCost);
  const residual = ledgerDecimalUnits(asset.residualValue);
  if (cost % increment !== BigInt(0) || residual % increment !== BigInt(0)) {
    return { problem: "precision" };
  }

  const fullPlan = buildBookPlan({
    acquisitionCost: asset.acquisitionCost,
    depreciationStartOn: asset.depreciationStartOn,
    usefulLifeMonths: asset.usefulLifeMonths,
    residualValue: asset.residualValue,
    fiscalStartMonth: asset.fiscalStartMonth,
    retiredOn: null,
  });
  const period = fullPlan.periods.find(
    ({ periodStart }) => periodStart.slice(0, 7) === month,
  );
  const finalDay = fullPlan.periods.at(-1)?.periodEnd;
  if (!period || !finalDay) {
    return { problem: "unsupported" };
  }

  const first = Date.parse(asset.depreciationStartOn);
  const monthStart = Date.parse(period.periodStart);
  const monthEnd = Date.parse(period.periodEnd) + msPerDay;
  const retired = asset.retiredOn ? Date.parse(asset.retiredOn) : monthEnd;
  const end = Math.min(monthEnd, retired);
  if (end <= monthStart) {
    return { problem: "unsupported" };
  }

  // Round the exact cumulative accrual to minor units before taking the
  // monthly difference. Rounding the four-decimal schedule can round ties twice.
  const life = BigInt((Date.parse(finalDay) + msPerDay - first) / msPerDay);
  const base = (cost - residual) / increment;
  const cumulative = (day: number): bigint =>
    (base * BigInt((day - first) / msPerDay) + life / BigInt(2)) / life;
  const units = (cumulative(end) - cumulative(monthStart)) * increment;
  return units === BigInt(0)
    ? { problem: "zero" }
    : {
        from: period.periodStart,
        through: new Date(end - msPerDay).toISOString().slice(0, 10),
        amount: ledgerUnitsDecimal(units),
      };
}
