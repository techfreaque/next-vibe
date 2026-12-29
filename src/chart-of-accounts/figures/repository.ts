/**
 * Reads the ledger figures of one company. Only the figures asked for are
 * queried, so a dashboard pays for what it shows.
 */

import "server-only";

import { and, count, eq, gte, inArray, lt, type SQL, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  countFigure,
  dateColumn,
  moneyColumns,
  moneyFigure,
  moneyUnit,
  monthPoint,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseColumn,
  SenseLink,
  SenseResult,
} from "next-vibe/dataflow/views/contracts/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { ExpenseReportScope } from "@/expenses/enum";
import { EXPENSE_REPORTS_ALIAS } from "@/expenses/report/list/constants";
import { ExpenseReportListRepository } from "@/expenses/report/list/repository";
import { scopedTranslation as auditTranslation } from "@/finance/audit-controls/i18n";
import { AuditControlsListRepository } from "@/finance/audit-controls/list/repository";
import { scopedTranslation as budgetTranslation } from "@/finance/budgets/i18n";
import { BudgetVarianceRepository } from "@/finance/budgets/variance/repository";
import { CASH_FLOW_FORECAST_ALIAS } from "@/finance/cash-forecast/definition";
import { CashForecastRepository } from "@/finance/cash-forecast/repository";
import { excludePeriodClosing } from "@/finance/supplier-evidence/monthly";
import { scopedTranslation as debtTranslation } from "@/finance/treasury/debt/i18n";
import { DebtListRepository } from "@/finance/treasury/debt/list/repository";

import { accountNodes, journalEntries, journalEntryLines } from "../db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  ledgerEntryStatuses,
  LineType,
} from "../enum";
import { scopedTranslation as cashFlowTranslation } from "../reports/cash-flow/i18n";
import { CashFlowRepository } from "../reports/cash-flow/repository";
import { scopedTranslation as analysisTranslation } from "../reports/financial-analysis/i18n";
import { FinancialAnalysisRepository } from "../reports/financial-analysis/repository";
import type { PayablesAgingResponse } from "../reports/payables-aging/definition";
import { scopedTranslation as payablesTranslation } from "../reports/payables-aging/i18n";
import { PayablesAgingRepository } from "../reports/payables-aging/repository";
import { ReceivablesAgingRepository } from "../reports/receivables-aging/repository";
import { nextAccountingDay } from "../shared/journal-validation";
import { findOpenPeriod } from "../shared/ledger-write";
import type {
  AccountingFiguresRequestOutput,
  AccountingFiguresResponseOutput,
} from "./definition";
import { type AccountingFiguresT, scopedTranslation } from "./i18n";

interface Scope {
  companyId: string;
  currency: string;
  canConfigure: boolean;
  now: Date;
  /** Entries dated later are planned, not earned. */
  tomorrow: Date;
  locale: CountryLanguage;
  t: AccountingFiguresT;
}

interface Range {
  from: Date;
  to: Date;
}

const RESULT_FIGURES = ["income", "costs", "profit", "resultByMonth"] as const;
const RATIO_FIGURES = [
  "quickRatio",
  "grossMargin",
  "netMargin",
  "equityRatio",
] as const;
type ResultFigure = (typeof RESULT_FIGURES)[number];

type Status = NonNullable<AccountingFiguresResponseOutput["books"]>;

export class AccountingFiguresRepository {
  static async read(
    user: JwtPrivatePayloadType,
    data: AccountingFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AccountingFiguresResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const access = await CompanyAuthRepository.openCompany(
      user.id,
      data.companyId,
      logger,
      locale,
    );
    if (!access.success) {
      return access;
    }
    if (!access.data) {
      return success({});
    }
    const { companyId, role } = access.data;
    try {
      const [company] = await db
        .select({ currency: companies.currency })
        .from(companies)
        .where(eq(companies.id, companyId))
        .limit(1);
      const now = new Date();
      const scope: Scope = {
        companyId,
        currency: company?.currency ?? "EUR",
        canConfigure:
          role === CompanyMemberRole.OWNER || role === CompanyMemberRole.ADMIN,
        now,
        tomorrow: nextAccountingDay(now),
        locale,
        t,
      };
      const [
        cashBalance,
        result,
        books,
        receivables,
        payables,
        forecast,
        ratios,
        debt,
        plan,
        toApprove,
        toReimburse,
        cashFlow,
        findings,
      ] = await Promise.all([
        wantsFigure(data.figures, "cashBalance")
          ? readCashBalance(scope)
          : undefined,
        wantsFigure(data.figures, ...RESULT_FIGURES)
          ? readResult(scope, data.range ?? thisMonth(now))
          : undefined,
        wantsFigure(data.figures, "books") ? readBooks(scope) : undefined,
        wantsFigure(data.figures, "receivablesByAge")
          ? readReceivablesByAge(scope, user, logger)
          : success(undefined),
        wantsFigure(data.figures, "payablesByAge")
          ? readPayablesByAge(scope, user, logger)
          : success(undefined),
        wantsFigure(data.figures, "cashIn30Days", "cashForecast")
          ? readForecast(scope, user, logger)
          : success({}),
        wantsFigure(data.figures, ...RATIO_FIGURES)
          ? readRatios(scope, data.range ?? thisYear(now), user, logger)
          : success({}),
        wantsFigure(data.figures, "debtLeft", "nextInstalments")
          ? readDebt(scope, user, logger)
          : success({}),
        wantsFigure(data.figures, "planAndActual")
          ? readPlan(scope, user, logger)
          : success(undefined),
        wantsFigure(data.figures, "expensesToApprove")
          ? readExpenses(scope, ExpenseReportScope.TO_APPROVE, user, logger)
          : success(undefined),
        wantsFigure(data.figures, "expensesToReimburse")
          ? readExpenses(scope, ExpenseReportScope.TO_REIMBURSE, user, logger)
          : success(undefined),
        wantsFigure(data.figures, "cashFlow")
          ? readCashFlow(scope, data.range ?? thisYear(now), user, logger)
          : success(undefined),
        wantsFigure(data.figures, "auditFindings")
          ? readFindings(scope, user, logger)
          : success(undefined),
      ]);
      if (!receivables.success) {
        return receivables;
      }
      if (!payables.success) {
        return payables;
      }
      if (!forecast.success) {
        return forecast;
      }
      if (!ratios.success) {
        return ratios;
      }
      if (!debt.success) {
        return debt;
      }
      if (!plan.success) {
        return plan;
      }
      if (!toApprove.success) {
        return toApprove;
      }
      if (!toReimburse.success) {
        return toReimburse;
      }
      if (!cashFlow.success) {
        return cashFlow;
      }
      if (!findings.success) {
        return findings;
      }
      return success({
        cashBalance,
        ...result,
        books,
        receivablesByAge: receivables.data,
        payablesByAge: payables.data,
        ...forecast.data,
        ...ratios.data,
        ...debt.data,
        planAndActual: plan.data,
        expensesToApprove: toApprove.data,
        expensesToReimburse: toReimburse.data,
        cashFlow: cashFlow.data,
        auditFindings: findings.data,
      });
    } catch (error) {
      logger.error("Failed to read accounting figures", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

function thisMonth(now: Date): Range {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  return {
    from: new Date(Date.UTC(year, month, 1)),
    to: new Date(Date.UTC(year, month + 1, 1)),
  };
}

const debitMovement = sql`case
  when ${journalEntryLines.type} = ${LineType.DEBIT} then ${journalEntryLines.amount}
  when ${journalEntryLines.type} = ${LineType.CREDIT} then -${journalEntryLines.amount}
  else 0 end`;

/** Ledger lines of the company up to and including today. */
function postedLines({ companyId, tomorrow }: Scope): SQL | undefined {
  return and(
    eq(journalEntries.companyId, companyId),
    eq(accountNodes.companyId, companyId),
    inArray(journalEntries.status, ledgerEntryStatuses),
    lt(journalEntries.date, tomorrow),
  );
}

async function readCashBalance(
  scope: Scope,
): Promise<AccountingFiguresResponseOutput["cashBalance"]> {
  const { companyId, currency, locale, t } = scope;
  const postedAt = sql`coalesce(${journalEntries.postedAt}, ${journalEntries.date})`;
  const rows = await db
    .select({
      currency: journalEntryLines.currency,
      amount: sql`coalesce(sum(${debitMovement}), 0)`.mapWith(Number),
      lastPosted: sql`max(${postedAt})`.mapWith(journalEntries.date),
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        postedLines(scope),
        eq(accountNodes.type, AccountType.ASSET),
        inArray(accountNodes.subtype, [
          AccountSubtype.CASH,
          AccountSubtype.BANK,
        ]),
      ),
    )
    .groupBy(journalEntryLines.currency);
  const lastPosted = rows
    .map((row) => row.lastPosted)
    .toSorted((a, b) => b.getTime() - a.getTime())[0];
  return moneyFigure(rows, currency, {
    note: lastPosted
      ? t("get.figures.cashBalance.lastPosted", {
          timestamp: formatDocDate(lastPosted, locale),
        })
      : undefined,
    link: { tool: "bank-statement-lines", data: { companyId } },
  });
}

function sumOf(
  type: typeof AccountType.REVENUE | typeof AccountType.EXPENSE,
): SQL<number> {
  return sql`coalesce(sum(${debitMovement}) filter (where ${accountNodes.type} = ${type}), 0)`.mapWith(
    Number,
  );
}

/** Income and costs without the year-end entries that move them to equity. */
async function readResult(
  scope: Scope,
  range: Range,
): Promise<Pick<AccountingFiguresResponseOutput, ResultFigure>> {
  const { companyId, currency, now, t } = scope;
  const month = sql`to_char(${journalEntries.date}, 'YYYY-MM')`;
  const rows = await db
    .select({
      currency: journalEntryLines.currency,
      month: month.mapWith(String),
      earned: sumOf(AccountType.REVENUE),
      costs: sumOf(AccountType.EXPENSE),
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        postedLines(scope),
        inArray(accountNodes.type, [AccountType.REVENUE, AccountType.EXPENSE]),
        excludePeriodClosing(),
        gte(journalEntries.date, range.from),
        lt(journalEntries.date, range.to),
      ),
    )
    .groupBy(journalEntryLines.currency, month);
  // Income is booked as credit, so its debit movement is negative.
  const months = rows.map((row) => ({
    currency: row.currency,
    month: row.month,
    income: -row.earned,
    costs: row.costs,
    profit: -row.earned - row.costs,
  }));
  const currencies = [...new Set(months.map((row) => row.currency))];
  const total = (
    key: "income" | "costs" | "profit",
  ): { currency: string; amount: number }[] =>
    currencies.map((code) => ({
      currency: code,
      amount: months
        .filter((row) => row.currency === code)
        .reduce((sum, row) => sum + row[key], 0),
    }));
  const link: SenseLink = {
    tool: "coa-profit-loss",
    data: { companyId, ...linkDays(reportDays(range, now)) },
  };
  const lines = (["income", "costs", "profit"] as const).flatMap((key) =>
    currencies.map((code) => {
      const label = t(`get.figures.${key}.label`);
      return {
        key: `${key}-${code}`,
        label: currencies.length > 1 ? `${label} ${code}` : label,
        unit: moneyUnit(code),
        points: months
          .filter((row) => row.currency === code)
          .toSorted((a, b) => (a.month < b.month ? -1 : 1))
          .map((row) => monthPoint(row.month, row[key])),
      };
    }),
  );
  return {
    income: moneyFigure(total("income"), currency, {
      range,
      link,
      better: "higher",
    }),
    costs: moneyFigure(total("costs"), currency, {
      range,
      link,
      better: "lower",
    }),
    profit: moneyFigure(total("profit"), currency, { range, link }),
    resultByMonth: {
      kind: "series",
      granularity: "month",
      range: { from: range.from.toISOString(), to: range.to.toISOString() },
      link,
      lines,
    },
  };
}

/** Can entries be posted today, and is something left to post? */
async function readBooks({
  companyId,
  canConfigure,
  now,
  locale,
  t,
}: Scope): Promise<Status> {
  const [period, [drafts]] = await Promise.all([
    findOpenPeriod(db, companyId, now),
    db
      .select({ count: count() })
      .from(journalEntries)
      .where(
        and(
          eq(journalEntries.companyId, companyId),
          eq(journalEntries.status, JournalEntryStatus.DRAFT),
        ),
      ),
  ]);
  const data = { companyId };
  const items: Status["items"] = [
    period
      ? {
          key: "period",
          label: `${t("get.figures.books.currentPeriod")}: ${period.name}`,
          detail: `${formatDocDate(period.startDate, locale)} – ${formatDocDate(period.endDate, locale)}`,
          state: "ok",
          link: { tool: "coa-period-list", data },
        }
      : {
          key: "period",
          label: t("get.figures.books.noPeriod"),
          detail: t("get.figures.books.noPeriodHint"),
          state: "critical",
          link: {
            tool: canConfigure ? "coa-period-create" : "coa-period-list",
            data,
          },
        },
  ];
  if (drafts?.count) {
    items.push({
      key: "drafts",
      label: `${t("get.figures.books.drafts")}: ${drafts.count}`,
      state: "warning",
      link: {
        tool: "coa-journal-list",
        data: { companyId, status: JournalEntryStatus.DRAFT },
      },
    });
  }
  return {
    kind: "status",
    items,
    link: {
      tool: "coa-period-list",
      label: t("get.figures.books.reviewPeriods"),
      data,
    },
  };
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

type AgeTotals = PayablesAgingResponse["approved"]["totals"];
type ByAge = AccountingFiguresResponseOutput["receivablesByAge"];

const AGES = [
  "current",
  "days1to30",
  "days31to60",
  "days61to90",
  "over90",
  "undated",
] as const;

/** One row per age that has an amount, worded as in the aging reports. */
function byAge(
  { locale, t }: Scope,
  currency: string,
  amounts: Partial<Record<(typeof AGES)[number], number>>,
  link: SenseLink,
): ByAge {
  const { t: agingT } = payablesTranslation.scopedT(locale);
  const rows = AGES.flatMap((age) => {
    const amount = amounts[age];
    return amount
      ? [
          {
            key: age,
            cells: { age: agingT(`columns.${age}`), amount, currency },
          },
        ]
      : [];
  });
  return {
    kind: "groups",
    columns: [
      textColumn("age", t("get.figures.receivablesByAge.age")),
      ...moneyColumns("amount", t("get.figures.receivablesByAge.amount")),
    ],
    rows,
    filteredTotal: rows.length,
    nextCursor: null,
    link,
  };
}

async function readReceivablesByAge(
  scope: Scope,
  user: JwtPrivatePayloadType,
  logger: EndpointLogger,
): Promise<ResponseType<ByAge>> {
  const { companyId, locale, t } = scope;
  const report = await ReceivablesAgingRepository.getReceivablesAging(
    { companyId },
    logger,
    user,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { data } = report;
  return success(
    byAge(
      scope,
      data.reportCurrency ?? scope.currency,
      {
        current: data.totalsCurrent,
        days1to30: data.totalsDays1to30,
        days31to60: data.totalsDays31to60,
        days61to90: data.totalsDays61to90,
        over90: data.totalsOver90,
      },
      {
        tool: "coa-receivables-aging",
        label: t("get.figures.receivablesByAge.label"),
        data: { companyId },
      },
    ),
  );
}

async function readPayablesByAge(
  scope: Scope,
  user: JwtPrivatePayloadType,
  logger: EndpointLogger,
): Promise<ResponseType<ByAge>> {
  const { companyId, locale, t } = scope;
  const report = await PayablesAgingRepository.getPayablesAging(
    { companyId },
    logger,
    user.id,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { approved, reportCurrency } = report.data;
  const euros = (age: keyof AgeTotals): number => approved.totals[age] / 100;
  return success(
    byAge(
      scope,
      reportCurrency ?? scope.currency,
      Object.fromEntries(AGES.map((age) => [age, euros(age)])),
      {
        tool: "coa-payables-aging",
        label: t("get.figures.payablesByAge.label"),
        data: { companyId },
      },
    ),
  );
}

async function readForecast(
  { companyId, currency, now, locale, t }: Scope,
  user: JwtPrivatePayloadType,
  logger: EndpointLogger,
): Promise<
  ResponseType<
    Pick<AccountingFiguresResponseOutput, "cashIn30Days" | "cashForecast">
  >
> {
  const report = await CashForecastRepository.getForecast(
    { companyId, asOfDate: isoDay(now) },
    logger,
    user,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { horizon30, horizon60, horizon90, startingCash, reportCurrency } =
    report.data;
  const link = {
    tool: CASH_FLOW_FORECAST_ALIAS,
    label: t("get.figures.cashForecast.label"),
    data: { companyId },
  };
  const days = [
    { date: isoDay(now), cash: startingCash },
    ...[horizon30, horizon60, horizon90].map((horizon) => ({
      date: horizon.endDate,
      cash: horizon.projectedClosingCash,
    })),
  ];
  return success({
    cashIn30Days: moneyFigure(
      [{ currency: reportCurrency, amount: horizon30.projectedClosingCash }],
      reportCurrency ?? currency,
      { better: "higher", link },
    ),
    // Balances of four days: rows, because a time axis would add them up.
    cashForecast: {
      kind: "groups",
      columns: [
        dateColumn("date", t("get.figures.cashForecast.date")),
        ...moneyColumns("cash", t("get.figures.cashForecast.cash")),
      ],
      rows: days.map(({ date, cash }) => ({
        key: date,
        cells: { date, cash, currency: reportCurrency },
      })),
      filteredTotal: days.length,
      nextCursor: null,
      link,
    },
  });
}

function thisYear(now: Date): Range {
  const year = now.getUTCFullYear();
  return {
    from: new Date(Date.UTC(year, 0, 1)),
    to: new Date(Date.UTC(year + 1, 0, 1)),
  };
}

/** Ratios of the financial analysis against the same dates a year earlier. */
/** Where the money came from and went to, as the cash flow statement has it. */
async function readCashFlow(
  { companyId, now, locale, t }: Scope,
  range: Range,
  user: JwtPrivatePayloadType,
  logger: EndpointLogger,
): Promise<ResponseType<AccountingFiguresResponseOutput["cashFlow"]>> {
  const days = reportDays(range, now);
  const report = await CashFlowRepository.getCashFlow(
    { companyId, ...days },
    logger,
    user,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { data } = report;
  const rows = [
    { key: "operating", amount: data.operatingCashFlow },
    { key: "investing", amount: data.investingCashFlow },
    { key: "financing", amount: data.financingCashFlow },
    ...(data.unclassifiedCashFlow === 0
      ? []
      : [{ key: "other", amount: data.unclassifiedCashFlow } as const]),
    { key: "change", amount: data.netChangeInCash },
  ] as const;
  return success({
    kind: "groups",
    columns: [
      textColumn("name", t("get.figures.cashFlow.label")),
      ...moneyColumns("amount", t("get.figures.receivablesByAge.amount")),
    ],
    rows: rows.map(({ key, amount }) => ({
      key,
      cells: {
        name: t(`get.figures.cashFlow.${key}`),
        amount,
        currency: data.reportCurrency,
      },
    })),
    filteredTotal: rows.length,
    nextCursor: null,
    range: { from: range.from.toISOString(), to: range.to.toISOString() },
    link: {
      tool: "coa-cash-flow",
      label: cashFlowTranslation.scopedT(locale).t("title"),
      data: { companyId, ...linkDays(days) },
    },
  });
}

/** Left out where the country has no audit checks: 0 would read as checked. */
async function readFindings(
  { companyId, locale }: Scope,
  user: JwtPrivatePayloadType,
  logger: EndpointLogger,
): Promise<ResponseType<AccountingFiguresResponseOutput["auditFindings"]>> {
  const status = "OPEN";
  const report = await AuditControlsListRepository.list(
    { companyId, status },
    user.id,
    logger,
    locale,
  );
  if (!report.success) {
    return report;
  }
  return success(
    report.data.profileConfigured
      ? countFigure(report.data.total, {
          better: "lower",
          link: {
            tool: "audit-controls-list",
            label: auditTranslation.scopedT(locale).t("list.title"),
            data: { companyId, status },
          },
        })
      : undefined,
  );
}

/** First and last day of a report, today at the latest. */
function reportDays({ from, to }: Range, now: Date): Range {
  const lastDay = new Date(to.getTime() - 1);
  return { from, to: lastDay < now ? lastDay : now };
}

/** The same days for a link. */
function linkDays({ from, to }: Range): { from: string; to: string } {
  return { from: isoDay(from), to: isoDay(to) };
}

function measured(
  value: number | null,
): Extract<SenseResult, { kind: "scalar" }>["current"] {
  return value === null
    ? { value: null, state: "missing" }
    : { value, state: "ready" };
}

async function readRatios(
  { companyId, now, locale }: Scope,
  range: Range,
  user: JwtPrivatePayloadType,
  logger: EndpointLogger,
): Promise<
  ResponseType<
    Pick<AccountingFiguresResponseOutput, (typeof RATIO_FIGURES)[number]>
  >
> {
  const days = reportDays(range, now);
  const report = await FinancialAnalysisRepository.getFinancialAnalysis(
    { companyId, ...days },
    logger,
    user,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { liquidity, profitability, debt } = report.data;
  const ratio = (
    { current, prior }: { current: number | null; prior: number | null },
    unit?: { kind: "ratio" },
  ): AccountingFiguresResponseOutput["quickRatio"] => ({
    kind: "scalar",
    unit,
    current: measured(current),
    baseline: prior === null ? null : measured(prior),
    better: "higher",
    range: { from: range.from.toISOString(), to: range.to.toISOString() },
    link: {
      tool: "coa-financial-analysis",
      label: analysisTranslation.scopedT(locale).t("title"),
      data: { companyId, ...linkDays(days) },
    },
  });
  return success({
    quickRatio: ratio(liquidity.quickRatio),
    grossMargin: ratio(profitability.grossMargin, { kind: "ratio" }),
    netMargin: ratio(profitability.netMargin, { kind: "ratio" }),
    equityRatio: ratio(debt.equityRatio, { kind: "ratio" }),
  });
}

async function readDebt(
  { companyId, currency, locale, t }: Scope,
  user: JwtPrivatePayloadType,
  logger: EndpointLogger,
): Promise<
  ResponseType<
    Pick<AccountingFiguresResponseOutput, "debtLeft" | "nextInstalments">
  >
> {
  const report = await DebtListRepository.list(
    { companyId },
    user.id,
    logger,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { currencyTotals, facilities } = report.data;
  const link = {
    tool: "treasury-debt-list",
    label: debtTranslation.scopedT(locale).t("list.title"),
    data: { companyId },
  };
  const due = facilities
    .flatMap(({ id, name, currency: code, nextDueDate, nextPayment }) =>
      nextDueDate && nextPayment
        ? [{ id, name, code, nextDueDate, nextPayment }]
        : [],
    )
    .toSorted((a, b) => (a.nextDueDate < b.nextDueDate ? -1 : 1));
  return success({
    debtLeft: moneyFigure(
      currencyTotals.map((row) => ({
        currency: row.currency,
        amount: Number(row.remainingPrincipal),
      })),
      currency,
      { better: "lower", link },
    ),
    nextInstalments: {
      kind: "records",
      columns: [
        textColumn("loan", t("get.figures.nextInstalments.loan")),
        dateColumn("due", t("get.figures.nextInstalments.due")),
        ...moneyColumns("amount", t("get.figures.receivablesByAge.amount")),
      ],
      rows: due.map(({ id, name, code, nextDueDate, nextPayment }) => ({
        key: id,
        cells: {
          loan: name,
          due: nextDueDate,
          amount: Number(nextPayment),
          currency: code,
        },
      })),
      filteredTotal: due.length,
      nextCursor: null,
      link,
    },
  });
}

/** The whole year of the budget, because a plan is made for a year. */
/** Counts what the list shows this person, so a tile never promises more. */
async function readExpenses(
  { companyId, locale, t }: Scope,
  scope:
    | typeof ExpenseReportScope.TO_APPROVE
    | typeof ExpenseReportScope.TO_REIMBURSE,
  user: JwtPrivatePayloadType,
  logger: EndpointLogger,
): Promise<ResponseType<AccountingFiguresResponseOutput["expensesToApprove"]>> {
  const report = await ExpenseReportListRepository.listReports(
    { companyId, scope, page: 1, pageSize: 1 },
    user.id,
    logger,
    locale,
  );
  return report.success
    ? success(
        countFigure(report.data.total, {
          better: "lower",
          link: {
            tool: EXPENSE_REPORTS_ALIAS,
            label: t("get.figures.expensesToApprove.link"),
            data: { companyId, scope },
          },
        }),
      )
    : report;
}

async function readPlan(
  { companyId, locale, t }: Scope,
  user: JwtPrivatePayloadType,
  logger: EndpointLogger,
): Promise<ResponseType<AccountingFiguresResponseOutput["planAndActual"]>> {
  const report = await BudgetVarianceRepository.getVariance(
    { companyId },
    user.id,
    logger,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { data } = report;
  const currency = data.reportCurrency;
  const amount = (id: "plan" | "actual" | "difference"): SenseColumn => ({
    id,
    type: "number",
    nullable: false,
    label: t(`get.figures.planAndActual.${id}`),
    currencyColumn: "currency",
  });
  const row = (
    key: "income" | "costs" | "profit",
    plan: number,
    actual: number,
    difference: number,
  ): NonNullable<
    AccountingFiguresResponseOutput["planAndActual"]
  >["rows"][number] => ({
    key,
    cells: {
      name: t(`get.figures.${key}.label`),
      plan,
      actual,
      difference,
      currency,
    },
  });
  const rows = data.budgetIdOut
    ? [
        row(
          "income",
          data.totalBudgetRevenue,
          data.totalActualRevenue,
          data.revenueVariance,
        ),
        row(
          "costs",
          data.totalBudgetExpenses,
          data.totalActualExpenses,
          data.expenseVariance,
        ),
        row(
          "profit",
          data.budgetNetProfit,
          data.actualNetProfit,
          data.netProfitVariance,
        ),
      ]
    : [];
  return success({
    kind: "groups",
    columns: [
      textColumn(
        "name",
        [data.budgetName, data.fiscalYear].filter(Boolean).join(" · "),
      ),
      amount("plan"),
      amount("actual"),
      amount("difference"),
      { id: "currency", type: "text", nullable: true },
    ],
    rows,
    filteredTotal: rows.length,
    nextCursor: null,
    link: {
      tool: "finance-budget-variance",
      label: budgetTranslation.scopedT(locale).t("variance.title"),
      data: { companyId },
    },
  });
}
