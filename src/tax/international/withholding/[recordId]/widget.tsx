"use client";

import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
  formatPercent,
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
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import {
  WithholdingBasis,
  WithholdingDirection,
  WithholdingStatus,
} from "../../enum";
import type definition from "./definition";

/** One payment with the tax kept back, its due date and what became of it. */
export function WithholdingRecordWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const recordPage = useRecordPage();
  const record = data?.record;

  if (!record) {
    return (
      <WidgetShell layout="page">
        <FormAlertWidget field={{}} />
        <LoadingBlock />
      </WidgetShell>
    );
  }

  const money = (cents: number): string =>
    formatMoney(cents / 100, record.currency, locale);
  const open = record.status === WithholdingStatus.OPEN;
  const counterEntry = record.reversesRecordId !== null;
  const canChange = data.canWrite && interactive && !responseOnly;
  const openRecord = (recordId: string): void => {
    void import("./definition").then(({ default: endpoint }) =>
      push(endpoint.GET, { urlPathParams: { recordId } }),
    );
  };
  const settle = (): void => {
    void import("./remit/definition").then(({ default: endpoint }) =>
      push(endpoint.POST, {
        urlPathParams: { recordId: record.id },
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const correct = (): void => {
    const rate = record.appliedRatePpm / 10_000;
    void import("../create/definition").then(({ default: endpoint }) =>
      push(endpoint.POST, {
        data: {
          companyId: data.companyId,
          correctsRecordId: record.id,
          direction: record.direction,
          payeeName: record.payeeName,
          counterpartyCountry: record.counterpartyCountry,
          incomeType: record.incomeType,
          paymentDate: new Date(record.paymentDate),
          gross: record.grossCents / 100,
          currency: record.currency,
          treatyRatePercent:
            record.basis === WithholdingBasis.TREATY ? rate : undefined,
          manualRatePercent:
            record.basis === WithholdingBasis.MANUAL ? rate : undefined,
          exempt: record.basis === WithholdingBasis.EXEMPT,
          nonCooperative: data.nonCooperative,
          certificateRef: record.certificateRef ?? undefined,
        },
      }),
    );
  };
  const reverse = (): void => {
    void import("./reverse/definition").then(({ default: endpoint }) =>
      push(endpoint.POST, {
        urlPathParams: { recordId: record.id },
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const buttons = canChange ? (
    <>
      {open ? (
        <Button type="button" size="sm" onClick={settle}>
          {t(
            counterEntry
              ? "withholdingGet.markOffset"
              : record.direction === WithholdingDirection.SUFFERED
                ? "withholdingGet.markCredited"
                : "withholdingGet.markPaid",
          )}
        </Button>
      ) : null}
      {!counterEntry && !record.reversedOn ? (
        <>
          <Button type="button" size="sm" variant="outline" onClick={correct}>
            {t("withholdingGet.correct")}
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={reverse}>
            {t("withholdingGet.reverse")}
          </Button>
        </>
      ) : null}
    </>
  ) : null;
  const related = [
    { label: t("withholdingGet.originalEntry"), id: record.reversesRecordId },
    { label: t("withholdingGet.replacedEntry"), id: record.correctsRecordId },
    {
      label: t("withholdingGet.openCounterEntry"),
      id: data.counterRecordId,
    },
    { label: t("withholdingGet.correctedEntry"), id: data.correctedRecordId },
  ].filter((entry) => entry.id !== null);

  const sheet = (
    <RecordSheet>
      <RecordSheetTitle
        title={record.payeeName}
        subtitle={`${t(record.direction)} · ${t(record.incomeType)}`}
        badges={
          <StatusPill
            status={record.status}
            variant={
              open
                ? "warning"
                : record.status === WithholdingStatus.CANCELLED
                  ? "cancelled"
                  : "success"
            }
            label={t(record.status)}
          />
        }
      />
      <FormAlertWidget field={{}} />
      {record.reversedOn ? (
        <ResultBanner
          variant="warning"
          title={t("withholdingGet.reversedOn", {
            date: formatDocDate(record.reversedOn, locale),
          })}
          message={record.reversalReason ?? undefined}
        />
      ) : null}
      {counterEntry ? (
        <ResultBanner
          variant="info"
          title={t("withholdingGet.counterEntry")}
          message={t("withholdingGet.counterEntryHelp")}
        />
      ) : null}
      {related.length > 0 && interactive ? (
        <Div className="flex flex-wrap gap-2">
          {related.map(({ id, label }) => (
            <Button
              key={label}
              type="button"
              size="sm"
              variant="outline"
              onClick={() => id && openRecord(id)}
            >
              {label}
            </Button>
          ))}
        </Div>
      ) : null}
      <RecordFieldGroups>
        <RecordFieldGroup
          fields={[
            {
              id: "gross",
              label: t("fields.gross"),
              value: money(record.grossCents),
            },
            {
              id: "rate",
              label: t("fields.appliedRate"),
              value: `${formatPercent(record.appliedRatePpm / 1_000_000, locale, 3)} · ${t(record.basis)}`,
            },
            {
              id: "withheld",
              label: t("fields.withheld"),
              value: money(record.withheldCents),
            },
            {
              id: "net",
              label: t("fields.netPaid"),
              value: money(record.netCents),
            },
          ]}
        />
        <RecordFieldGroup
          fields={[
            {
              id: "paymentDate",
              label: t("fields.paymentDate"),
              value: formatDocDate(record.paymentDate, locale),
            },
            {
              id: "dueDate",
              label: t("fields.dueDate"),
              value: record.dueDate
                ? formatDocDate(record.dueDate, locale)
                : null,
            },
            {
              id: "country",
              label: t("fields.counterpartyCountry"),
              value: formatCountryDisplayName(
                record.counterpartyCountry,
                locale,
              ),
            },
            {
              id: "certificate",
              label: t("fields.certificateRef"),
              value: record.certificateRef,
            },
            ...(record.settledOn === null
              ? []
              : [
                  {
                    id: "settledOn",
                    label: t("fields.settledOn"),
                    value: formatDocDate(record.settledOn, locale),
                  },
                  {
                    id: "settlementRef",
                    label: t("fields.settlementRef"),
                    value: record.settlementRef,
                  },
                ]),
          ]}
        />
      </RecordFieldGroups>
    </RecordSheet>
  );

  if (recordPage) {
    return (
      <RecordFormView
        locale={locale}
        title={record.payeeName}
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
