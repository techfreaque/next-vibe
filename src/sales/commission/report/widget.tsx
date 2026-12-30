"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminReport } from "next-vibe/unified-ui/widgets/containers/admin-form/report";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function CommissionReportWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.POST>();
  const companyId = form.watch("companyId");
  const intlLocale = toIntlLocale(locale);
  const c = field.children;

  const money = (value: number, currency: string): string =>
    formatMoney(value, currency, intlLocale);
  const who = (name: string | null, id: string | null): string =>
    id === null ? t("report.unattributed") : (name ?? id);

  return (
    <AdminReport
      title={t("report.title")}
      description={t("report.description")}
      runFor={companyId}
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <DateFieldWidget fieldName="from" field={c.from} />
          <DateFieldWidget fieldName="to" field={c.to} />
        </>
      }
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "report.submit" }}
        />
      }
    >
      {data ? (
        <>
          {data.ownOnly ? (
            <ResultBanner variant="info" title={t("report.ownOnly")} />
          ) : null}
          {data.view && <SenseDashboardWidget inline />}
          <RecordTable
            label={t("fields.documents")}
            compact={
              <DetailGrid columns={1}>
                {data.documents.map((doc) => (
                  <DetailField
                    key={doc.invoiceId}
                    label={`${doc.invoiceNumber ?? doc.invoiceId} · ${who(doc.salespersonName, doc.salespersonUserId)}`}
                    value={money(doc.net, doc.currency)}
                  />
                ))}
              </DetailGrid>
            }
            columns={[
              { id: "number", label: t("fields.invoiceNumber") },
              { id: "date", label: t("fields.invoiceDate") },
              { id: "paid", label: t("fields.paidDate") },
              { id: "who", label: t("fields.salesperson") },
              { id: "source", label: t("fields.source") },
              { id: "net", label: t("fields.net"), numeric: true },
              {
                id: "commission",
                label: t("fields.commission"),
                numeric: true,
              },
            ]}
            rows={data.documents.map((doc) => ({
              id: doc.invoiceId,
              cells: {
                number: doc.isCreditNote
                  ? `${doc.invoiceNumber ?? "-"} (${t("report.creditNote")})`
                  : (doc.invoiceNumber ?? "-"),
                date: doc.invoiceDate,
                paid: doc.paidDate ?? "-",
                who: who(doc.salespersonName, doc.salespersonUserId),
                source: t(doc.source),
                net: money(doc.net, doc.currency),
                commission: money(doc.commission, doc.currency),
              },
            }))}
          />
        </>
      ) : null}
      <P className="text-xs text-muted-foreground">{t("report.howItWorks")}</P>
    </AdminReport>
  );
}
