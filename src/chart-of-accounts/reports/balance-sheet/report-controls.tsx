"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Label } from "next-vibe/ui/components/label";
import { canRetryRecordRead } from "next-vibe/unified-ui/_shared/admin-record-context";
import {
  useWidgetEndpointMutations,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useId } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";
import { useCompanyProfile } from "@/tax/compliance/use-profile";
import { exactVatPeriod } from "@/tax/vat-return/period";

import { useDatevHandover } from "../../datev/open";
import {
  type ChartOfAccountsTranslationKey,
  scopedTranslation,
} from "../../i18n";
import { scopedTranslation as cashFlowTranslation } from "../cash-flow/i18n";

type ReportId =
  | "cashFlow"
  | "balanceSheet"
  | "profitLoss"
  | "trialBalance"
  | "statutoryStatements"
  | "postingReview"
  | "vatReturn"
  | "taxReport"
  | "taxRates"
  | "receivables"
  | "payables"
  | "journalExport"
  | "taxAdviser"
  | "taxAudit";

const reports: readonly {
  id: ReportId;
  label?: ChartOfAccountsTranslationKey;
  load: () => Promise<{
    default: {
      GET: Parameters<ReturnType<typeof useWidgetNavigation>["push"]>[0];
    };
  }>;
}[] = [
  {
    id: "profitLoss",
    label: "reports.nav.profitLoss",
    load: () => import("../profit-loss/definition"),
  },
  {
    id: "cashFlow",
    load: () => import("../cash-flow/definition"),
  },
  {
    id: "balanceSheet",
    label: "reports.nav.balanceSheet",
    load: () => import("./definition"),
  },
  {
    id: "trialBalance",
    label: "reports.nav.trialBalance",
    load: () => import("../trial-balance/definition"),
  },
  {
    id: "statutoryStatements",
    label: "reports.nav.statutoryStatements",
    load: () => import("../statutory-statements/definition"),
  },
  {
    id: "postingReview",
    label: "reports.nav.postingReview",
    load: () => import("../posting-review/definition"),
  },
  {
    id: "vatReturn",
    label: "reports.nav.vatReturn",
    load: () => import("@/tax/vat-return/definition"),
  },
  {
    id: "taxReport",
    label: "reports.nav.ledgerTax",
    load: () => import("../tax-report/definition"),
  },
  {
    id: "taxRates",
    label: "reports.nav.taxReport",
    load: () => import("@/tax/report/definition"),
  },
  {
    id: "receivables",
    label: "reports.nav.receivablesAging",
    load: () => import("../receivables-aging/definition"),
  },
  {
    id: "payables",
    label: "reports.nav.payables",
    load: () => import("../payables-aging/definition"),
  },
  {
    id: "journalExport",
    label: "reports.nav.journalExport",
    load: () => import("../journal-export/definition"),
  },
  {
    id: "taxAdviser",
    label: "reports.nav.taxAdviser",
    load: () => import("../../datev/definition"),
  },
  {
    id: "taxAudit",
    label: "reports.nav.taxAudit",
    load: () => import("@/finance/tax-audit/definition"),
  },
];

export function ReportMenu({
  current,
  companyId,
  from,
  through,
  currency,
  balancesAsOf,
}: {
  current: ReportId;
  companyId?: string;
  from?: string;
  through?: string;
  currency?: string;
  balancesAsOf?: string;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: cashT } = cashFlowTranslation.scopedT(locale);
  const range = {
    from: from ?? (through ? `${through.slice(0, 4)}-01-01` : undefined),
    to: through,
  };
  const supportedCurrency = CurrenciesArr.find((code) => code === currency);
  const targetScope = (id: ReportId): Record<string, string | undefined> => {
    switch (id) {
      case "profitLoss":
      case "cashFlow":
      case "statutoryStatements":
      case "taxReport":
        return { ...range, currency };
      case "balanceSheet":
      case "trialBalance":
        return { asOfDate: through, currency };
      case "receivables":
        return {
          asOf: balancesAsOf,
          asOfDate: balancesAsOf ? undefined : through,
          currency: supportedCurrency,
        };
      case "payables":
        return {
          asOf: balancesAsOf,
          agingDate: balancesAsOf ? undefined : through,
          currency: supportedCurrency,
        };
      case "taxRates":
        return {
          dateFrom: range.from,
          dateTo: through,
          currency: supportedCurrency,
        };
      case "journalExport":
        return { dateFrom: range.from, dateTo: through, currency };
      case "vatReturn":
        return {
          period: from && through ? exactVatPeriod(from, through) : undefined,
        };
      case "taxAdviser":
        return from && through ? { dateFrom: from, dateTo: through } : {};
      case "taxAudit":
      case "postingReview":
        break;
    }
    return {};
  };
  const navigation = useWidgetNavigation();
  const hasHandover = useDatevHandover(companyId) !== undefined;
  const hasAuditData =
    useCompanyProfile(companyId)?.profile.auditData !== undefined;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          {t("reports.switchReport")}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {reports
          .filter(
            ({ id }) =>
              id !== current &&
              (id !== "taxAdviser" || hasHandover) &&
              (id !== "taxAudit" || hasAuditData),
          )
          .map(({ id, label, load }) => (
            <DropdownMenuItem
              key={id}
              onSelect={() => {
                void load().then((mod) => {
                  return navigation.push(mod.default.GET, {
                    data: { companyId, ...targetScope(id) },
                  });
                });
              }}
            >
              {label ? t(label) : cashT("titleShort")}
            </DropdownMenuItem>
          ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ReportReadState({
  hasCompany,
  companyPrompt,
  companyHint,
}: {
  hasCompany: boolean;
  companyPrompt: string;
  companyHint?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  if (!hasCompany) {
    return (
      <EmptyBlock
        className="rounded-md border border-dashed"
        size={companyHint ? "page" : "compact"}
        title={companyPrompt}
        message={companyHint}
      />
    );
  }
  if (response?.success === false && !read?.isFetching && !read?.isLoading) {
    const transient = canRetryRecordRead(response.errorType.errorCode);
    return (
      <EmptyBlock
        size="page"
        className="rounded-md border bg-card"
        title={t("reports.widget.loadError")}
        message={transient ? undefined : response.message}
        action={
          transient && read
            ? {
                label: t("reports.widget.retry"),
                onClick: () => void read.refetch(),
              }
            : undefined
        }
      />
    );
  }
  return (
    <Div
      aria-live="polite"
      className="rounded-md border border-dashed py-10 text-center text-sm text-muted-foreground"
    >
      {t("reports.widget.running")}
    </Div>
  );
}

export function ReportCompanyPicker({
  label,
  selectedId,
  reportId,
  reportName,
  onChange,
}: {
  label?: string;
  selectedId?: string;
  reportId?: string;
  reportName?: string;
  onChange: (id: string) => void;
}): JSX.Element | null {
  const toolCompanyId = useToolCompanyId();
  const id = useId();
  const value = selectedId || reportId;
  if (toolCompanyId) {
    return null;
  }
  const picker = (
    <DocumentScopePicker
      id={id}
      kind="company"
      required
      value={value}
      appliedLabel={value === reportId ? reportName : undefined}
      onSelect={onChange}
    />
  );
  return label ? (
    <Div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {picker}
    </Div>
  ) : (
    picker
  );
}
