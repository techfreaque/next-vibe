"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Download } from "next-vibe/ui/components/icons/Download";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { saveFile } from "@/chart-of-accounts/datev/export/widget";

import type definition from "./definition";

export function TaxAuditExportWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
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
          <NumberFieldWidget fieldName="year" field={field.children.year} />
          <SelectFieldWidget fieldName="part" field={field.children.part} />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "exportTitle", loadingText: "preparing" }}
          />
        </>
      )}
      {data?.filename && (
        <>
          <P>{data.filename}</P>
          {data.tables.length > 0 && (
            <DetailGrid columns={3}>
              {data.tables.map(({ name, rows }) => (
                <DetailField key={name} label={name} value={rows} />
              ))}
            </DetailGrid>
          )}
          {interactive && (
            <Button
              type="button"
              className="self-start"
              onClick={() =>
                saveFile(data.filename, data.contents, data.mimeType)
              }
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
