"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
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
import type { JSX } from "react";

import { RecordAttachmentsPanel } from "@/documents/attachment/list/widget";
import { AttachmentRecordType } from "@/documents/enum";

import { ExpenseReportStatus } from "../../../enum";
import {
  ExpenseApprovalHandoff,
  ExpenseStatusPill,
} from "../../../shared/widget-parts";
import type definition from "./definition";
import type { ExpenseReportGetResponseOutput } from "./definition";

type Line = ExpenseReportGetResponseOutput["lines"][number];

const lineNote = (line: Line): string =>
  [line.merchant, line.dimensionName].filter(Boolean).join(" · ");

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

  const { trip } = report;
  const openTrip = (orderId: string): void => {
    void import("@/expenses/travel/orders/[orderId]/get/definition").then(
      (def) => navigation.push(def.default.GET, { urlPathParams: { orderId } }),
    );
  };
  const lineText = (line: Line): string =>
    line.allowance ? t(`trip.${line.allowance}`) : line.description;

  const missingReceipt = report.receiptsRequired && report.receiptCount === 0;
  // Receipts of a trip wait for its allowances: they are sent in together.
  const waitsForTrip = report.canSubmit && trip !== null && !trip.settled;
  const mainAction =
    report.canEdit && report.lines.length === 0
      ? "lineAdd"
      : report.canSubmit && !missingReceipt && !waitsForTrip
        ? "submit"
        : report.canDecide
          ? "approve"
          : undefined;
  const primary =
    interactive && mainAction ? (
      <Button type="button" size="sm" onClick={() => run(mainAction)}>
        {t(
          mainAction === "lineAdd" ? "widget.addLine" : `widget.${mainAction}`,
        )}
      </Button>
    ) : null;
  const moreActions: { action: Action; label: string }[] = [];
  if (waitsForTrip && !missingReceipt && report.lines.length > 0) {
    moreActions.push({ action: "submit", label: t("widget.submit") });
  }
  if (report.canDecide) {
    moreActions.push({ action: "refuse", label: t("widget.refuse") });
  }
  if (report.canPost) {
    moreActions.push({ action: "post", label: t("widget.post") });
  }
  if (report.canReimburse) {
    moreActions.push({
      action: "reimburse",
      label: t(report.paidAt ? "repayment.book" : "widget.reimburse"),
    });
  }
  if (report.canEdit) {
    if (mainAction !== "lineAdd") {
      moreActions.push({ action: "lineAdd", label: t("widget.addLine") });
    }
    moreActions.push({ action: "update", label: t("widget.edit") });
  }
  if (report.canCancel) {
    moreActions.push({ action: "cancel", label: t("widget.cancel") });
  }
  const menu =
    interactive && moreActions.length > 0 ? (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" size="sm" variant="outline">
            {t("create.widget.more")}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {moreActions.map(({ action, label }) => (
            <DropdownMenuItem key={action} onSelect={() => run(action)}>
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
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
  const visibleStatus = report.paidAt
    ? ExpenseReportStatus.PAID
    : report.status;
  const statusbar = (
    <RecordStatusbar
      locale={locale}
      options={stages.map((value) => ({ value, label: t(value) }))}
      value={visibleStatus}
      onSelect={(value) => {
        const action = stageActions[value];
        if (action) {
          run(action);
        }
      }}
      canSelect={(value) => stageActions[value] !== undefined}
    />
  );

  const removeButton = (line: Line): JSX.Element | null =>
    interactive && report.canEdit ? (
      <Button
        type="button"
        variant="link"
        size="sm"
        className="h-auto self-start p-0 text-destructive"
        onClick={() => removeLine(line.id)}
      >
        {t("widget.removeLine")}
      </Button>
    ) : null;
  const lineTable =
    report.lines.length === 0 ? (
      <EmptyBlock title={t("widget.noLines")} />
    ) : (
      <RecordTable
        label={t("widget.colDescription")}
        columns={[
          { id: "date", label: t("widget.colDate") },
          { id: "description", label: t("widget.colDescription") },
          { id: "account", label: t("widget.colAccount") },
          { id: "paidBy", label: t("widget.colPaidBy") },
          { id: "tax", label: t("widget.colTax"), numeric: true },
          { id: "amount", label: t("widget.colAmount"), numeric: true },
        ]}
        rows={report.lines.map((line) => ({
          id: line.id,
          cells: {
            date: formatDocDate(line.expenseDate, locale),
            description: (
              <Div className="flex min-w-0 flex-col gap-0.5">
                <Span className="wrap-anywhere">{lineText(line)}</Span>
                {lineNote(line) ? (
                  <Span className="text-xs text-muted-foreground">
                    {lineNote(line)}
                  </Span>
                ) : null}
                {removeButton(line)}
              </Div>
            ),
            account: line.accountName ?? t("widget.noValue"),
            paidBy: t(line.paidBy),
            tax: `${money(line.taxAmount)} (${line.taxRate} %)`,
            amount: money(line.amount),
          },
        }))}
        compact={
          <Div className="divide-y rounded-lg border">
            {report.lines.map((line) => (
              <Div key={line.id} className="flex flex-col gap-1 p-3 text-sm">
                <Div className="flex items-start justify-between gap-3">
                  <Span className="min-w-0 font-medium wrap-anywhere">
                    {lineText(line)}
                  </Span>
                  <Span className="shrink-0 font-medium tabular-nums">
                    {money(line.amount)}
                  </Span>
                </Div>
                <Span className="text-xs text-muted-foreground">
                  {[
                    formatDocDate(line.expenseDate, locale),
                    lineNote(line),
                    t(line.paidBy),
                    line.accountName,
                    `${t("widget.colTax")} ${money(line.taxAmount)} (${line.taxRate} %)`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </Span>
                {removeButton(line)}
              </Div>
            ))}
          </Div>
        }
      />
    );

  const sheet = (
    <RecordSheet>
      <RecordSheetTitle
        title={report.title}
        subtitle={`${report.employeeName} · ${report.reportNumber}`}
        badges={<ExpenseStatusPill status={visibleStatus} />}
      />
      {trip ? (
        <ResultBanner
          variant="info"
          title={t("trip.belongs", { destination: trip.destination })}
          message={waitsForTrip ? t("trip.sentTogether") : undefined}
        >
          {interactive && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => openTrip(trip.id)}
            >
              {t("trip.open")}
            </Button>
          )}
        </ResultBanner>
      ) : null}
      {report.status === ExpenseReportStatus.SUBMITTED && !report.canDecide && (
        <ExpenseApprovalHandoff report={report} />
      )}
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
              id: "net",
              label: t("response.netAmount"),
              value: money(report.netAmount),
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
        title={report.title}
        primary={primary}
        menu={menu}
        statusbar={statusbar}
        chatter={attachments}
      >
        {sheet}
      </RecordFormView>
    );
  }

  return (
    <WidgetShell layout="page" className="mx-auto w-full max-w-5xl gap-3">
      {isInteractive && navigation.canGoBack && (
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
        {(primary || menu) && (
          <Div className="flex flex-wrap gap-1.5">
            {primary}
            {menu}
          </Div>
        )}
        {statusbar}
      </Div>
      {sheet}
      {attachments}
    </WidgetShell>
  );
}
