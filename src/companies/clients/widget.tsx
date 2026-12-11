"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Badge } from "next-vibe/ui/components/badge";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CompanyMemberRole } from "@/companies/enum";

import type definition from "./definition";
import type { ClientOverviewRow } from "./definition";

const ROLE_KEYS = {
  [CompanyMemberRole.OWNER]: "roles.owner",
  [CompanyMemberRole.ADMIN]: "roles.admin",
  [CompanyMemberRole.ACCOUNTANT]: "roles.accountant",
  [CompanyMemberRole.MEMBER]: "roles.member",
  [CompanyMemberRole.VIEWER]: "roles.viewer",
} as const;

function toBook(row: ClientOverviewRow): number {
  return row.documentsToReview + row.bankLinesToBook + row.draftJournalEntries;
}

/** Company name with the user's role in it (keeps JSX out of cell objects). */
function companyCell(name: string, role: string): JSX.Element {
  return (
    <Div className="flex flex-wrap items-center gap-2">
      <Span>{name}</Span>
      <Badge variant="outline">{role}</Badge>
    </Div>
  );
}

export function ClientOverviewWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const { push } = useWidgetNavigation();
  const c = field.children;

  const openCompany = (companyId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../attention/definition");
      push(def.default.GET, { data: { companyId } });
    })();
  };
  const withAmount = (value: ClientOverviewRow["overdueInvoices"]): string =>
    value.count === 0
      ? "0"
      : value.amount !== null && value.currency
        ? `${value.count} · ${formatMoney(value.amount, value.currency, intlLocale)}`
        : String(value.count);
  const closeState = (row: ClientOverviewRow): string =>
    row.periodsToClose > 0
      ? t("close.open", { count: row.periodsToClose })
      : row.lastClosedPeriod
        ? t("close.closedThrough", { period: row.lastClosedPeriod.name })
        : t("close.none");
  const tax = (row: ClientOverviewRow): string =>
    row.taxFilingsDue === 0
      ? t("tax.none")
      : row.nextTaxDueDate
        ? t("tax.due", { count: row.taxFilingsDue, date: row.nextTaxDueDate })
        : t("tax.count", { count: row.taxFilingsDue });

  return (
    <AdminForm
      width="wide"
      title={t("get.title")}
      description={t("get.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "get.show" }}
        />
      }
      result={
        data ? (
          <Div className="flex flex-col gap-4">
            <MetricGrid columns={4}>
              <MetricCard
                label={t("totals.companies")}
                value={data.totals.companies}
                description={t("totals.withOpenItems", {
                  count: data.totals.withOpenItems,
                })}
              />
              <MetricCard
                label={t("totals.taxFilingsDue")}
                value={data.totals.taxFilingsDue}
                variant={data.totals.taxFilingsDue > 0 ? "danger" : "default"}
              />
              <MetricCard
                label={t("totals.documentsToBook")}
                value={data.totals.documentsToBook}
                variant={
                  data.totals.documentsToBook > 0 ? "warning" : "default"
                }
              />
              <MetricCard
                label={t("totals.periodsToClose")}
                value={data.totals.periodsToClose}
                variant={data.totals.periodsToClose > 0 ? "warning" : "default"}
              />
            </MetricGrid>
            <RecordTable
              label={t("fields.clients")}
              empty={{ title: t("get.empty"), message: t("get.emptyHint") }}
              compact={
                <DetailGrid columns={1}>
                  {data.clients.map((row) => (
                    <DetailField
                      key={row.companyId}
                      label={row.companyName}
                      value={`${t("columns.openItems")}: ${row.openItems} · ${tax(row)} · ${closeState(row)}`}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "company", label: t("columns.company") },
                {
                  id: "openItems",
                  label: t("columns.openItems"),
                  numeric: true,
                },
                {
                  id: "overdue",
                  label: t("columns.overdueInvoices"),
                  numeric: true,
                },
                { id: "bills", label: t("columns.billsToPay"), numeric: true },
                { id: "toBook", label: t("columns.toBook"), numeric: true },
                { id: "tax", label: t("columns.tax") },
                { id: "close", label: t("columns.close") },
              ]}
              rows={data.clients.map((row) => ({
                id: row.companyId,
                onOpen: () => openCompany(row.companyId),
                cells: {
                  company: companyCell(row.companyName, t(ROLE_KEYS[row.role])),
                  openItems: row.openItems,
                  overdue: withAmount(row.overdueInvoices),
                  bills: `${withAmount(row.billsToPay)}${row.billsToApprove > 0 ? ` (+${row.billsToApprove})` : ""}`,
                  toBook: toBook(row),
                  tax: tax(row),
                  close: closeState(row),
                },
              }))}
            />
          </Div>
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("get.titleShort")} columns={2}>
        <TextFieldWidget fieldName="search" field={c.search} />
        <BooleanFieldWidget fieldName="onlyOpen" field={c.onlyOpen} />
      </AdminFormSection>
    </AdminForm>
  );
}
