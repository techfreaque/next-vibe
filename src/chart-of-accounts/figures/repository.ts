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
import { moneyFigure, wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import type { EndpointLogger } from "next-vibe/logger/types";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { accountNodes, journalEntries, journalEntryLines } from "../db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  ledgerEntryStatuses,
  LineType,
} from "../enum";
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

type Status = NonNullable<AccountingFiguresResponseOutput["books"]>;

export class AccountingFiguresRepository {
  static async read(
    userId: string,
    data: AccountingFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AccountingFiguresResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const access = await CompanyAuthRepository.openCompany(
      userId,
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
      const [cashBalance, profit, books] = await Promise.all([
        wantsFigure(data.figures, "cashBalance")
          ? readCashBalance(scope)
          : undefined,
        wantsFigure(data.figures, "profit")
          ? readProfit(scope, data.range ?? thisMonth(now))
          : undefined,
        wantsFigure(data.figures, "books") ? readBooks(scope) : undefined,
      ]);
      return success({ cashBalance, profit, books });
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

async function readProfit(
  scope: Scope,
  range: Range,
): Promise<AccountingFiguresResponseOutput["profit"]> {
  const { companyId, currency, now } = scope;
  const rows = await db
    .select({
      currency: journalEntryLines.currency,
      amount: sql`coalesce(-sum(${debitMovement}), 0)`.mapWith(Number),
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
        gte(journalEntries.date, range.from),
        lt(journalEntries.date, range.to),
      ),
    )
    .groupBy(journalEntryLines.currency);
  const lastDay = new Date(range.to.getTime() - 1);
  return moneyFigure(rows, currency, {
    range,
    link: {
      tool: "coa-profit-loss",
      data: {
        companyId,
        from: isoDay(range.from),
        to: isoDay(lastDay < now ? lastDay : now),
      },
    },
  });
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
