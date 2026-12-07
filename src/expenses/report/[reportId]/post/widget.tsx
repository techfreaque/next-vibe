"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AccountSubtype } from "@/chart-of-accounts/enum";

import { ExpenseActionPage } from "../../../shared/widget-parts";
import type definition from "./definition";

export function ExpenseReportPostWidget({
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
      title={t("post.title")}
      consequence={t("post.widget.consequence")}
      allowed={(report) => report.canPost}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "post.widget.submit" }}
        />
      }
      done={data?.report !== undefined}
      doneTitle={t("post.success.title")}
      doneMessage={t("post.success.description")}
    >
      {(report) => (
        <>
          <DateFieldWidget
            fieldName="postingDate"
            utcCalendarDay
            localizedDate
            field={withValue(field.children.postingDate, undefined, null)}
          />
          {report.companyPaidTotal > 0 ? (
            <>
              <ResultBanner
                variant="info"
                title={t("response.companyPaidTotal")}
                message={t("post.widget.companyPaidHint")}
              />
              <EntityPickerFieldWidget
                fieldName="companyPaidAccountId"
                field={withValue(
                  field.children.companyPaidAccountId,
                  undefined,
                  null,
                )}
                listData={{
                  companyId: report.companyId,
                  postableOnly: true,
                  subtypes: [
                    AccountSubtype.BANK,
                    AccountSubtype.CASH,
                    AccountSubtype.SHORT_TERM_DEBT,
                  ],
                }}
              />
            </>
          ) : null}
        </>
      )}
    </ExpenseActionPage>
  );
}
