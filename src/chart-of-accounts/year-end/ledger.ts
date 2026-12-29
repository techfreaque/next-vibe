import "server-only";

import { and, asc, eq, gte, inArray, lt, type SQL, sql } from "drizzle-orm";

import {
  accountingPeriods,
  accountNodes,
  coaTemplateNodes,
  coaTemplates,
  journalEntries,
  journalEntryLines,
} from "../db";
import { AccountType, ledgerEntryStatuses, LineType } from "../enum";
import type { LedgerTransaction } from "../shared/ledger-write";
import type { YearEndProfile } from "./profile";

export interface ClosingAccount {
  id: string;
  code: string;
  name: string;
  type: (typeof AccountType)[keyof typeof AccountType];
  active: boolean;
  postable: boolean;
  system: boolean;
  templateCode: string | null;
  templateType: (typeof AccountType)[keyof typeof AccountType] | null;
  templateCountry: string | null;
}

export async function readClosingAccounts(
  tx: LedgerTransaction,
  companyId: string,
  lockForPosting: boolean,
): Promise<ClosingAccount[]> {
  const accounts = tx
    .select({
      id: accountNodes.id,
      code: accountNodes.code,
      name: accountNodes.name,
      type: accountNodes.type,
      active: accountNodes.isActive,
      postable: accountNodes.isPostable,
      system: accountNodes.isSystem,
      templateCode: coaTemplateNodes.code,
      templateType: coaTemplateNodes.type,
      templateCountry: coaTemplates.country,
    })
    .from(accountNodes)
    .leftJoin(
      coaTemplateNodes,
      eq(coaTemplateNodes.id, accountNodes.templateNodeId),
    )
    .leftJoin(coaTemplates, eq(coaTemplates.id, coaTemplateNodes.templateId))
    .where(eq(accountNodes.companyId, companyId))
    .orderBy(asc(accountNodes.code));
  return lockForPosting
    ? await accounts.for("share", { of: accountNodes })
    : await accounts;
}

export function isTechnicalAccount(
  account: ClosingAccount,
  code: string,
  templateCountry: string,
): boolean {
  // The regional chart deliberately marks these as unavailable to manual posting.
  return (
    account.code === code &&
    account.type === AccountType.EQUITY &&
    account.active &&
    !account.postable &&
    account.system &&
    account.templateCountry === templateCountry &&
    account.templateCode === code &&
    account.templateType === AccountType.EQUITY
  );
}

export interface ClosingLedger {
  rows: Array<{
    accountId: string;
    currency: string;
    opening: string;
    debit: string;
    credit: string;
    original: string;
  }>;
  audit:
    | {
        valuationGap: boolean;
        invalid: boolean;
        taxMismatch: boolean;
        count: string;
        signature: string;
      }
    | undefined;
}

function units(amount: SQL): SQL<string> {
  return sql<string>`(coalesce(sum(${amount}), 0) * 10000)::numeric(30, 0)::text`;
}

export async function readClosingLedger(
  tx: LedgerTransaction,
  companyId: string,
  currency: string,
  from: Date,
  next: Date,
  priorOpening: string | null,
  profile: YearEndProfile | undefined,
): Promise<ClosingLedger> {
  const conditions = and(
    eq(journalEntries.companyId, companyId),
    inArray(journalEntries.status, ledgerEntryStatuses),
    lt(journalEntries.date, next),
  );
  const correctlyValued = sql`(
    ${journalEntryLines.currency} ~ '^[A-Z]{3}$'
    and ${journalEntryLines.amount} > 0
    and ${journalEntryLines.amount} < 10000000000
    and (
      (${journalEntryLines.currency} = ${currency}
        and (
          (${journalEntryLines.functionalAmount} is null and ${journalEntryLines.functionalCurrency} is null)
          or (${journalEntryLines.functionalAmount} = ${journalEntryLines.amount}
            and ${journalEntryLines.functionalCurrency} = ${currency})
        ))
      or
      (${journalEntryLines.currency} <> ${currency}
        and ${journalEntryLines.functionalCurrency} = ${currency}
        and ${journalEntryLines.functionalAmount} > 0
        and ${journalEntryLines.functionalAmount} < 10000000000
        and ${journalEntryLines.exchangeRate} > 0
        and ${journalEntryLines.exchangeRate} < 100000000)
    )
  )`;
  const value = sql`case when ${correctlyValued}
    then coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount})
    else 0 end`;
  const signed = sql`case when ${journalEntryLines.type} = ${LineType.DEBIT}
    then (${value}) else -(${value}) end`;
  const isMovement = sql`(
    ${gte(journalEntries.date, from)} and ${journalEntries.id} is distinct from ${priorOpening}
  )`;
  // Direct profiles have no current-tax payable pairing to audit.
  const currentTax =
    profile?.style === "technical"
      ? sql`substring(${accountNodes.code}, 1, 3) = ${profile.currentTaxExpense}`
      : sql`false`;
  const payableTax =
    profile?.style === "technical"
      ? sql`substring(${accountNodes.code}, 1, 3) = ${profile.currentTaxPayable}`
      : sql`false`;

  const entryAudit = tx
    .select({
      id: journalEntries.id,
      currencyGap: sql<boolean>`bool_or(${correctlyValued} is not true)`.as(
        "currency_gap",
      ),
      invalid: sql<boolean>`count(${journalEntryLines.id}) < 2 or bool_or(
        ${accountNodes.companyId} is distinct from ${companyId}
        or ${accountingPeriods.companyId} is distinct from ${companyId}
        or ${journalEntries.date}::date not between
           ${accountingPeriods.startDate}::date and ${accountingPeriods.endDate}::date
        or ${journalEntryLines.type} not in (${LineType.DEBIT}, ${LineType.CREDIT})
      )`.as("invalid"),
      net: sql<string>`sum(${signed})`.as("net"),
      taxMismatch: sql<boolean>`(
        ${gte(journalEntries.date, from)}
        and count(*) filter (where ${currentTax}) > 0
        and sum(case when ${currentTax} or ${payableTax} then ${signed} else 0 end) <> 0
      )`.as("tax_mismatch"),
      signature: sql<string>`md5(jsonb_build_array(
        ${journalEntries.id}, ${journalEntries.periodId}, ${journalEntries.date},
        ${journalEntries.status}, ${journalEntries.sourceType}, ${journalEntries.sourceId},
        jsonb_agg(jsonb_build_array(
          ${journalEntryLines.id}, ${journalEntryLines.accountId}, ${journalEntryLines.type},
          ${journalEntryLines.amount}, ${journalEntryLines.currency}, ${journalEntryLines.functionalAmount},
          ${journalEntryLines.functionalCurrency}, ${journalEntryLines.exchangeRate}
        ) order by ${journalEntryLines.id})
      )::text)`.as("signature"),
    })
    .from(journalEntries)
    .leftJoin(
      journalEntryLines,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .leftJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .leftJoin(
      accountingPeriods,
      eq(accountingPeriods.id, journalEntries.periodId),
    )
    .where(conditions)
    .groupBy(journalEntries.id)
    .as("entry_audit");
  const [audit] = await tx
    .select({
      valuationGap: sql<boolean>`coalesce(bool_or(${entryAudit.currencyGap}), false)`,
      invalid: sql<boolean>`coalesce(bool_or(${entryAudit.invalid} or ${entryAudit.net} <> 0), false)`,
      taxMismatch: sql<boolean>`coalesce(bool_or(${entryAudit.taxMismatch}), false)`,
      count: sql<string>`count(*)::text`,
      signature: sql<string>`md5(coalesce(string_agg(${entryAudit.signature}, '' order by ${entryAudit.id}), ''))`,
    })
    .from(entryAudit);

  const rows = await tx
    .select({
      accountId: journalEntryLines.accountId,
      currency: journalEntryLines.currency,
      opening: units(sql`case when ${isMovement} then 0 else ${signed} end`),
      debit: units(
        sql`case when ${isMovement} and ${journalEntryLines.type} = ${LineType.DEBIT} then ${value} else 0 end`,
      ),
      credit: units(
        sql`case when ${isMovement} and ${journalEntryLines.type} = ${LineType.CREDIT} then ${value} else 0 end`,
      ),
      original:
        units(sql`case when ${journalEntryLines.amount} < 10000000000 then
        case when ${journalEntryLines.type} = ${LineType.DEBIT}
        then ${journalEntryLines.amount} else -${journalEntryLines.amount} end else 0 end`),
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, journalEntryLines.journalEntryId),
    )
    .where(conditions)
    .groupBy(journalEntryLines.accountId, journalEntryLines.currency)
    .orderBy(asc(journalEntryLines.accountId), asc(journalEntryLines.currency));
  return { rows, audit };
}
