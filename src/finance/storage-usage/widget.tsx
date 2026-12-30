"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { documentDateFormatter } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminReport } from "next-vibe/unified-ui/widgets/containers/admin-form/report";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function StorageUsageWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const submitting = useWidgetIsSubmitting();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const { onSubmit, submitAndWait } = useWidgetContext();
  const c = field.children;
  const companyId = useWidgetForm<typeof definition.POST>().watch("companyId");
  const dateTime = documentDateFormatter(locale, {
    timeZone: "UTC",
    includeTime: true,
  });

  return (
    <AdminReport
      title={t("title")}
      description={t("description")}
      runFor={companyId}
      filters={
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      }
      more={{
        title: t("fields.moreOptions"),
        content: (
          <>
            <NumberFieldWidget
              fieldName="pricePerGbMonth"
              field={c.pricePerGbMonth}
            />
            <CurrencySelectFieldWidget
              fieldName="priceCurrency"
              field={c.priceCurrency}
            />
            <NumberFieldWidget fieldName="quotaMb" field={c.quotaMb} />
          </>
        ),
      }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "submit" }}
        />
      }
    >
      {submitting && !data?.view ? (
        <LoadingBlock message={t("loading")} />
      ) : data?.view ? (
        <>
          <Div className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
            <Span>{data.reportCompanyName}</Span>
            <Span>
              {t("fields.snapshotAt")}{" "}
              {data.snapshotAt
                ? t("utc", { time: dateTime.format(new Date(data.snapshotAt)) })
                : t("unknown")}
            </Span>
          </Div>
          <SenseDashboardWidget
            inline
            onReload={async () => {
              if (submitAndWait) {
                await submitAndWait();
              } else {
                onSubmit?.();
              }
            }}
            visibleBlock={({ id }) =>
              id !== "storageDuplicates" || data.duplicateFiles > 0
            }
          />
        </>
      ) : null}
    </AdminReport>
  );
}
