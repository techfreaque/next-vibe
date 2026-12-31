import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  countFigure,
  numberColumn,
  statusColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";

import { WORKSPACE_ATTENTION_ALIAS } from "@/companies/attention/constants";
import { scopedTranslation as companyText } from "@/companies/i18n";

import type { ClientOverviewResponse } from "./definition";
import { type ClientOverviewT, scopedTranslation } from "./i18n";
import type { ClientOverview, ClientOverviewRow } from "./repository";

type Figure =
  | "companies"
  | "taxFilingsDue"
  | "documentsToBook"
  | "periodsToClose"
  | "clients";

export function clientFigures(
  { clients, totals }: ClientOverview,
  asked: readonly string[],
  locale: CountryLanguage,
): Pick<ClientOverviewResponse, Figure> {
  const { t } = scopedTranslation.scopedT(locale);
  const wants = (name: Figure): boolean => wantsFigure(asked, name);
  return {
    companies: wants("companies")
      ? countFigure(totals.companies, {
          note: t("totals.withOpenItems", { count: totals.withOpenItems }),
        })
      : undefined,
    taxFilingsDue: wants("taxFilingsDue")
      ? countFigure(totals.taxFilingsDue)
      : undefined,
    documentsToBook: wants("documentsToBook")
      ? countFigure(totals.documentsToBook)
      : undefined,
    periodsToClose: wants("periodsToClose")
      ? countFigure(totals.periodsToClose)
      : undefined,
    clients: wants("clients") ? clientTable(clients, t, locale) : undefined,
  };
}

function clientTable(
  clients: readonly ClientOverviewRow[],
  t: ClientOverviewT,
  locale: CountryLanguage,
): ClientOverviewResponse["clients"] {
  const { t: tCompany } = companyText.scopedT(locale);
  return {
    kind: "records",
    columns: [
      textColumn("company", t("columns.company")),
      textColumn("role", t("columns.role")),
      numberColumn("openItems", t("columns.openItems")),
      textColumn("overdue", t("columns.overdueInvoices")),
      textColumn("bills", t("columns.billsToPay")),
      numberColumn("toBook", t("columns.toBook")),
      statusColumn("tax", t("columns.tax")),
      textColumn("close", t("columns.close")),
    ].map((column) =>
      column.id === "company"
        ? column
        : { ...column, compactLabel: true as const },
    ),
    rows: clients.map((row) => ({
      key: row.companyId,
      cells: {
        company: row.companyName,
        role: tCompany(row.role),
        openItems: row.openItems,
        overdue: withAmount(row.overdueInvoices, locale),
        bills: `${withAmount(row.billsToPay, locale)}${row.billsToApprove > 0 ? ` (+${row.billsToApprove})` : ""}`,
        toBook:
          row.documentsToReview + row.bankLinesToBook + row.draftJournalEntries,
        tax: taxState(row, t, locale),
        close: closeState(row, t),
      },
      tone: row.taxFilingsDue > 0 ? "warning" : "quiet",
      link: {
        tool: WORKSPACE_ATTENTION_ALIAS,
        label: row.companyName.slice(0, 120),
        data: { companyId: row.companyId },
      },
    })),
    filteredTotal: clients.length,
    nextCursor: null,
    note:
      clients.length === 0
        ? `${t("get.empty")}. ${t("get.emptyHint")}`
        : undefined,
  };
}

function withAmount(
  { count, amount, currency }: ClientOverviewRow["overdueInvoices"],
  locale: CountryLanguage,
): string {
  return count > 0 && amount !== null && currency
    ? `${count} · ${formatMoney(amount, currency, locale)}`
    : String(count);
}

function taxState(
  { taxFilingsDue, nextTaxDueDate }: ClientOverviewRow,
  t: ClientOverviewT,
  locale: CountryLanguage,
): string {
  if (taxFilingsDue === 0) {
    return t("tax.none");
  }
  return nextTaxDueDate
    ? t("tax.due", {
        count: taxFilingsDue,
        date: formatDocDate(nextTaxDueDate, locale),
      })
    : t("tax.count", { count: taxFilingsDue });
}

function closeState(
  { periodsToClose, lastClosedPeriod }: ClientOverviewRow,
  t: ClientOverviewT,
): string {
  if (periodsToClose > 0) {
    return t("close.open", { count: periodsToClose });
  }
  return lastClosedPeriod
    ? t("close.closedThrough", { period: lastClosedPeriod.name })
    : t("close.none");
}
