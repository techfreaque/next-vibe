"use client";

import { Button } from "next-vibe/ui/components/button";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { RecordAttachmentsPanel } from "@/documents/attachment/list/widget";
import { AttachmentRecordType } from "@/documents/enum";

import { ExpenseReportScope } from "../../../enum";
import { ExpenseActionPage } from "../../../shared/widget-parts";
import type definition from "./definition";

export function ExpenseReportApproveWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const reportId =
    useWidgetForm<typeof definition.POST>()?.watch("reportId") ?? "";

  return (
    <ExpenseActionPage
      reportId={reportId}
      title={t("approve.title")}
      consequence={t("approve.widget.consequence")}
      tone="info"
      allowed={(report) => report.canDecide}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "approve.widget.submit" }}
        />
      }
      done={data?.report !== undefined}
      doneTitle={
        data?.report
          ? t("approve.widget.approvedFor", {
              amount: formatMoney(
                data.report.total,
                data.report.currency,
                locale,
              ),
              name: data.report.employeeName,
            })
          : t("approve.success.title")
      }
      doneMessage={t("approve.success.description")}
      afterDone={
        data?.report &&
        data.report.reimbursableTotal > 0 && (
          <Button
            type="button"
            variant="outline"
            className="self-start"
            onClick={() => {
              void import("../../list/definition").then(({ default: list }) =>
                navigation.replace(list.GET, {
                  data: {
                    companyId: data.report.companyId,
                    scope: ExpenseReportScope.OPEN_REPAYMENTS,
                  },
                }),
              );
            }}
          >
            {t(ExpenseReportScope.OPEN_REPAYMENTS)}
          </Button>
        )
      }
    >
      {(report) => (
        <RecordAttachmentsPanel
          companyId={report.companyId}
          recordType={AttachmentRecordType.EXPENSE_REPORT}
          recordId={report.id}
        />
      )}
    </ExpenseActionPage>
  );
}
