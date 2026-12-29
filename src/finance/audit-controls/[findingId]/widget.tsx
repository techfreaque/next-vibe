"use client";

import {
  stableIntlLocale,
  toIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import {
  type AuditFindingDto,
  type AuditFindingStatus,
  type AuditMetric,
  isAuditWeekday,
} from "../enum";
import { severityVariants, statusVariants } from "../shared/variants";
import type definition from "./definition";

/** The step a reviewer most likely takes next from the current status. */
const suggestedStatuses = {
  OPEN: "INVESTIGATING",
  INVESTIGATING: "RESOLVED_VALID",
  RESOLVED_VALID: "OPEN",
  CONFIRMED_ISSUE: "OPEN",
} satisfies Record<AuditFindingStatus, AuditFindingStatus>;

function formatNumber(
  value: number | null | undefined,
  locale: string,
  digits: number,
): string {
  return typeof value === "number"
    ? new Intl.NumberFormat(stableIntlLocale(locale), {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(value)
    : "-";
}

function formatPercent(
  value: number | null | undefined,
  locale: string,
): string {
  return typeof value === "number"
    ? new Intl.NumberFormat(stableIntlLocale(locale), {
        style: "percent",
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(value)
    : "-";
}

function formatMetric(
  metric: AuditMetric | null | undefined,
  value: number | null | undefined,
  currency: string | null | undefined,
  locale: string,
): string {
  switch (metric) {
    case "GROSS_MARGIN":
    case "OPERATING_MARGIN":
    case "NET_MARGIN":
      return formatPercent(value, locale);
    case "TOTAL_EQUITY":
      return typeof value === "number"
        ? formatMoney(value, currency, locale)
        : "-";
    default:
      return formatNumber(value, locale, 2);
  }
}

/** Every figure the check used, in the words of the reader. */
function useEvidence(): (
  finding: AuditFindingDto,
) => { key: string; label: string; value: string }[] {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  return (finding) => {
    const ev = finding.evidence;
    const currency = ev.currency;
    const rows: { key: string; label: string; value: string }[] = [];
    const add = (
      key: string,
      label: string,
      value: string | null | undefined,
    ): void => {
      if (value !== null && value !== undefined && value !== "") {
        rows.push({ key, label, value });
      }
    };
    const money = (value: number | null | undefined): string | null =>
      typeof value === "number"
        ? formatMoney(value, currency, intlLocale)
        : null;

    add("entryNumber", t("evidence.entryNumber"), ev.entryNumber);
    add(
      "entryDate",
      t("evidence.entryDate"),
      ev.entryDate ? formatDocDate(ev.entryDate, locale) : null,
    );
    add(
      "dayOfWeek",
      t("evidence.dayOfWeek"),
      ev.dayOfWeek && isAuditWeekday(ev.dayOfWeek)
        ? t(`weekday.${ev.dayOfWeek}`)
        : null,
    );
    add("amount", t("evidence.amount"), money(ev.amount));
    add(
      "account",
      t("evidence.account"),
      ev.accountCode ? `${ev.accountCode} · ${ev.accountName ?? ""}` : null,
    );
    add(
      "lineSide",
      t("evidence.side"),
      ev.lineSide === "DEBIT" || ev.lineSide === "CREDIT"
        ? t(`side.${ev.lineSide}`)
        : null,
    );
    add("mean", t("evidence.mean"), money(ev.mean));
    add("stddev", t("evidence.stddev"), money(ev.stddev));
    add("median", t("evidence.median"), money(ev.median));
    add(
      "zScore",
      t("evidence.zScore"),
      typeof ev.zScore === "number"
        ? formatNumber(ev.zScore, intlLocale, 2)
        : null,
    );
    add(
      "historicalCount",
      t("evidence.historicalCount"),
      typeof ev.historicalCount === "number"
        ? String(ev.historicalCount)
        : null,
    );
    add("supplierName", t("evidence.supplier"), ev.supplierName);
    add("supplierTaxId", t("evidence.supplierTaxId"), ev.supplierTaxId);
    add("billNumber", t("evidence.billNumber"), ev.billNumber);
    add(
      "billNumbers",
      t("evidence.billNumbers"),
      Array.isArray(ev.billNumbers) && ev.billNumbers.length > 0
        ? ev.billNumbers.join(", ")
        : null,
    );
    add("previousBill", t("evidence.previousBill"), ev.previousBillNumber);
    add("previousIban", t("evidence.previousIban"), ev.previousIban);
    add("newIban", t("evidence.newIban"), ev.newIban);
    add(
      "verifiedOn",
      t("evidence.verifiedOn"),
      ev.verifiedOn ? formatDocDate(ev.verifiedOn, locale) : null,
    );
    add("contractNumber", t("evidence.contractNumber"), ev.contractNumber);
    add("documentNumber", t("evidence.documentNumber"), ev.documentNumber);
    add("lineDescription", t("evidence.lineDescription"), ev.lineDescription);
    add(
      "quantity",
      t("evidence.quantity"),
      typeof ev.quantity === "number"
        ? formatNumber(ev.quantity, intlLocale, 2)
        : null,
    );
    add("agreedPrice", t("evidence.agreedPrice"), money(ev.agreedPrice));
    add("billedPrice", t("evidence.billedPrice"), money(ev.billedPrice));
    add(
      "combinedAmount",
      t("evidence.combinedAmount"),
      money(ev.combinedAmount),
    );
    if (ev.metricName) {
      add("metric", t("evidence.metric"), t(`metric.${ev.metricName}`));
      add(
        "current",
        t("evidence.current"),
        formatMetric(ev.metricName, ev.currentValue, currency, intlLocale),
      );
      add(
        "prior",
        t("evidence.prior"),
        formatMetric(ev.metricName, ev.priorValue, currency, intlLocale),
      );
    }
    add(
      "deltaBps",
      t("evidence.changeBps"),
      typeof ev.deltaBps === "number" ? `${ev.deltaBps} bps` : null,
    );
    add(
      "deltaPercent",
      t("evidence.changePercent"),
      typeof ev.deltaPercent === "number"
        ? `${formatNumber(ev.deltaPercent, intlLocale, 1)} %`
        : null,
    );
    add(
      "threshold",
      t("evidence.threshold"),
      ev.metricName
        ? formatMetric(ev.metricName, ev.threshold, currency, intlLocale)
        : money(ev.threshold),
    );
    add(
      "windowDays",
      t("evidence.windowDays"),
      typeof ev.windowDays === "number" ? String(ev.windowDays) : null,
    );
    add(
      "issueDate",
      t("evidence.issueDate"),
      ev.issueDate ? formatDocDate(ev.issueDate, locale) : null,
    );
    add(
      "recordedDate",
      t("evidence.recordedDate"),
      ev.recordedDate ? formatDocDate(ev.recordedDate, locale) : null,
    );
    add("counterparty", t("evidence.counterparty"), ev.counterparty);
    return rows;
  };
}

/** Accounts that caused a change of a key figure. */
function AffectedAccounts({
  finding,
}: {
  finding: AuditFindingDto;
}): JSX.Element | null {
  const t = useWidgetTranslation<typeof definition.GET>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const accounts = finding.evidence.affectedAccounts ?? [];
  return (
    <>
      {accounts.length > 0 && (
        <RecordTable
          label={t("list.affectedAccountsTitle")}
          columns={[
            { id: "account", label: t("evidence.account") },
            { id: "prior", label: t("evidence.prior") },
            { id: "current", label: t("evidence.current") },
            { id: "delta", label: t("list.deltaLabel") },
          ]}
          rows={accounts.map((account) => ({
            id: account.accountId,
            cells: {
              account: `${account.code} · ${account.name}`,
              prior: formatMoney(
                account.priorAmount,
                finding.evidence.currency,
                intlLocale,
              ),
              current: formatMoney(
                account.currentAmount,
                finding.evidence.currency,
                intlLocale,
              ),
              delta: formatMoney(
                account.deltaAmount,
                finding.evidence.currency,
                intlLocale,
              ),
            },
          }))}
          compact={
            <Div className="flex flex-col gap-2">
              {accounts.map((account) => (
                <ListItem
                  key={account.accountId}
                  title={`${account.code} · ${account.name}`}
                  subtitle={`${formatMoney(account.priorAmount, finding.evidence.currency, intlLocale)} → ${formatMoney(account.currentAmount, finding.evidence.currency, intlLocale)}`}
                  meta={formatMoney(
                    account.deltaAmount,
                    finding.evidence.currency,
                    intlLocale,
                  )}
                />
              ))}
            </Div>
          }
        />
      )}
    </>
  );
}

/** The booking or document behind the finding, if it has a page. */
function useOpenDocument(): (
  finding: AuditFindingDto,
) => (() => void) | undefined {
  const { push } = useWidgetNavigation();
  return ({ entityType, entityId }) => {
    if (!entityId) {
      return undefined;
    }
    switch (entityType) {
      case "JOURNAL_ENTRY":
        return () => {
          void import("@/chart-of-accounts/journal/[entryId]/get/definition").then(
            ({ default: entry }) =>
              push(entry.GET, { urlPathParams: { entryId: entityId } }),
          );
        };
      case "SUPPLIER_BILL":
        return () => {
          void import("@/payment/bill/[billId]/get/definition").then(
            ({ default: bill }) =>
              push(bill.GET, { urlPathParams: { billId: entityId } }),
          );
        };
      case "CUSTOMER_INVOICE":
        return () => {
          void import("@/payment/invoice/[invoiceId]/get/definition").then(
            ({ default: invoice }) =>
              push(invoice.GET, { urlPathParams: { invoiceId: entityId } }),
          );
        };
      default:
        return undefined;
    }
  };
}

export function AuditFindingWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  const evidence = useEvidence();
  const documentOf = useOpenDocument();
  if (!data) {
    return (
      <AdminRecordDetail
        title={t("fields.finding")}
        state={{ kind: "loading", label: t("fields.finding") }}
      />
    );
  }
  const { finding } = data;
  const openDocument = interactive ? documentOf(finding) : undefined;
  const review = (): void => {
    void import("./resolve/definition").then(({ default: resolve }) =>
      push(resolve.POST, {
        urlPathParams: { findingId: finding.id },
        data: {
          companyId: finding.companyId,
          status: suggestedStatuses[finding.status],
          expectedUpdatedAt: finding.updatedAt,
        },
        popNavigationOnSuccess: 1,
      }),
    );
  };
  return (
    <AdminRecordDetail
      wideBody
      title={finding.title}
      status={{
        status: finding.status,
        label: t(`status.${finding.status}`),
        variant: statusVariants[finding.status],
      }}
      titleAccessory={
        <StatusPill
          status={finding.severity}
          variant={severityVariants[finding.severity]}
          label={`${t("fields.severity")}: ${t(`severity.${finding.severity}`)}`}
        />
      }
      primaryAction={
        interactive && data.canWrite
          ? {
              key: "review",
              label: t("list.reviewAction"),
              onClick: review,
            }
          : undefined
      }
      secondaryActions={
        openDocument
          ? [
              {
                key: "document",
                label: t("record.openDocument"),
                onClick: openDocument,
              },
            ]
          : undefined
      }
      overview={<P className="text-sm">{finding.summary}</P>}
      facts={[
        {
          key: "rule",
          label: t("fields.ruleCode"),
          value: t(`rules.${finding.ruleCode}`),
        },
        ...(finding.evidence.subKinds.length > 0
          ? [
              {
                key: "kinds",
                label: t("fields.details"),
                value: finding.evidence.subKinds
                  .map((kind) => t(`subKind.${kind}`))
                  .join(", "),
              },
            ]
          : []),
        {
          key: "period",
          label: t("list.periodLabel"),
          value: `${formatDocDate(finding.periodFrom, locale)} - ${formatDocDate(finding.periodTo, locale)}`,
        },
        {
          key: "detected",
          label: t("list.detectedLabel"),
          value: formatDocDate(finding.detectedAt, locale),
        },
        ...evidence(finding),
        ...(finding.resolvedAt
          ? [
              {
                key: "reviewed",
                label: t("list.reviewedAtLabel"),
                value: formatDocDate(finding.resolvedAt, locale),
              },
            ]
          : []),
        ...(finding.resolutionNote
          ? [
              {
                key: "note",
                label: t("list.resolutionNoteLabel"),
                value: finding.resolutionNote,
              },
            ]
          : []),
      ]}
    >
      <AffectedAccounts finding={finding} />
    </AdminRecordDetail>
  );
}
