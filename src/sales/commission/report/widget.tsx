"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CommissionBasis, PlanAction } from "../enum";
import type definition from "./definition";

export function CommissionReportWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const companyId = form.watch("companyId");
  const intlLocale = toIntlLocale(locale);
  const c = field.children;

  const money = (value: number, currency: string): string =>
    formatMoney(value, currency, intlLocale);
  const who = (name: string | null, id: string | null): string =>
    id === null ? t("report.unattributed") : (name ?? id);

  const openPlan = (salespersonUserId: string | null): void => {
    void import("../plan/definition").then((mod) =>
      navigation.push(mod.default.POST, {
        data: {
          companyId,
          salespersonUserId: salespersonUserId ?? undefined,
          action: PlanAction.SAVE,
          basis: CommissionBasis.INVOICED,
        },
      }),
    );
  };

  return (
    <AdminForm
      title={t("report.title")}
      description={t("report.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "report.submit" }}
        />
      }
      result={
        data ? (
          <>
            {data.ownOnly ? (
              <ResultBanner variant="info" title={t("report.ownOnly")} />
            ) : null}
            {data.unattributedCount > 0 ? (
              <ResultBanner
                variant="warning"
                title={t("report.unattributedNote", {
                  count: data.unattributedCount,
                })}
              />
            ) : null}
            {data.withoutPlanCount > 0 ? (
              <ResultBanner
                variant="warning"
                title={t("report.withoutPlanNote", {
                  count: data.withoutPlanCount,
                })}
              />
            ) : null}
            <DetailGrid columns={3}>
              <DetailField
                label={t("fields.reportCompanyName")}
                value={`${data.reportCompanyName} (${data.fromResponse} / ${data.toResponse})`}
              />
              {data.totalsByCurrency.map((total) => (
                <DetailField
                  key={total.currency}
                  label={`${t("fields.totals")} ${total.currency}`}
                  value={`${money(total.commission, total.currency)} / ${money(total.base, total.currency)}`}
                />
              ))}
            </DetailGrid>
            <RecordTable
              label={t("fields.salespeople")}
              empty={
                data.salespeople.length === 0
                  ? {
                      title: t("fields.salespeople"),
                      message: t("report.noSales"),
                    }
                  : undefined
              }
              compact={
                <DetailGrid columns={1}>
                  {data.salespeople.map((person) => (
                    <DetailField
                      key={`${person.salespersonUserId ?? "-"}-${person.currency}`}
                      label={who(
                        person.salespersonName,
                        person.salespersonUserId,
                      )}
                      value={money(person.commission, person.currency)}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "who", label: t("fields.salesperson") },
                {
                  id: "invoiced",
                  label: t("fields.invoicedNet"),
                  numeric: true,
                },
                {
                  id: "credited",
                  label: t("fields.creditedNet"),
                  numeric: true,
                },
                {
                  id: "base",
                  label: t("fields.commissionBase"),
                  numeric: true,
                },
                { id: "rate", label: t("fields.ratePercent"), numeric: true },
                { id: "basis", label: t("fields.basis") },
                {
                  id: "commission",
                  label: t("fields.commission"),
                  numeric: true,
                },
              ]}
              rows={data.salespeople.map((person) => ({
                id: `${person.salespersonUserId ?? "-"}-${person.currency}`,
                onOpen:
                  companyId && !data.ownOnly && person.salespersonUserId
                    ? (): void => openPlan(person.salespersonUserId)
                    : undefined,
                cells: {
                  who: who(person.salespersonName, person.salespersonUserId),
                  invoiced: `${money(person.invoicedNet, person.currency)} (${person.invoiceCount})`,
                  credited: `${money(person.creditedNet, person.currency)} (${person.creditNoteCount})`,
                  base: money(person.commissionBase, person.currency),
                  rate:
                    person.ratePercent === null
                      ? t("report.noPlan")
                      : person.planIsDefault
                        ? `${person.ratePercent} % (${t("plan.companyDefault")})`
                        : `${person.ratePercent} %`,
                  basis: person.basis ? t(person.basis) : "-",
                  commission: money(person.commission, person.currency),
                },
              }))}
            />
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
        ) : undefined
      }
    >
      <AdminFormSection title={t("report.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <DateFieldWidget fieldName="from" field={c.from} />
        <DateFieldWidget fieldName="to" field={c.to} />
      </AdminFormSection>
      <ResultBanner variant="info" title={t("report.howItWorks")} />
    </AdminForm>
  );
}
