import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  context,
  dateColumn,
  moneyUnit,
  numberColumn,
  type Scalar,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type { TimeRange } from "next-vibe/dataflow/shared/fields";
import type { SenseUnit } from "next-vibe/dataflow/views/contracts/schema";
import {
  formatAnalyticsValue,
  formatBucketLabel,
} from "next-vibe/unified-ui/analytics/format";

import { monthStart } from "@/finance/ledger-trends/model";

import type { StorageUsageResponse } from "./definition";
import { QuotaStatus } from "./enum";
import { scopedTranslation } from "./i18n";

const bytesUnit = { kind: "bytes" } as const;

type StorageFigures = Pick<
  StorageUsageResponse,
  | "storageSnapshot"
  | "storageDuplicates"
  | "storageQuota"
  | "storageCostNow"
  | "storageGrowthAverage"
  | "storageProjectedBytes"
  | "storageProjectedCost"
  | "storageGrowth"
  | "storageLargestFiles"
>;

function amount(value: number | null, unit: SenseUnit, note?: string): Scalar {
  return {
    kind: "scalar",
    unit,
    current: { value, state: value === null ? "missing" : "ready" },
    baseline: null,
    note,
  };
}

export function storageGrowthRange(
  months: StorageUsageResponse["growth"],
  snapshotAt: string | undefined,
): TimeRange | undefined {
  const first = months[0];
  const last = months.at(-1);
  if (!first || !last) {
    return undefined;
  }
  const bucketEnd = monthStart(last.month, 1);
  return {
    from: monthStart(first.month),
    to: snapshotAt
      ? new Date(Math.min(bucketEnd.getTime(), Date.parse(snapshotAt)))
      : bucketEnd,
  };
}

export function readStorageFigures(
  report: StorageUsageResponse,
  locale: CountryLanguage,
  asked: readonly string[],
  range?: TimeRange,
): StorageFigures {
  const { t } = scopedTranslation.scopedT(locale);
  const bytes = (value: number): string =>
    formatAnalyticsValue(value, { format: "bytes", locale });
  const number = (value: number): string =>
    formatAnalyticsValue(value, { locale });
  const cost = (value: number | null): Scalar =>
    amount(
      value,
      moneyUnit(report.priceCurrencyResponse),
      value === null ? t("noPrice") : undefined,
    );
  const figures: StorageFigures = {};
  if (wantsFigure(asked, "storageSnapshot")) {
    figures.storageSnapshot = {
      kind: "records",
      note: t("scope"),
      columns: [
        textColumn("store", t("fields.store")),
        numberColumn("files", t("fields.files")),
        numberColumn("bytes", t("fields.size"), bytesUnit),
      ],
      rows: report.stores.map((entry) => ({
        key: entry.store,
        cells: {
          store: t(entry.store),
          files: entry.files,
          bytes: entry.bytes,
        },
      })),
      footer: {
        store: t("fields.totalBytes"),
        files: report.totalFiles,
        bytes: report.totalBytes,
      },
      filteredTotal: report.stores.length,
      nextCursor: null,
    };
  }
  if (wantsFigure(asked, "storageDuplicates")) {
    figures.storageDuplicates = {
      kind: "status",
      items: [
        {
          key: "duplicates",
          label: t("duplicateNote", {
            count: number(report.duplicateFiles),
            size: bytes(report.duplicateBytes),
          }),
          state: "ok",
        },
      ],
    };
  }
  if (wantsFigure(asked, "storageQuota")) {
    const limit = report.quotaBytes;
    const state =
      report.quotaStatus === QuotaStatus.OVER
        ? "critical"
        : report.quotaStatus === QuotaStatus.NEAR
          ? "warning"
          : "ok";
    const share =
      report.usedPercent === null
        ? undefined
        : `${formatAnalyticsValue(report.usedPercent, { locale, format: "decimal" })} %`;
    const remaining =
      report.monthsUntilFull === null
        ? t("unknown")
        : number(report.monthsUntilFull);
    figures.storageQuota = {
      kind: "status",
      items: [
        {
          key: "limit",
          label: t(report.quotaStatus),
          state,
          detail:
            limit === null
              ? undefined
              : [
                  bytes(limit),
                  share,
                  `${t("fields.monthsUntilFull")} ${remaining}`,
                ]
                  .filter(Boolean)
                  .join(" · "),
        },
      ],
    };
  }
  if (wantsFigure(asked, "storageCostNow")) {
    figures.storageCostNow = cost(report.monthlyCost);
  }
  if (wantsFigure(asked, "storageGrowthAverage")) {
    figures.storageGrowthAverage = amount(
      report.averageMonthlyGrowthBytes,
      bytesUnit,
    );
  }
  if (wantsFigure(asked, "storageProjectedBytes")) {
    figures.storageProjectedBytes = amount(
      report.projectedBytes12Months,
      bytesUnit,
    );
  }
  if (wantsFigure(asked, "storageProjectedCost")) {
    figures.storageProjectedCost = cost(report.projectedMonthlyCost12Months);
  }
  if (wantsFigure(asked, "storageGrowth")) {
    const months = range
      ? report.growth.filter(
          ({ month }) =>
            monthStart(month) < range.to && monthStart(month, 1) > range.from,
        )
      : report.growth;
    figures.storageGrowth = {
      kind: "records",
      note: t("growthScope"),
      supportsPeriod: true,
      ...context({ range: storageGrowthRange(months, report.snapshotAt) }),
      columns: [
        textColumn("month", t("fields.month")),
        numberColumn("files", t("fields.addedFiles")),
        numberColumn("added", t("fields.addedBytes"), bytesUnit),
        numberColumn("retained", t("fields.cumulativeBytes"), bytesUnit),
      ],
      rows: months.map((entry) => ({
        key: entry.month,
        cells: {
          month: formatBucketLabel(`${entry.month}-01`, "month", locale),
          files: entry.addedFiles,
          added: entry.addedBytes,
          retained: entry.cumulativeBytes,
        },
      })),
      filteredTotal: months.length,
      nextCursor: null,
    };
  }
  if (wantsFigure(asked, "storageLargestFiles")) {
    figures.storageLargestFiles = {
      kind: "records",
      ...(report.largestFiles.length === 0 ? { note: t("noFiles") } : {}),
      columns: [
        textColumn("filename", t("fields.filename")),
        textColumn("store", t("fields.store")),
        dateColumn("stored", t("fields.storedAt")),
        numberColumn("bytes", t("fields.size"), bytesUnit),
      ],
      rows: report.largestFiles.map((entry) => ({
        key: entry.id,
        cells: {
          filename: entry.filename,
          store: t(entry.store),
          stored: entry.storedAt,
          bytes: entry.bytes,
        },
      })),
      filteredTotal: report.largestFiles.length,
      nextCursor: null,
    };
  }
  return figures;
}
