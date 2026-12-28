"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  RecordFieldGroup,
  RecordFieldGroups,
  RecordFormView,
  RecordSheet,
  RecordSheetTitle,
} from "next-vibe/unified-ui/templates/record/form-view";
import { useRecordPage } from "next-vibe/unified-ui/templates/record/page-context";
import { RecordStatusbar } from "next-vibe/unified-ui/templates/record/statusbar";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX, ReactNode } from "react";

import { RecordAttachmentsPanel } from "@/documents/attachment/list/widget";
import { AttachmentRecordType } from "@/documents/enum";

import { ExpenseReportStatus } from "../../../enum";
import { ExpenseStatusPill } from "../../../shared/widget-parts";
import type definition from "./definition";

const STAGES = [
  ExpenseReportStatus.DRAFT,
  ExpenseReportStatus.SUBMITTED,
  ExpenseReportStatus.APPROVED,
  ExpenseReportStatus.POSTED,
  ExpenseReportStatus.PAID,
] as const;

type Action =
  | "update"
  | "lineAdd"
  | "submit"
  | "approve"
  | "refuse"
  | "post"
  | "reimburse"
  | "cancel";

export function ExpenseReportGetWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const report = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const interactive = isInteractive && !responseOnly;
  const recordPage = useRecordPage();

  if (!report?.id) {
    return (
      <Div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-8 pb-6">
        <EntityPickerFieldWidget
          fieldName="reportId"
          field={field.children.reportId}
        />
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "widget.select" as const }}
        />
      </Div>
    );
  }

  const money = (amount: number): string =>
    formatMoney(amount, report.currency, locale);
  const pushOptions = {
    urlPathParams: { reportId: report.id },
    popNavigationOnSuccess: 1,
  };
  const run = (action: Action): void => {
    switch (action) {
      case "update":
        void import("../update/definition").then((def) =>
          navigation.push(def.default.PATCH, pushOptions),
        );
        return;
      case "lineAdd":
        void import("../line/add/definition").then((def) =>
          navigation.push(def.default.POST, pushOptions),
        );
        return;
      case "submit":
        void import("../submit/definition").then((def) =>
          navigation.push(def.default.POST, pushOptions),
        );
        return;
      case "approve":
        void import("../approve/definition").then((def) =>
          navigation.push(def.default.POST, pushOptions),
        );
        return;
      case "refuse":
        void import("../refuse/definition").then((def) =>
          navigation.push(def.default.POST, pushOptions),
        );
        return;
      case "post":
        void import("../post/definition").then((def) =>
          navigation.push(def.default.POST, pushOptions),
        );
        return;
      case "reimburse":
        void import("../reimburse/definition").then((def) =>
          navigation.push(def.default.POST, pushOptions),
        );
        return;
      case "cancel":
        void import("../cancel/definition").then((def) =>
          navigation.push(def.default.POST, pushOptions),
        );
        return;
    }
  };
  const removeLine = (lineId: string): void => {
    void import("../line/[lineId]/remove/definition").then((def) =>
      navigation.push(def.default.POST, {
        urlPathParams: { reportId: report.id, lineId },
        renderInModal: true,
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const openJournal = (entryId: string): void => {
    void import("@/chart-of-accounts/journal/[entryId]/get/definition").then(
      (def) => navigation.push(def.default.GET, { urlPathParams: { entryId } }),
    );
  };
  const openEmployee = (): void => {
    void import("@/hr/employee/[employeeId]/get/definition").then((def) =>
      navigation.push(def.default.GET, {
        urlPathParams: { employeeId: report.employeeId },
      }),
    );
  };

  const button = (
    action: Action,
    label: string,
    variant: "default" | "outline" | "ghost" = "outline",
    disabled = false,
  ): JSX.Element => (
    <Button
      key={action}
      type="button"
      size="sm"
      variant={variant}
      disabled={disabled}
      className={action === "cancel" ? "text-destructive" : undefined}
      onClick={() => run(action)}
    >
      {label}
    </Button>
  );
  const missingReceipt = report.receiptsRequired && report.receiptCount === 0;
  const buttons: ReactNode = interactive ? (
    <>
      {report.canSubmit &&
        button(
          "submit",
          t("widget.submit"),
          "default",
          report.lines.length === 0 || missingReceipt,
        )}
      {report.canDecide && button("approve", t("widget.approve"), "default")}
      {report.canDecide && button("refuse", t("widget.refuse"))}
      {report.canPost && button("post", t("widget.post"), "default")}
      {report.canReimburse &&
        button("reimburse", t("widget.reimburse"), "default")}
      {report.canEdit && button("lineAdd", t("widget.addLine"))}
      {report.canEdit && button("update", t("widget.edit"))}
      {report.canCancel && button("cancel", t("widget.cancel"), "ghost")}
    </>
  ) : null;

  const stages =
    report.status === ExpenseReportStatus.REFUSED
      ? [
          ExpenseReportStatus.DRAFT,
          ExpenseReportStatus.SUBMITTED,
          ExpenseReportStatus.REFUSED,
        ]
      : report.status === ExpenseReportStatus.CANCELLED
        ? [ExpenseReportStatus.DRAFT, ExpenseReportStatus.CANCELLED]
        : STAGES;
  // A stage click runs the same action as its button.
  const stageActions: Partial<Record<string, Action>> = interactive
    ? {
        [ExpenseReportStatus.SUBMITTED]:
          report.canSubmit && report.lines.length > 0 && !missingReceipt
            ? "submit"
            : undefined,
        [ExpenseReportStatus.APPROVED]: report.canDecide
          ? "approve"
          : undefined,
        [ExpenseReportStatus.POSTED]: report.canPost ? "post" : undefined,
        [ExpenseReportStatus.PAID]: report.canReimburse
          ? "reimburse"
          : undefined,
      }
    : {};
  const statusbar = (
    <RecordStatusbar
      locale={locale}
      options={stages.map((value) => ({ value, label: t(value) }))}
      value={report.status}
      onSelect={(value) => {
        const action = stageActions[value];
        if (action) {
          run(action);
        }
      }}
      canSelect={(value) => stageActions[value] !== undefined}
    />
  );

  const lineTable = (
    <Div className="overflow-x-auto rounded-sm border">
      {report.lines.length === 0 ? (
        <Span className="block p-4 text-sm text-muted-foreground">
          {t("widget.noLines")}
        </Span>
      ) : (
        <Div className="min-w-[44rem] text-sm">
          <Div className="grid grid-cols-[6rem_minmax(0,3fr)_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-2 border-b bg-muted/40 px-3 py-2 text-xs font-medium text-muted-foreground">
            <Span>{t("widget.colDate")}</Span>
            <Span>{t("widget.colDescription")}</Span>
            <Span>{t("widget.colAccount")}</Span>
            <Span>{t("widget.colPaidBy")}</Span>
            <Span className="text-right">{t("widget.colTax")}</Span>
            <Span className="text-right">{t("widget.colAmount")}</Span>
          </Div>
          {report.lines.map((line) => (
            <Div
              key={line.id}
              className="grid grid-cols-[6rem_minmax(0,3fr)_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] items-start gap-2 border-b px-3 py-2 last:border-b-0"
            >
              <Span className="tabular-nums">
                {formatDocDate(line.expenseDate, locale)}
              </Span>
              <Div className="flex min-w-0 flex-col gap-0.5">
                <Span className="[overflow-wrap:anywhere]">
                  {line.description}
                </Span>
                {line.merchant || line.dimensionName ? (
                  <Span className="text-xs text-muted-foreground">
                    {[line.merchant, line.dimensionName]
                      .filter(Boolean)
                      .join(" · ")}
                  </Span>
                ) : null}
                {interactive && report.canEdit && (
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto self-start p-0 text-destructive"
                    onClick={() => removeLine(line.id)}
                  >
                    {t("widget.removeLine")}
                  </Button>
                )}
              </Div>
              <Span className="text-muted-foreground [overflow-wrap:anywhere]">
                {line.accountName ?? t("widget.noValue")}
              </Span>
              <Span>{t(line.paidBy)}</Span>
              <Span className="text-right tabular-nums">
                {`${money(line.taxAmount)} (${line.taxRate} %)`}
              </Span>
              <Span className="text-right font-medium tabular-nums">
                {money(line.amount)}
              </Span>
            </Div>
          ))}
          <Div className="flex flex-col items-end gap-1 border-t bg-muted/20 px-3 py-2">
            <Span className="tabular-nums">
              {t("response.netAmount")}: {money(report.netAmount)}
            </Span>
            <Span className="tabular-nums">
              {t("response.taxAmount")}: {money(report.taxAmount)}
            </Span>
            <Span className="font-semibold tabular-nums">
              {t("response.total")}: {money(report.total)}
            </Span>
          </Div>
        </Div>
      )}
    </Div>
  );

  const sheet = (
    <RecordSheet>
      <RecordSheetTitle
        title={report.reportNumber}
        subtitle={`${report.title} · ${report.employeeName}`}
        badges={<ExpenseStatusPill status={report.status} />}
      />
      {report.status === ExpenseReportStatus.REFUSED && report.refusedReason ? (
        <ResultBanner
          variant="warning"
          title={t("widget.refusedTitle")}
          message={report.refusedReason}
        />
      ) : null}
      {report.canSubmit && missingReceipt ? (
        <ResultBanner
          variant="info"
          title={t("response.receiptCount")}
          message={t("widget.receiptsMissing")}
        />
      ) : null}
      {lineTable}
      <RecordFieldGroups>
        <RecordFieldGroup
          title={t("widget.details")}
          empty={t("widget.noValue")}
          fields={[
            {
              id: "employee",
              label: t("response.employeeName"),
              value: report.employeeName,
            },
            ...(report.submittedAt
              ? [
                  {
                    id: "submitted",
                    label: t("response.submittedAt"),
                    value: formatDocDate(report.submittedAt, locale),
                  },
                ]
              : []),
            ...(report.approvedAt
              ? [
                  {
                    id: "approved",
                    label: t("response.approvedAt"),
                    value: formatDocDate(report.approvedAt, locale),
                  },
                ]
              : []),
            {
              id: "receipts",
              label: t("response.receiptCount"),
              value: String(report.receiptCount),
            },
          ]}
        />
        <RecordFieldGroup
          title={t("widget.amounts")}
          empty={t("widget.noValue")}
          fields={[
            {
              id: "total",
              label: t("response.total"),
              value: money(report.total),
            },
            {
              id: "tax",
              label: t("response.taxAmount"),
              value: money(report.taxAmount),
            },
            {
              id: "reimbursable",
              label: t("response.reimbursableTotal"),
              value: money(report.reimbursableTotal),
            },
            {
              id: "companyPaid",
              label: t("response.companyPaidTotal"),
              value: money(report.companyPaidTotal),
            },
          ]}
        />
        {report.journalEntryNumber && (
          <RecordFieldGroup
            title={t("widget.accounting")}
            empty={t("widget.noValue")}
            fields={[
              {
                id: "entry",
                label: t("response.journalEntryNumber"),
                value: report.journalEntryNumber,
              },
              {
                id: "posted",
                label: t("response.postedAt"),
                value: report.postedAt
                  ? formatDocDate(report.postedAt, locale)
                  : null,
              },
              {
                id: "payment",
                label: t("response.paymentJournalEntryNumber"),
                value: report.paymentJournalEntryNumber,
              },
              {
                id: "paid",
                label: t("response.paidAt"),
                value: report.paidAt
                  ? formatDocDate(report.paidAt, locale)
                  : null,
              },
            ]}
          />
        )}
      </RecordFieldGroups>
      {interactive ? (
        <Div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={openEmployee}
          >
            {t("widget.openEmployee")}
          </Button>
          {report.journalEntryId && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                report.journalEntryId && openJournal(report.journalEntryId)
              }
            >
              {t("widget.openJournal")}
            </Button>
          )}
          {report.paymentJournalEntryId && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                report.paymentJournalEntryId &&
                openJournal(report.paymentJournalEntryId)
              }
            >
              {t("widget.openPayment")}
            </Button>
          )}
        </Div>
      ) : null}
    </RecordSheet>
  );

  const attachments = interactive ? (
    <RecordAttachmentsPanel
      companyId={report.companyId}
      recordType={AttachmentRecordType.EXPENSE_REPORT}
      recordId={report.id}
    />
  ) : null;

  if (recordPage) {
    return (
      <RecordFormView
        locale={locale}
        title={report.reportNumber}
        buttons={buttons}
        statusbar={statusbar}
        chatter={attachments}
      >
        {sheet}
      </RecordFormView>
    );
  }

  return (
    <WidgetShell layout="page" className="mx-auto w-full max-w-5xl gap-3">
      {interactive && navigation.canGoBack && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="self-start"
          onClick={() => navigation.pop()}
        >
          {t("widget.back")}
        </Button>
      )}
      <Div className="flex flex-col gap-2 @2xl:flex-row @2xl:items-center">
        {buttons && <Div className="flex flex-wrap gap-1.5">{buttons}</Div>}
        {statusbar}
      </Div>
      {sheet}
      {attachments}
    </WidgetShell>
  );
}
