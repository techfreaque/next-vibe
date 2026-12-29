"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatDocMonth,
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
import { RecordCompactRow } from "next-vibe/unified-ui/templates/record/compact-row";
import {
  RecordFieldGroup,
  RecordFieldGroups,
  RecordFormView,
  RecordSheet,
  RecordSheetTitle,
} from "next-vibe/unified-ui/templates/record/form-view";
import { useRecordPage } from "next-vibe/unified-ui/templates/record/page-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type { AccrualInstallmentStatus, AccrualScheduleStatus } from "../enum";
import type definition from "./definition";

const SCHEDULE_VARIANT: Record<
  AccrualScheduleStatus,
  "info" | "success" | "muted"
> = {
  ACTIVE: "info",
  COMPLETED: "success",
  PAUSED: "muted",
  CANCELLED: "muted",
};

const MONTH_VARIANT: Record<
  AccrualInstallmentStatus,
  "info" | "success" | "muted" | "danger"
> = {
  PENDING: "info",
  POSTED: "success",
  SKIPPED: "muted",
  FAILED: "danger",
};

/** One amount spread over months: its accounts and what each month booked. */
export function AccrualScheduleWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const recordPage = useRecordPage();

  if (!data?.id) {
    return (
      <WidgetShell layout="page">
        <FormAlertWidget field={{}} />
        <LoadingBlock />
      </WidgetShell>
    );
  }

  const money = (amount: string): string =>
    formatMoney(amount, data.currency, locale);
  const openAccount = (accountId: string): void => {
    void import("../../../ledger/[accountId]/definition").then(
      ({ default: endpoint }) =>
        push(endpoint.GET, { urlPathParams: { accountId } }),
    );
  };
  const openEntry = (entryId: string | null): (() => void) | undefined =>
    interactive && entryId
      ? (): void => {
          void import("../../[entryId]/get/definition").then(
            ({ default: endpoint }) =>
              push(endpoint.GET, { urlPathParams: { entryId } }),
          );
        }
      : undefined;
  const account = (id: string, label: string): JSX.Element | string =>
    interactive ? (
      <Button
        type="button"
        variant="link"
        className="h-auto justify-start whitespace-normal p-0 text-left"
        onClick={() => openAccount(id)}
      >
        {label}
      </Button>
    ) : (
      label
    );
  const runButton =
    interactive && data.canWrite && data.status === "ACTIVE" ? (
      <Button
        type="button"
        size="sm"
        onClick={() => {
          void import("../run/definition").then(({ default: endpoint }) =>
            push(endpoint.POST, {
              data: {
                companyId: data.companyId,
                scheduleId: data.id,
                dryRun: true,
              },
            }),
          );
        }}
      >
        {t("list.runDueAction")}
      </Button>
    ) : null;

  const months = data.installments.map((month) => ({
    ...month,
    name: formatDocMonth(month.periodMonth, locale),
    onOpen: openEntry(month.journalEntryId),
  }));
  const pill = (status: AccrualInstallmentStatus): JSX.Element => (
    <StatusPill
      status={status}
      variant={MONTH_VARIANT[status]}
      label={t(`installmentStatus.${status}`)}
    />
  );

  const sheet = (
    <RecordSheet>
      <RecordSheetTitle
        title={data.name}
        subtitle={`${data.scheduleNumber} · ${t(`kind.${data.kind}`)}`}
        badges={
          <StatusPill
            status={data.status}
            variant={SCHEDULE_VARIANT[data.status]}
            label={t(`scheduleStatus.${data.status}`)}
          />
        }
      />
      <FormAlertWidget field={{}} />
      <RecordFieldGroups>
        <RecordFieldGroup
          fields={[
            {
              id: "total",
              label: t("fields.totalAmount"),
              value: money(data.totalAmount),
            },
            {
              id: "posted",
              label: t("fields.postedAmount"),
              value: `${money(data.postedAmount)} · ${t("list.progress", {
                posted: String(data.postedCount),
                total: String(data.installmentCount),
              })}`,
            },
            {
              id: "remaining",
              label: t("fields.remainingAmount"),
              value: money(data.remainingAmount),
            },
            {
              id: "autoPost",
              label: t("fields.autoPost"),
              value: data.autoPost
                ? t("list.autoPostOn")
                : t("list.autoPostOff"),
            },
          ]}
        />
        <RecordFieldGroup
          fields={[
            {
              id: "debit",
              label: t("fields.debitAccountId"),
              value: account(data.debitAccountId, data.debitAccount),
            },
            {
              id: "credit",
              label: t("fields.creditAccountId"),
              value: account(data.creditAccountId, data.creditAccount),
            },
            {
              id: "evidence",
              label: t("fields.evidenceReference"),
              value: data.evidenceReference,
            },
            {
              id: "description",
              label: t("fields.description"),
              value: data.description,
            },
          ]}
        />
      </RecordFieldGroups>
      <Div className="flex min-w-0 flex-col gap-2">
        <P className="text-base font-semibold">{t("list.installmentsTitle")}</P>
        <RecordTable
          label={t("list.installmentsTitle")}
          compact={months.map((month) => (
            <RecordCompactRow
              key={month.id}
              title={month.name}
              amount={money(month.amount)}
              onOpen={month.onOpen}
              details={
                <>
                  {pill(month.status)}
                  <Span>{formatDocDate(month.postingDate, locale)}</Span>
                  {month.journalEntryNumber ? (
                    <Span>{month.journalEntryNumber}</Span>
                  ) : null}
                  {month.lastError ? <Span>{month.lastError}</Span> : null}
                </>
              }
            />
          ))}
          columns={[
            { id: "month", label: t("fields.periodMonth") },
            { id: "date", label: t("fields.postingDate") },
            { id: "status", label: t("fields.status") },
            { id: "entry", label: t("fields.journalEntryNumber") },
            { id: "amount", label: t("fields.amount"), numeric: true },
          ]}
          rows={months.map((month) => ({
            id: month.id,
            onOpen: month.onOpen,
            cells: {
              month: month.name,
              date: formatDocDate(month.postingDate, locale),
              status: pill(month.status),
              entry: month.journalEntryNumber ?? month.lastError ?? "",
              amount: money(month.amount),
            },
          }))}
        />
      </Div>
    </RecordSheet>
  );

  if (recordPage) {
    return (
      <RecordFormView
        locale={locale}
        title={data.scheduleNumber}
        buttons={runButton}
      >
        {sheet}
      </RecordFormView>
    );
  }
  return (
    <WidgetShell layout="page" className="mx-auto w-full max-w-5xl gap-3">
      {runButton}
      {sheet}
    </WidgetShell>
  );
}
