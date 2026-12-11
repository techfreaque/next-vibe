/**
 * Storage usage model (pure): totals, monthly growth, a 12-month projection,
 * cost at a given price per GB-month, and the quota status.
 */

import { QuotaStatus, type QuotaStatusType } from "./enum";

export const BYTES_PER_GB = 1024 ** 3;
export const BYTES_PER_MB = 1024 ** 2;
/** Share of the quota from which the status turns to NEAR. */
export const NEAR_QUOTA_SHARE = 0.8;
const GROWTH_MONTHS = 6;

export interface GrowthMonth {
  month: string;
  addedBytes: number;
  addedFiles: number;
  cumulativeBytes: number;
}

export interface StorageProjection {
  averageMonthlyGrowthBytes: number;
  projectedBytes12Months: number;
  monthlyCost: number | null;
  projectedMonthlyCost12Months: number | null;
  quotaBytes: number | null;
  usedPercent: number | null;
  quotaStatus: QuotaStatusType;
  monthsUntilFull: number | null;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Cumulative growth over `months` (oldest first). `baseBytes` is what was
 * stored before the first month.
 */
export function buildGrowth(
  months: readonly string[],
  added: ReadonlyMap<string, { bytes: number; files: number }>,
  baseBytes: number,
): GrowthMonth[] {
  let running = baseBytes;
  return months.map((month) => {
    const entry = added.get(month) ?? { bytes: 0, files: 0 };
    running += entry.bytes;
    return {
      month,
      addedBytes: entry.bytes,
      addedFiles: entry.files,
      cumulativeBytes: running,
    };
  });
}

export function projectStorage(
  totalBytes: number,
  growth: readonly GrowthMonth[],
  pricePerGbMonth: number | null,
  quotaBytes: number | null,
): StorageProjection {
  const recent = growth.slice(-GROWTH_MONTHS);
  const averageMonthlyGrowthBytes = recent.length
    ? Math.round(recent.reduce((s, m) => s + m.addedBytes, 0) / recent.length)
    : 0;
  const projectedBytes12Months = totalBytes + averageMonthlyGrowthBytes * 12;
  const cost = (bytes: number): number | null =>
    pricePerGbMonth === null
      ? null
      : round2((bytes / BYTES_PER_GB) * pricePerGbMonth);

  let quotaStatus: QuotaStatusType = QuotaStatus.NO_QUOTA;
  let usedPercent: number | null = null;
  let monthsUntilFull: number | null = null;
  if (quotaBytes !== null && quotaBytes > 0) {
    usedPercent = round2((totalBytes / quotaBytes) * 100);
    quotaStatus =
      totalBytes > quotaBytes
        ? QuotaStatus.OVER
        : totalBytes >= quotaBytes * NEAR_QUOTA_SHARE
          ? QuotaStatus.NEAR
          : QuotaStatus.OK;
    if (totalBytes <= quotaBytes && averageMonthlyGrowthBytes > 0) {
      monthsUntilFull = Math.floor(
        (quotaBytes - totalBytes) / averageMonthlyGrowthBytes,
      );
    }
  }

  return {
    averageMonthlyGrowthBytes,
    projectedBytes12Months,
    monthlyCost: cost(totalBytes),
    projectedMonthlyCost12Months: cost(projectedBytes12Months),
    quotaBytes,
    usedPercent,
    quotaStatus,
    monthsUntilFull,
  };
}
