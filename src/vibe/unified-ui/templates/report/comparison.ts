"use client";

import { useQuery } from "@tanstack/react-query";
import { UserRole } from "next-vibe/identity/roles/enum";

import {
  JournalEntryStatus,
  JournalSourceType,
} from "@/chart-of-accounts/enum";
import journalList from "@/chart-of-accounts/journal/list/definition";
import balanceSheet from "@/chart-of-accounts/reports/balance-sheet/definition";
import postingReview from "@/chart-of-accounts/reports/posting-review/definition";
import profitLoss from "@/chart-of-accounts/reports/profit-loss/definition";
import trialBalance from "@/chart-of-accounts/reports/trial-balance/definition";
import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";

import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "../../_shared/use-widget-context";
import { apiClient } from "../../hooks/store";
import { previousReportScope, type ReportScope } from "./model";

interface ComparisonRow {
  accountId: string;
  amount: number;
}

export interface ReportComparison {
  scope: ReportScope;
  rows: Map<string, number>;
  totals: Map<string, number>;
  headline?: number;
  hasData: boolean;
}

/** A count that could not be read is missing, never 0. */
export interface ReportPostingSources {
  autoFromPayments?: number;
  supplierBills?: number;
  manualEntries?: number;
  needsReview?: number;
  totalEntries?: number;
}

export const PAYMENT_SOURCES = [
  JournalSourceType.AR_PAYMENT,
  JournalSourceType.AR_INVOICE,
  JournalSourceType.POS_ORDER,
  JournalSourceType.CREDIT_TRANSACTION,
  JournalSourceType.REVENUE_RECOGNITION,
] as const;

export const BILL_SOURCES = [
  JournalSourceType.AP_BILL,
  JournalSourceType.AP_PAYMENT,
  JournalSourceType.AP_VAT_CORRECTION,
  JournalSourceType.SUPPLIER_EVIDENCE,
] as const;

export const MANUAL_SOURCES = [
  JournalSourceType.MANUAL,
  JournalSourceType.BANK_RECONCILIATION,
  JournalSourceType.TAX_PAYMENT,
] as const;

export function useReportComparison(
  scope: ReportScope,
  readAt?: number,
): ReportComparison | undefined {
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const prior = previousReportScope(scope);
  const query = useQuery({
    queryKey: [
      "report-comparison",
      user.id,
      locale,
      scope.kind,
      scope.companyId,
      scope.currency,
      scope.originalCurrency,
      prior?.from,
      prior?.through,
      readAt,
    ],
    enabled: Boolean(prior && !user.isPublic),
    placeholderData: (previousData) =>
      previousData &&
      prior &&
      previousData.scope.kind === scope.kind &&
      previousData.scope.companyId === scope.companyId &&
      previousData.scope.currency === scope.currency &&
      previousData.scope.from === prior.from &&
      previousData.scope.through === prior.through
        ? previousData
        : undefined,
    queryFn: async (): Promise<ReportComparison | null> => {
      if (!prior) {
        return null;
      }
      const request = {
        companyId: prior.companyId,
        currency: prior.originalCurrency,
      };
      const result = (
        data: { reportCompanyId: string; reportCurrency: string },
        rows: ComparisonRow[],
        totals: ReadonlyArray<readonly [string, number]>,
        headline?: number,
      ): ReportComparison | null =>
        data.reportCompanyId === prior.companyId &&
        data.reportCurrency === prior.currency
          ? {
              scope: prior,
              rows: new Map(
                rows.map(({ accountId, amount }) => [accountId, amount]),
              ),
              totals: new Map(totals),
              headline,
              hasData: rows.length > 0,
            }
          : null;

      switch (scope.kind) {
        case "profit-loss": {
          const parsed = profitLoss.GET.requestSchema.safeParse({
            ...request,
            from: prior.from,
            to: prior.through,
          });
          if (!parsed.success) {
            return null;
          }
          const response = await apiClient.fetch(
            profitLoss.GET,
            logger,
            user,
            parsed.data,
            undefined,
            locale,
          );
          if (
            !response.success ||
            formatAccountingDateInput(response.data.fromResponse) !==
              prior.from ||
            formatAccountingDateInput(response.data.toResponse) !==
              prior.through
          ) {
            return null;
          }
          return result(
            response.data,
            [...response.data.revenue, ...response.data.expenses],
            [
              ["totalRevenue", response.data.totalRevenue],
              ["totalExpenses", response.data.totalExpenses],
              ["grossProfit", response.data.grossProfit],
              ["operatingProfit", response.data.operatingProfit],
              ["netProfit", response.data.netProfit],
            ],
            response.data.netProfit,
          );
        }
        case "balance-sheet": {
          const parsed = balanceSheet.GET.requestSchema.safeParse({
            ...request,
            asOfDate: prior.through,
          });
          if (!parsed.success) {
            return null;
          }
          const response = await apiClient.fetch(
            balanceSheet.GET,
            logger,
            user,
            parsed.data,
            undefined,
            locale,
          );
          if (
            !response.success ||
            formatAccountingDateInput(response.data.asOfDateResponse) !==
              prior.through
          ) {
            return null;
          }
          const {
            assets,
            liabilities,
            equity,
            totalAssets,
            totalLiabilities,
            totalEquity,
          } = response.data;
          return result(
            response.data,
            [...assets, ...liabilities, ...equity].map(
              ({ accountId, balance }) => ({ accountId, amount: balance }),
            ),
            [
              ["totalAssets", totalAssets],
              ["totalLiabilities", totalLiabilities],
              ["totalEquity", totalEquity],
            ],
            totalAssets,
          );
        }
        case "trial-balance": {
          const parsed = trialBalance.GET.requestSchema.safeParse({
            ...request,
            asOfDate: prior.through,
          });
          if (!parsed.success) {
            return null;
          }
          const response = await apiClient.fetch(
            trialBalance.GET,
            logger,
            user,
            parsed.data,
            undefined,
            locale,
          );
          if (
            !response.success ||
            formatAccountingDateInput(response.data.asOfDateResponse) !==
              prior.through
          ) {
            return null;
          }
          return result(
            response.data,
            response.data.accounts.map(({ accountId, balance }) => ({
              accountId,
              amount: balance,
            })),
            [],
          );
        }
        default:
          return null;
      }
    },
  });
  return query.data ?? undefined;
}

export function useReportPostingSources(
  scope: ReportScope,
  readAt?: number,
): ReportPostingSources | undefined {
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const canReadReview = !user.isPublic && user.roles.includes(UserRole.ADMIN);

  const query = useQuery({
    queryKey: [
      "report-posting-sources",
      user.id,
      locale,
      scope.companyId,
      scope.from,
      scope.through,
      scope.periodId,
      readAt,
    ],
    enabled: !user.isPublic,
    queryFn: async (): Promise<ReportPostingSources> => {
      const journalInput = journalList.GET.requestSchema.safeParse({
        companyId: scope.companyId,
        periodId: scope.periodId,
        dateFrom: scope.from,
        dateTo: scope.through,
        page: 1,
        pageSize: 1,
      });
      const reviewInput = canReadReview
        ? postingReview.GET.requestSchema.safeParse({
            companyId: scope.companyId,
            page: 1,
            pageSize: 1,
          })
        : null;

      const [journalResponse, reviewResponse] = await Promise.all([
        journalInput.success
          ? apiClient.fetch(
              journalList.GET,
              logger,
              user,
              journalInput.data,
              undefined,
              locale,
            )
          : Promise.resolve(null),
        reviewInput?.success
          ? apiClient.fetch(
              postingReview.GET,
              logger,
              user,
              reviewInput.data,
              undefined,
              locale,
            )
          : Promise.resolve(null),
      ]);

      const journal = journalResponse?.success
        ? journalResponse.data
        : undefined;
      const groups = journal?.countsBySource;
      const countOf = (sources: readonly string[]): number | undefined =>
        groups?.reduce(
          (sum, group) =>
            sources.includes(group.sourceType) ? sum + group.count : sum,
          0,
        );
      const drafts = groups?.reduce(
        (sum, group) =>
          group.status === JournalEntryStatus.DRAFT ? sum + group.count : sum,
        0,
      );
      const counts = reviewResponse?.success
        ? reviewResponse.data.counts
        : undefined;
      const reviewIssues = counts
        ? counts.missingLines +
          counts.invalidLegs +
          counts.invoiceLinks +
          counts.billLinks
        : canReadReview
          ? undefined
          : 0;

      return {
        autoFromPayments: countOf(PAYMENT_SOURCES),
        supplierBills: countOf(BILL_SOURCES),
        manualEntries: countOf(MANUAL_SOURCES),
        needsReview:
          reviewIssues === undefined || drafts === undefined
            ? undefined
            : reviewIssues + drafts,
        totalEntries: journal?.totalCount,
      };
    },
  });

  return query.data;
}
