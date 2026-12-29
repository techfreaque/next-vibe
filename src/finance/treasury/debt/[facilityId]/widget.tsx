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

import type { DebtFacilityStatus, ShownInstalmentStatus } from "../enum";
import { LeaseSummary } from "../lease-summary";
import type definition from "./definition";

const FACILITY_VARIANT: Record<
  DebtFacilityStatus,
  "info" | "success" | "muted"
> = { ACTIVE: "info", PAID_OFF: "success", CANCELLED: "muted" };

const INSTALMENT_VARIANT: Record<
  ShownInstalmentStatus,
  "info" | "success" | "muted"
> = {
  SCHEDULED: "info",
  POSTED: "success",
  SKIPPED: "muted",
  CANCELLED: "muted",
};

/** One loan or leasing contract: what is left to pay, its terms and every instalment. */
export function DebtFacilityWidget(): JSX.Element {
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
  const account = (
    id: string | null,
    label: string | null,
  ): JSX.Element | string | null =>
    interactive && id && label ? (
      <Button
        type="button"
        variant="link"
        className="h-auto justify-start whitespace-normal p-0 text-left"
        onClick={() => {
          void import("@/chart-of-accounts/ledger/[accountId]/definition").then(
            ({ default: endpoint }) =>
              push(endpoint.GET, { urlPathParams: { accountId: id } }),
          );
        }}
      >
        {label}
      </Button>
    ) : (
      label
    );
  const mayBook = interactive && data.canWrite && data.status === "ACTIVE";
  const next = data.instalments.find(({ status }) => status === "SCHEDULED");
  const bookInstalment = (instalmentId: string, dueDate: string): void => {
    void import("./post-instalment/definition").then(({ default: endpoint }) =>
      push(endpoint.POST, {
        urlPathParams: { facilityId: data.id },
        data: {
          companyId: data.companyId,
          instalmentId,
          postingDate: dueDate,
        },
      }),
    );
  };
  const openEntry = (entryId: string): void => {
    void import("@/chart-of-accounts/journal/[entryId]/get/definition").then(
      ({ default: endpoint }) =>
        push(endpoint.GET, { urlPathParams: { entryId } }),
    );
  };
  const bookButton =
    mayBook && next ? (
      <Button
        type="button"
        size="sm"
        onClick={() => bookInstalment(next.id, next.dueDate)}
      >
        {t("list.postInstalmentAction")}
      </Button>
    ) : null;

  const instalments = data.instalments.map((row) => {
    const { id, dueDate, journalEntryId, status } = row;
    return {
      ...row,
      date: formatDocDate(dueDate, locale),
      // A booked instalment opens its entry, an open one can be booked.
      onOpen:
        interactive && journalEntryId
          ? (): void => openEntry(journalEntryId)
          : mayBook && status === "SCHEDULED"
            ? (): void => bookInstalment(id, dueDate)
            : undefined,
    };
  });
  const pill = (status: ShownInstalmentStatus): JSX.Element => (
    <StatusPill
      status={status}
      variant={INSTALMENT_VARIANT[status]}
      label={t(`instalmentStatus.${status}`)}
    />
  );

  const sheet = (
    <RecordSheet>
      <RecordSheetTitle
        title={data.name}
        subtitle={`${data.facilityNumber} · ${t(`facilityType.${data.facilityType}`)} · ${data.lenderName}`}
        badges={
          <StatusPill
            status={data.status}
            variant={FACILITY_VARIANT[data.status]}
            label={t(`facilityStatus.${data.status}`)}
          />
        }
      />
      <FormAlertWidget field={{}} />
      <RecordFieldGroups>
        <RecordFieldGroup
          fields={[
            {
              id: "principal",
              label: t("list.remainingPrincipal"),
              value: money(data.remainingPrincipal),
            },
            {
              id: "interest",
              label: t("list.remainingInterest"),
              value: money(data.remainingInterest),
            },
            {
              id: "payments",
              label: t("list.totalScheduledOutflow"),
              value: money(data.remainingPayments),
            },
            {
              id: "booked",
              label: t("list.booked"),
              value: t("list.progress", {
                posted: String(data.postedCount),
                total: String(data.instalments.length),
              }),
            },
            {
              id: "liability",
              label: t("fields.liabilityAccountId"),
              value: account(data.liabilityAccountId, data.liabilityAccount),
            },
            {
              id: "interestAccount",
              label: t("fields.interestExpenseAccountId"),
              value: account(
                data.interestExpenseAccountId,
                data.interestExpenseAccount,
              ),
            },
            {
              id: "cash",
              label: t("fields.cashAccountId"),
              value: account(data.cashAccountId, data.cashAccount),
            },
          ]}
        />
        <RecordFieldGroup
          fields={[
            {
              id: "amount",
              label: t("fields.principalAmount"),
              value: money(data.principalAmount),
            },
            {
              id: "rate",
              label: t("fields.annualInterestRatePercent"),
              value: Number(data.annualInterestRatePercent).toLocaleString(
                locale,
              ),
            },
            {
              id: "start",
              label: t("fields.startDate"),
              value: formatDocDate(data.startDate, locale),
            },
            {
              id: "months",
              label: t("fields.termMonths"),
              value: String(data.termMonths),
            },
            {
              id: "residual",
              label: t("fields.residualValue"),
              value: money(data.residualValue),
            },
            {
              id: "method",
              label: t("fields.amortizationMethod"),
              value: t(`amortizationMethod.${data.amortizationMethod}`),
            },
            {
              id: "days",
              label: t("fields.dayCountBasis"),
              value: t(`dayCountBasis.${data.dayCountBasis}`),
            },
          ]}
        />
      </RecordFieldGroups>
      {data.leaseSummary ? (
        <LeaseSummary summary={data.leaseSummary} currency={data.currency} />
      ) : null}
      <Div className="flex min-w-0 flex-col gap-2">
        <P className="text-base font-semibold">{t("list.instalmentsTitle")}</P>
        <RecordTable
          label={t("list.instalmentsTitle")}
          compact={instalments.map((row) => (
            <RecordCompactRow
              key={row.id}
              title={row.date}
              amount={money(row.totalPayment)}
              onOpen={row.onOpen}
              details={
                <>
                  {pill(row.status)}
                  <Span>
                    {`${t("fields.closingBalance")}: ${money(row.closingBalance)}`}
                  </Span>
                  {row.journalEntryNumber ? (
                    <Span>{row.journalEntryNumber}</Span>
                  ) : null}
                </>
              }
            />
          ))}
          columns={[
            { id: "number", label: t("fields.instalmentNumber") },
            { id: "date", label: t("fields.dueDate") },
            {
              id: "principal",
              label: t("fields.principalPayment"),
              numeric: true,
            },
            {
              id: "interest",
              label: t("fields.interestPayment"),
              numeric: true,
            },
            { id: "total", label: t("fields.totalPayment"), numeric: true },
            { id: "after", label: t("fields.closingBalance"), numeric: true },
            { id: "status", label: t("fields.status") },
            { id: "entry", label: t("fields.journalEntryNumber") },
          ]}
          rows={instalments.map((row) => ({
            id: row.id,
            onOpen: row.onOpen,
            cells: {
              number: String(row.instalmentNumber),
              date: row.date,
              principal: money(row.principalPayment),
              interest: money(row.interestPayment),
              total: money(row.totalPayment),
              after: money(row.closingBalance),
              status: pill(row.status),
              entry: row.journalEntryNumber ?? "",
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
        title={data.facilityNumber}
        buttons={bookButton}
      >
        {sheet}
      </RecordFormView>
    );
  }
  return (
    <WidgetShell layout="page" className="mx-auto w-full max-w-5xl gap-3">
      {bookButton ? <Div className="flex">{bookButton}</Div> : null}
      {sheet}
    </WidgetShell>
  );
}
