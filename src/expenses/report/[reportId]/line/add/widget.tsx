"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormSection } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { AccountSubtype } from "@/chart-of-accounts/enum";

import { ExpenseActionPage } from "../../../../shared/widget-parts";
import type definition from "./definition";

export function ExpenseLineAddWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const reportId = form.watch("reportId") ?? "";
  const expenseDate = form.watch("expenseDate");
  useEffect(() => {
    if (expenseDate === undefined) {
      const now = new Date();
      form.setValue(
        "expenseDate",
        new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())),
      );
    }
  }, [expenseDate, form]);
  const c = field.children;

  return (
    <ExpenseActionPage
      reportId={reportId}
      title={t("lineAdd.title")}
      allowed={(report) => report.canEdit}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "lineAdd.widget.submit" }}
        />
      }
      done={data?.report !== undefined}
      doneTitle={t("lineAdd.success.title")}
      doneMessage={t("lineAdd.success.description")}
    >
      {(report) => (
        <AdminFormSection title={t("lineAdd.titleShort")} columns={2}>
          <DateFieldWidget
            fieldName="expenseDate"
            utcCalendarDay
            localizedDate
            field={withValue(c.expenseDate, undefined, null)}
          />
          <TextFieldWidget
            fieldName="description"
            field={withValue(c.description, undefined, null)}
          />
          <TextFieldWidget
            fieldName="merchant"
            field={withValue(c.merchant, undefined, null)}
          />
          <NumberFieldWidget
            fieldName="amount"
            presentation="money"
            currency={report.currency}
            field={withValue(c.amount, undefined, null)}
          />
          <NumberFieldWidget
            fieldName="taxRate"
            presentation="quantity"
            field={withValue(c.taxRate, undefined, null)}
          />
          <SelectFieldWidget
            fieldName="paidBy"
            field={withValue(c.paidBy, undefined, null)}
          />
          <EntityPickerFieldWidget
            fieldName="accountId"
            field={withValue(c.accountId, undefined, null)}
            listData={{
              companyId: report.companyId,
              postableOnly: true,
              subtypes: [
                AccountSubtype.OPEX,
                AccountSubtype.RENT,
                AccountSubtype.UTILITIES,
                AccountSubtype.PAYROLL,
                AccountSubtype.COGS,
                AccountSubtype.FINANCIAL_EXPENSE,
                AccountSubtype.TAX_EXPENSE,
              ],
            }}
          />
        </AdminFormSection>
      )}
    </ExpenseActionPage>
  );
}
