import "server-only";

import {
  and,
  asc,
  eq,
  exists,
  gte,
  inArray,
  lt,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import type { db } from "next-vibe/database";

import {
  accountingPeriods,
  accountNodes,
  coaTemplateNodes,
  coaTemplates,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  JournalEntryStatus,
  ledgerEntryStatuses,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { nextAccountingDay } from "@/chart-of-accounts/shared/journal-validation";
import {
  ledgerNetDebitUnits,
  ledgerProfitLossConditions,
  resolveLedgerReportScope,
} from "@/chart-of-accounts/shared/report-currency";

import type { LedgerSource } from "./calculation";
import type { Blocker } from "./model";

export type LedgerReader = Pick<typeof db, "select" | "selectDistinct">;

function inBookedPeriod(companyId: string): SQL {
  return sql`${accountingPeriods.companyId} = ${companyId}
    and ${journalEntries.date}::date between ${accountingPeriods.startDate}::date and ${accountingPeriods.endDate}::date`;
}

async function ledgerFindings(
  reader: LedgerReader,
  companyId: string,
  from: Date,
  until: Date,
  currency: string | null,
): Promise<Blocker[]> {
  const periods = await reader
    .select({
      id: accountingPeriods.id,
      from: sql<string>`${accountingPeriods.startDate}::date::text`,
      through: sql<string>`${accountingPeriods.endDate}::date::text`,
      status: accountingPeriods.status,
    })
    .from(accountingPeriods)
    .where(
      and(
        eq(accountingPeriods.companyId, companyId),
        gte(accountingPeriods.endDate, from),
        lt(accountingPeriods.startDate, until),
      ),
    )
    .orderBy(asc(accountingPeriods.startDate));
  let next = from.toISOString().slice(0, 10);
  const continuous = periods.every((period) => {
    const matches = period.from === next && period.through >= period.from;
    next = nextAccountingDay(new Date(period.through))
      .toISOString()
      .slice(0, 10);
    return matches;
  });
  const closed =
    continuous &&
    next === until.toISOString().slice(0, 10) &&
    periods.every(
      (period) =>
        period.status === PeriodStatus.CLOSED ||
        period.status === PeriodStatus.LOCKED,
    );
  const inWindow = or(
    and(gte(journalEntries.date, from), lt(journalEntries.date, until)),
    periods.length > 0
      ? inArray(
          journalEntries.periodId,
          periods.map((period) => period.id),
        )
      : undefined,
  );
  const original = journalEntryLines.amount;
  const translated = journalEntryLines.functionalAmount;
  const rate = journalEntryLines.exchangeRate;
  const validCurrency = sql`case
    when ${journalEntryLines.currency} = ${currency} then
      (${translated} is null and ${journalEntryLines.functionalCurrency} is null and (${rate} is null or ${rate} = 1))
      or (${translated} = ${original} and ${journalEntryLines.functionalCurrency} = ${currency} and (${rate} is null or ${rate} = 1))
    else ${journalEntryLines.currency} ~ '^[A-Z]{3}$'
      and ${journalEntryLines.functionalCurrency} = ${currency}
      and ${translated}::text ~ '^[0-9]+([.][0-9]+)?$'
      and ${rate}::text ~ '^[0-9]+([.][0-9]+)?$'
      and ${translated} > 0 and ${rate} > 0
      and ${translated} = round(${original} * ${rate}, 4)
    end`;
  const direction = sql`case ${journalEntryLines.type}
    when ${LineType.DEBIT} then 1 when ${LineType.CREDIT} then -1 end`;
  const perJournal = reader
    .select({
      draft:
        sql<boolean>`${journalEntries.status} = ${JournalEntryStatus.DRAFT}`.as(
          "draft",
        ),
      validPeriod:
        sql<boolean>`bool_and(${accountingPeriods.id} is not null)`.as(
          "valid_period",
        ),
      validLines:
        sql<boolean>`count(${journalEntryLines.journalEntryId}) >= 2 and bool_and(
      (${accountNodes.id} is not null and ${direction} is not null
      and ${original}::text ~ '^[0-9]+([.][0-9]+)?$' and ${original} > 0) is true
    )`.as("valid_lines"),
      validCurrency: sql<boolean>`bool_and((${validCurrency}) is true)`.as(
        "valid_currency",
      ),
      balance:
        sql<string>`sum(${direction} * coalesce(${translated}, ${original}))`.as(
          "balance",
        ),
    })
    .from(journalEntries)
    .leftJoin(
      accountingPeriods,
      and(
        eq(journalEntries.periodId, accountingPeriods.id),
        inBookedPeriod(companyId),
      ),
    )
    .leftJoin(
      journalEntryLines,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .leftJoin(
      accountNodes,
      and(
        eq(journalEntryLines.accountId, accountNodes.id),
        eq(accountNodes.companyId, companyId),
      ),
    )
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        inWindow,
        inArray(journalEntries.status, [
          ...ledgerEntryStatuses,
          JournalEntryStatus.DRAFT,
        ]),
      ),
    )
    .groupBy(journalEntries.id, journalEntries.status)
    .as("per_journal");
  const [findings] = await reader
    .select({
      draft: sql<boolean>`coalesce(bool_or(${perJournal.draft}), false)`,
      period: sql<boolean>`coalesce(bool_or(not ${perJournal.validPeriod}), false)`,
      valuation: sql<boolean>`coalesce(bool_or(not ${perJournal.draft} and ${perJournal.validLines} and not ${perJournal.validCurrency}), false)`,
      balance: sql<boolean>`coalesce(bool_or(not ${perJournal.draft} and
      (not ${perJournal.validLines} or (${perJournal.validCurrency} and ${perJournal.balance} is distinct from 0))), false)`,
    })
    .from(perJournal);
  const blockers: Blocker[] = [];
  if (!closed || findings?.draft) {
    blockers.push("openBooks");
  }
  if (findings?.period) {
    blockers.push("ledgerPeriods");
  }
  if (findings?.balance) {
    blockers.push("ledgerBalance");
  }
  if (!currency || findings?.valuation) {
    blockers.push("mixedCurrency");
  }
  return blockers;
}

export async function loadIncomeLedger(
  reader: LedgerReader,
  company: { id: string; currency: string | null },
  from: Date,
  until: Date,
  statutoryCurrency: string | undefined,
): Promise<LedgerSource> {
  const functional = company.currency?.trim().toUpperCase() ?? null;
  const declared =
    functional && /^[A-Z]{3}$/u.test(functional) ? functional : null;
  const blockers = statutoryCurrency
    ? await ledgerFindings(reader, company.id, from, until, declared)
    : [];
  if (
    statutoryCurrency &&
    declared !== statutoryCurrency &&
    !blockers.includes("mixedCurrency")
  ) {
    blockers.push("mixedCurrency");
  }
  if (declared === statutoryCurrency && blockers.includes("mixedCurrency")) {
    return { currency: declared, accounts: [], blockers };
  }
  const conditions = ledgerProfitLossConditions(company.id, from, until);
  conditions.push(
    exists(
      reader
        .select({ id: accountingPeriods.id })
        .from(accountingPeriods)
        .where(
          and(
            eq(accountingPeriods.id, journalEntries.periodId),
            inBookedPeriod(company.id),
          ),
        ),
    ),
  );
  const scope =
    statutoryCurrency && declared && !blockers.includes("mixedCurrency")
      ? {
          reportCurrency: declared,
          useFunctionalAmount: true,
          filterCurrency: null,
        }
      : await resolveLedgerReportScope(declared, conditions, undefined, reader);
  if (!scope) {
    if (!blockers.includes("mixedCurrency")) {
      blockers.push("mixedCurrency");
    }
    return {
      currency: declared ?? statutoryCurrency ?? "",
      accounts: [],
      blockers,
    };
  }
  if (scope.filterCurrency) {
    conditions.push(eq(journalEntryLines.currency, scope.filterCurrency));
  }
  const accounts = await reader
    .select({
      code: accountNodes.code,
      type: accountNodes.type,
      templateCode: coaTemplateNodes.code,
      templateCountry: coaTemplates.country,
      debitUnits: ledgerNetDebitUnits(scope),
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(journalEntryLines.accountId, accountNodes.id))
    .leftJoin(
      coaTemplateNodes,
      eq(accountNodes.templateNodeId, coaTemplateNodes.id),
    )
    .leftJoin(coaTemplates, eq(coaTemplateNodes.templateId, coaTemplates.id))
    .where(and(...conditions))
    .groupBy(
      accountNodes.code,
      accountNodes.type,
      coaTemplateNodes.code,
      coaTemplates.country,
    )
    .orderBy(asc(accountNodes.code));
  if (accounts.some((account) => !/^-?\d+$/u.test(account.debitUnits))) {
    if (!blockers.includes("ledgerBalance")) {
      blockers.push("ledgerBalance");
    }
    return { currency: scope.reportCurrency, accounts: [], blockers };
  }
  return { currency: scope.reportCurrency, accounts, blockers };
}
