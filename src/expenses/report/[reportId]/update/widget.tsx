"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";

import {
  ExpenseActionPage,
  useExpenseReport,
} from "../../../shared/widget-parts";
import type definition from "./definition";

export function ExpenseReportUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const reportId = form.watch("reportId") ?? "";

  // Open the form with what is saved instead of empty fields.
  const { report: saved } = useExpenseReport(reportId);
  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!saved || filledFor.current === saved.id) {
      return;
    }
    filledFor.current = saved.id;
    form.setValue("title", saved.title, { shouldDirty: false });
    form.setValue(
      "currency",
      CurrenciesArr.find((code) => code === saved.currency),
      { shouldDirty: false },
    );
  }, [saved, form]);

  return (
    <ExpenseActionPage
      reportId={reportId}
      title={t("update.title")}
      allowed={(report) => report.canEdit}
      primaryAction={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "update.widget.submit" }}
        />
      }
      done={data?.report !== undefined}
      doneTitle={t("update.success.title")}
      doneMessage={t("update.success.description")}
    >
      {() => (
        <>
          <TextFieldWidget
            fieldName="title"
            field={withValue(field.children.title, undefined, null)}
          />
          <CurrencySelectFieldWidget
            fieldName="currency"
            field={withValue(field.children.currency, undefined, null)}
          />
        </>
      )}
    </ExpenseActionPage>
  );
}
