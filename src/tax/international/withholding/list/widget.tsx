"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminReport } from "next-vibe/unified-ui/widgets/containers/admin-form/report";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { useCurrentYear } from "../../../advanced/use-current-year";
import { WithholdingStatus } from "../../enum";
import type definition from "./definition";

type WithholdingRow = NonNullable<
  typeof definition.GET.types.ResponseOutput
>["records"][number];

export function WithholdingListWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const { push } = useWidgetNavigation();
  const c = field.children;
  const form = useWidgetForm<typeof definition.GET>();
  const [companyId, year] = form.watch(["companyId", "year"]);
  useCurrentYear("year");
  const records = data?.records ?? [];
  const money = (cents: number, currency: string): string =>
    formatMoney(cents / 100, currency, intlLocale);
  const totals = (
    items: readonly { currency: string; amountCents: number }[],
  ): string =>
    items.length === 0
      ? "-"
      : items.map((item) => money(item.amountCents, item.currency)).join(", ");

  const openCreate = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../create/definition");
      push(def.default.POST, {});
    })();
  };
  const openRemit = (recordId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[recordId]/remit/definition");
      push(def.default.POST, { urlPathParams: { recordId } });
    })();
  };

  const renderDetails = (record: WithholdingRow): JSX.Element => (
    <DetailGrid columns={2}>
      <DetailField label={t("fields.basis")} value={t(record.basis)} />
      <DetailField
        label={t("fields.gross")}
        value={money(record.grossCents, record.currency)}
      />
      <DetailField
        label={t("fields.netPaid")}
        value={money(record.netCents, record.currency)}
      />
      <DetailField
        label={t("fields.dueDate")}
        value={record.dueDate ? formatDocDate(record.dueDate, locale) : "-"}
      />
      <DetailField
        label={t("fields.certificateRef")}
        value={record.certificateRef ?? "-"}
      />
      {record.status === WithholdingStatus.OPEN ? (
        <Button size="sm" onClick={() => openRemit(record.id)}>
          {t("withholdingRemit.titleShort")}
        </Button>
      ) : (
        <DetailField
          label={t("fields.settledOn")}
          value={`${record.settledOn ? formatDocDate(record.settledOn, locale) : "-"} ${record.settlementRef ?? ""}`}
        />
      )}
    </DetailGrid>
  );

  return (
    <AdminReport
      title={t("withholdingList.title")}
      description={t("withholdingList.description")}
      runFor={year ? companyId : undefined}
      actions={
        <Button type="button" onClick={openCreate}>
          {t("withholdingList.add")}
        </Button>
      }
      submit={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "withholdingList.show" }}
        />
      }
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <IntFieldWidget
            fieldName="year"
            field={withValue(c.year, undefined, null)}
          />
        </>
      }
    >
      {data ? (
        <>
          <DetailGrid columns={2}>
            <DetailField
              label={t("fields.toRemit")}
              value={totals(data.toRemit)}
            />
            <DetailField
              label={t("fields.remitted")}
              value={totals(data.remitted)}
            />
            <DetailField
              label={t("fields.creditable")}
              value={totals(data.creditable)}
            />
          </DetailGrid>
          <RecordTable
            label={t("fields.records")}
            empty={{
              title: t("withholdingList.empty"),
              message: t("withholdingCreate.description"),
            }}
            compact={
              <DetailGrid columns={1}>
                {records.map((record) => (
                  <DetailField
                    key={record.id}
                    label={`${formatDocDate(record.paymentDate, locale)} ${record.payeeName}`}
                    value={`${money(record.withheldCents, record.currency)} · ${t(record.status)}`}
                  />
                ))}
              </DetailGrid>
            }
            columns={[
              { id: "date", label: t("fields.paymentDate") },
              { id: "payee", label: t("fields.payeeName") },
              { id: "type", label: t("fields.incomeType") },
              { id: "rate", label: t("fields.appliedRate"), numeric: true },
              { id: "withheld", label: t("fields.withheld"), numeric: true },
              { id: "status", label: t("fields.status") },
            ]}
            rows={records.map((record) => ({
              id: record.id,
              cells: {
                date: formatDocDate(record.paymentDate, locale),
                payee: `${record.payeeName} (${record.counterpartyCountry})`,
                type: `${t(record.incomeType)} · ${t(record.direction)}`,
                rate: `${(record.appliedRatePpm / 10_000).toFixed(3)} %`,
                withheld: money(record.withheldCents, record.currency),
                status: t(record.status),
              },
              expanded: renderDetails(record),
            }))}
          />
        </>
      ) : null}
    </AdminReport>
  );
}
