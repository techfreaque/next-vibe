"use client";

import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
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

import { WithholdingDirection, WithholdingStatus } from "../../enum";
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
  const buttons =
    open && data.canWrite && interactive && !responseOnly ? (
      <Button
        type="button"
        size="sm"
        onClick={() => {
          void import("./remit/definition").then(({ default: endpoint }) =>
            push(endpoint.POST, {
              urlPathParams: { recordId: record.id },
              popNavigationOnSuccess: 1,
            }),
          );
        }}
      >
        {t(
          record.direction === WithholdingDirection.SUFFERED
            ? "withholdingGet.markCredited"
            : "withholdingGet.markPaid",
        )}
      </Button>
    ) : null;

  const sheet = (
    <RecordSheet>
      <RecordSheetTitle
        title={record.payeeName}
        subtitle={`${t(record.direction)} · ${t(record.incomeType)}`}
        badges={
          <StatusPill
            status={record.status}
            variant={open ? "warning" : "success"}
            label={t(record.status)}
          />
        }
      />
      <FormAlertWidget field={{}} />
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
            ...(open
              ? []
              : [
                  {
                    id: "settledOn",
                    label: t("fields.settledOn"),
                    value: record.settledOn
                      ? formatDocDate(record.settledOn, locale)
                      : null,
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
