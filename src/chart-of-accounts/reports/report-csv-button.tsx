"use client";

import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { DocumentTextExportButton } from "@/finance/document-text-export";

import { scopedTranslation } from "../i18n";
import type { ReportCsvResult } from "./report-csv";

export function AccountingReportCsvButton({
  report,
}: {
  report: ReportCsvResult | null;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  return report ? (
    <DocumentTextExportButton
      variant="outline"
      filename={report.filename}
      content={report.content}
      mimeType="text/csv;charset=utf-8"
      downloadLabel={t("reports.widget.downloadCsv")}
      copyLabel={t("reports.widget.copyCsv")}
      copiedLabel={t("reports.widget.copiedCsv")}
      copyErrorLabel={t("reports.widget.copyFailed")}
    />
  ) : null;
}
