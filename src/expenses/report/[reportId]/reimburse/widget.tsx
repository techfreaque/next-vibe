"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";
import { AccountSubtype } from "@/chart-of-accounts/enum";

import { ExpenseActionPage } from "../../../shared/widget-parts";
import type definition from "./definition";

export function ExpenseReportReimburseWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const reportId =
    useWidgetForm<typeof definition.POST>()?.watch("reportId") ?? "";

  return (
    <ExpenseActionPage
      reportId={reportId}
      title={t("reimburse.title")}
      consequence={t("reimburse.widget.consequence")}
      allowed={(report) => report.canReimburse}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "reimburse.widget.submit" }}
        />
      }
      done={data?.report !== undefined}
      doneTitle={t("reimburse.success.title")}
      doneMessage={t("reimburse.success.description")}
    >
      {(report) => (
        <>
          <AccountFieldWidget
            presentation="payment"
            fieldName="bankAccountId"
            field={withValue(field.children.bankAccountId, undefined, null)}
            companyId={report.companyId}
            subtypes={[AccountSubtype.BANK, AccountSubtype.CASH]}
          />
          <DateFieldWidget
            fieldName="paidAt"
            utcCalendarDay
            localizedDate
            field={withValue(field.children.paidAt, undefined, null)}
          />
        </>
      )}
    </ExpenseActionPage>
  );
}
