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

import type { ProvisionEventType, ProvisionStatus } from "../enum";
import { parseAmountToCents, todayIsoDate } from "../model";
import type definition from "./definition";

const STATUS_VARIANT: Record<ProvisionStatus, "info" | "success" | "warning"> =
  {
    DRAFT: "warning",
    POSTED: "info",
    PARTIALLY_RELEASED: "info",
    RELEASED: "success",
    UTILIZED: "success",
  };

/** One provision: what was set aside, why, and what happened to it since. */
export function ProvisionWidget(): JSX.Element {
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
    void import("../../ledger/[accountId]/definition").then(
      ({ default: endpoint }) =>
        push(endpoint.GET, { urlPathParams: { accountId } }),
    );
  };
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
  const openAction = (eventType: ProvisionEventType, amount?: string): void => {
    const cents = amount ? parseAmountToCents(Number(amount)) : null;
    void import("./action/definition").then(({ default: endpoint }) =>
      push(endpoint.POST, {
        urlPathParams: { provisionId: data.id },
        data: {
          companyId: data.companyId,
          eventType,
          eventDate: todayIsoDate(),
          ...(cents === null ? {} : { amountCents: cents }),
          idempotencyKey: `${eventType.toLowerCase()}-${data.id}-${Date.now().toString(36)}`,
        },
      }),
    );
  };
  const active =
    data.status === "POSTED" || data.status === "PARTIALLY_RELEASED";
  const buttons =
    interactive && data.canWrite && (active || data.status === "DRAFT") ? (
      <>
        {data.status === "DRAFT" ? (
          <Button
            type="button"
            size="sm"
            onClick={() => openAction("POST", data.originalAmount)}
          >
            {t("list.actionPost")}
          </Button>
        ) : (
          <>
            <Button
              type="button"
              size="sm"
              onClick={() => openAction("UTILIZE", data.remainingAmount)}
            >
              {t("list.actionUtilize")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => openAction("INCREASE")}
            >
              {t("list.actionIncrease")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => openAction("RELEASE", data.remainingAmount)}
            >
              {t("list.actionRelease")}
            </Button>
          </>
        )}
      </>
    ) : null;

  const events = data.events.map((event) => ({
    ...event,
    name: t(`eventType.${event.eventType}`),
    date: formatDocDate(event.eventDate, locale),
    onOpen: interactive
      ? (): void => {
          void import("../../journal/[entryId]/get/definition").then(
            ({ default: endpoint }) =>
              push(endpoint.GET, {
                urlPathParams: { entryId: event.journalEntryId },
              }),
          );
        }
      : undefined,
  }));

  const sheet = (
    <RecordSheet>
      <RecordSheetTitle
        title={data.title}
        subtitle={`${data.provisionNumber} · ${t(`kind.${data.kind}`)}`}
        badges={
          <StatusPill
            status={data.status}
            variant={STATUS_VARIANT[data.status]}
            label={t(`status.${data.status}`)}
          />
        }
      />
      <FormAlertWidget field={{}} />
      <RecordFieldGroups>
        <RecordFieldGroup
          fields={[
            {
              id: "original",
              label: t("fields.originalAmount"),
              value: money(data.originalAmount),
            },
            {
              id: "used",
              label: t("fields.utilizedAmount"),
              value: money(data.utilizedAmount),
            },
            {
              id: "released",
              label: t("fields.releasedAmount"),
              value: money(data.releasedAmount),
            },
            {
              id: "remaining",
              label: t("fields.remainingAmount"),
              value: money(data.remainingAmount),
            },
            {
              id: "effectiveDate",
              label:
                data.status === "DRAFT"
                  ? t("fields.effectiveDate")
                  : t("list.effectiveDateLabel"),
              value: formatDocDate(data.effectiveDate, locale),
            },
            {
              id: "reviewDate",
              label: t("fields.reviewDate"),
              value: data.reviewDate
                ? formatDocDate(data.reviewDate, locale)
                : null,
            },
          ]}
        />
        <RecordFieldGroup
          fields={[
            {
              id: "basis",
              label: t("fields.basisSummary"),
              value: data.basisSummary,
            },
            {
              id: "counterparty",
              label: t("fields.counterpartyName"),
              value: data.counterpartyName,
            },
            {
              id: "document",
              label: t("fields.sourceDocumentRef"),
              value: data.sourceDocumentRef,
            },
            {
              id: "expense",
              label: t("fields.expenseAccountId"),
              value: account(data.expenseAccountId, data.expenseAccount),
            },
            {
              id: "provision",
              label: t("fields.provisionAccountId"),
              value: account(data.provisionAccountId, data.provisionAccount),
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
        <P className="text-base font-semibold">
          {t("list.eventsHistoryTitle")}
        </P>
        {events.length === 0 ? (
          <P className="text-sm text-muted-foreground">{t("list.noEvents")}</P>
        ) : (
          <RecordTable
            label={t("list.eventsHistoryTitle")}
            compact={events.map((event) => (
              <RecordCompactRow
                key={event.id}
                title={event.name}
                amount={money(event.amount)}
                onOpen={event.onOpen}
                details={
                  <>
                    <Span>{event.date}</Span>
                    <Span>{event.journalEntryNumber}</Span>
                    {event.counterAccount ? (
                      <Span>{event.counterAccount}</Span>
                    ) : null}
                    {event.notes ? <Span>{event.notes}</Span> : null}
                  </>
                }
              />
            ))}
            columns={[
              { id: "event", label: t("fields.eventType") },
              { id: "date", label: t("fields.eventDate") },
              { id: "account", label: t("fields.counterAccountId") },
              { id: "entry", label: t("fields.journalEntryNumber") },
              { id: "notes", label: t("fields.notes") },
              { id: "amount", label: t("fields.amount"), numeric: true },
            ]}
            rows={events.map((event) => ({
              id: event.id,
              onOpen: event.onOpen,
              cells: {
                event: event.name,
                date: event.date,
                account: event.counterAccount ?? "",
                entry: event.journalEntryNumber,
                notes: event.notes ?? "",
                amount: money(event.amount),
              },
            }))}
          />
        )}
      </Div>
    </RecordSheet>
  );

  if (recordPage) {
    return (
      <RecordFormView
        locale={locale}
        title={data.provisionNumber}
        buttons={buttons}
      >
        {sheet}
      </RecordFormView>
    );
  }
  return (
    <WidgetShell layout="page" className="mx-auto w-full max-w-5xl gap-3">
      {buttons ? <Div className="flex flex-wrap gap-2">{buttons}</Div> : null}
      {sheet}
    </WidgetShell>
  );
}
