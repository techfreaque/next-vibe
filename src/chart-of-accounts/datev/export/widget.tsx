"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Download } from "next-vibe/ui/components/icons/Download";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { downloadBinaryFile } from "next-vibe/ui/lib/download";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { reportDay, reportPeriodRange } from "@/finance/report-period";
import { ReportRangeControl } from "@/finance/report-period-control";

import { formatAccountingDateInput } from "../../shared/calendar-date";
import type definition from "./definition";

/** The bytes of a base64 file go straight to the browser's downloads. */
export function saveFile(
  filename: string,
  contents: string,
  mimeType = "application/zip",
): void {
  downloadBinaryFile(
    filename,
    Uint8Array.from(atob(contents), (char) => char.charCodeAt(0)),
    mimeType,
  );
}

export function DatevExportWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const range = reportPeriodRange("lastMonth");
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const data = useWidgetValue<typeof definition.POST>();
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("exportTitle")}
        subtitle={t("exportDescription")}
      />
      <FormAlertWidget field={{}} />
      {interactive && !responseOnly && !data?.filename && (
        <>
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
          <ReportRangeControl
            from={
              formatAccountingDateInput(form.watch("dateFrom")) ??
              reportDay(range.from)
            }
            to={
              formatAccountingDateInput(form.watch("dateTo")) ??
              reportDay(range.to)
            }
            fromLabel={t("from")}
            toLabel={t("to")}
            defaultPreset="lastMonth"
            onChange={({ from, to }) => {
              form.setValue("dateFrom", from, { shouldDirty: true });
              form.setValue("dateTo", to, { shouldDirty: true });
            }}
          />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "prepare", loadingText: "preparing" }}
          />
        </>
      )}
      {data?.filename && (
        <>
          <P>{t("ready")}</P>
          <DetailGrid columns={3}>
            <DetailField label={t("bookings")} value={data.bookingCount} />
            <DetailField label={t("partners")} value={data.partnerCount} />
            <DetailField label={t("documents")} value={data.documentCount} />
            <DetailField label={t("filename")} value={data.filename} />
          </DetailGrid>
          {interactive && (
            <Button
              type="button"
              className="self-start"
              onClick={() => saveFile(data.filename, data.contents)}
            >
              <Download className="h-4 w-4" />
              {t("download")}
            </Button>
          )}
        </>
      )}
    </WidgetShell>
  );
}
