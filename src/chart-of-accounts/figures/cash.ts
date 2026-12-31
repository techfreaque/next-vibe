/** Money the company has, expects and owes. */

import "server-only";

import { and, count, eq, inArray, sql } from "drizzle-orm";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import {
  countFigure,
  dateColumn,
  moneyColumns,
  moneyFigure,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import { bankStatementLines } from "@/finance/bank/db";
import { scopedTranslation as bankTranslation } from "@/finance/bank/i18n";
import { openBankLine } from "@/finance/bank/shared/open-line";
import { scopedTranslation as cashBookTranslation } from "@/finance/cash-book/i18n";
import { CashBookRepository } from "@/finance/cash-book/repository";
import { CASH_FLOW_FORECAST_ALIAS } from "@/finance/cash-forecast/definition";
import { cashForecastFigures } from "@/finance/cash-forecast/figures";
import { CashForecastRepository } from "@/finance/cash-forecast/repository";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import { scopedTranslation as debtTranslation } from "@/finance/treasury/debt/i18n";
import { DebtListRepository } from "@/finance/treasury/debt/list/repository";

import { accountNodes, journalEntries, journalEntryLines } from "../db";
import { AccountSubtype, AccountType } from "../enum";
import { scopedTranslation as cashFlowTranslation } from "../reports/cash-flow/i18n";
import { CASH_FLOW_ALIAS } from "../reports/cash-flow/layout";
import { CashFlowRepository } from "../reports/cash-flow/repository";
import { debitMovement, postedLines } from "./ledger";
import {
  type FigureReader,
  type Figures,
  groupsFigure,
  isoDay,
  linkDays,
  rangeOr,
  type Scope,
  statementDays,
} from "./shared";

const BANK_LINES_ALIAS = "bank-statement-lines";

export const cashReaders: readonly FigureReader[] = [
  { figures: ["cashBalance"], read: readCashBalance },
  { figures: ["openBankLines"], read: readOpenBankLines },
  { figures: ["cashDesks", "cashDeskBalance"], read: readCashDesks },
  {
    figures: [
      "cashIn30Days",
      "cashForecast",
      "forecastStartingCash",
      "forecastHorizons",
      "forecastBuckets",
      "forecastWarnings",
    ],
    read: readForecast,
  },
  {
    figures: ["cashFlow", "openingCash", "closingCash"],
    read: readCashFlow,
  },
  { figures: ["debtLeft", "nextInstalments"], read: readDebt },
];

async function readCashBalance(scope: Scope): Promise<ResponseType<Figures>> {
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
  return success({
    cashBalance: moneyFigure(rows, currency, {
      note: lastPosted
        ? t("get.figures.cashBalance.lastPosted", {
            timestamp: formatDocDate(lastPosted, locale),
          })
        : undefined,
      link: { tool: BANK_LINES_ALIAS, data: { companyId } },
    }),
  });
}

async function readForecast({
  companyId,
  currency,
  forecastAsOfDate,
  forecastCurrency,
  forecastAdjustDelay,
  asked,
  now,
  user,
  logger,
  locale,
  t,
}: Scope): Promise<ResponseType<Figures>> {
  const asOfDate =
    forecastAsOfDate ??
    (forecastCurrency && asked
      ? isoDay(new Date(asked.to.getTime() - 86_400_000))
      : isoDay(now));
  const report = await CashForecastRepository.getForecast(
    {
      companyId,
      asOfDate,
      currency: forecastCurrency,
      usePaymentDelayAdjustment: forecastAdjustDelay,
    },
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
    data: {
      companyId,
      asOfDate,
      ...(forecastCurrency ? { currency: forecastCurrency } : {}),
    },
  };
  const days = [
    { date: asOfDate, cash: startingCash },
    ...[horizon30, horizon60, horizon90].map((horizon) => ({
      date: horizon.endDate,
      cash: horizon.projectedClosingCash,
    })),
  ];
  return success({
    ...cashForecastFigures(report.data, locale),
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

async function readCashFlow(scope: Scope): Promise<ResponseType<Figures>> {
  const { companyId, user, logger, locale, t, statement } = scope;
  const range = rangeOr(scope, "this-year");
  const days = statementDays(scope, range);
  const report = await CashFlowRepository.getCashFlow(
    { companyId, ...days, currency: statement?.currency },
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
  const link = {
    tool: CASH_FLOW_ALIAS,
    label: cashFlowTranslation.scopedT(locale).t("title"),
    data: {
      companyId,
      ...linkDays(days),
      ...(statement?.currency ? { currency: statement.currency } : {}),
    },
  };
  const cash = (amount: number): Figures["openingCash"] =>
    moneyFigure(
      [{ currency: data.reportCurrency, amount }],
      data.reportCurrency,
      { range, link },
    );
  return success({
    openingCash: cash(data.openingCash),
    closingCash: cash(data.closingCash),
    cashFlow: groupsFigure(
      t("get.figures.cashFlow.label"),
      moneyColumns("amount", t("get.figures.receivablesByAge.amount")),
      rows.map(({ key, amount }) => ({
        key,
        cells: {
          name: t(`get.figures.cashFlow.${key}`),
          amount,
          currency: data.reportCurrency,
        },
      })),
      link,
      range,
    ),
  });
}

async function readDebt({
  companyId,
  currency,
  user,
  logger,
  locale,
  t,
}: Scope): Promise<ResponseType<Figures>> {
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

/** Counts the lines the bank page lists as open. That page shows one account. */
async function readOpenBankLines({
  companyId,
  locale,
}: Scope): Promise<ResponseType<Figures>> {
  const accounts = await db
    .select({ accountId: bankStatementLines.accountId, open: count() })
    .from(bankStatementLines)
    .where(and(eq(bankStatementLines.companyId, companyId), openBankLine))
    .groupBy(bankStatementLines.accountId);
  const [only, ...others] = accounts;
  return success({
    openBankLines: countFigure(
      accounts.reduce((sum, { open }) => sum + open, 0),
      {
        better: "lower",
        link: {
          tool: BANK_LINES_ALIAS,
          label: bankTranslation.scopedT(locale).t("list.title"),
          data: {
            companyId,
            status: "open",
            ...(only && others.length === 0
              ? { accountId: only.accountId }
              : {}),
          },
        },
      },
    ),
  });
}

/** Only for those who may open the cash book itself. */
async function readCashDesks({
  companyId,
  cashDeskId,
  role,
  locale,
  t,
}: Scope): Promise<ResponseType<Figures>> {
  if (!canManageCompanyDocuments(role)) {
    return success({});
  }
  const desks = await CashBookRepository.desks(db, companyId);
  const selected = cashDeskId
    ? desks.find(({ desk }) => desk.id === cashDeskId)
    : desks[0];
  return success({
    cashDeskBalance: selected
      ? {
          kind: "scalar",
          unit: {
            kind: "money",
            currency: selected.desk.currency,
            precision: 4,
            scale: "decimal",
          },
          current: { value: selected.balance, state: "ready" },
          baseline: null,
          note: `${selected.desk.code} · ${selected.desk.currency}`,
        }
      : undefined,
    cashDesks: groupsFigure(
      t("get.figures.cashDesks.desk"),
      moneyColumns("cash", t("get.figures.cashForecast.cash")),
      desks.map(({ desk, balance }) => ({
        key: desk.id,
        cells: {
          name: desk.code,
          cash: Number(balance),
          currency: desk.currency,
        },
        link: { tool: "cash-book", data: { companyId, deskId: desk.id } },
      })),
      {
        tool: "cash-book",
        label: cashBookTranslation.scopedT(locale).t("title"),
        data: { companyId },
      },
    ),
  });
}
