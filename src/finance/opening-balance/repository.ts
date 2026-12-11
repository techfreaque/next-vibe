/**
 * Opening balances for a company moving onto this ledger: one balanced
 * OPENING_BALANCE journal entry from the trial balance plus the open customer
 * invoices and supplier bills as documents, so aging, payments and bank
 * matching work on them from day one.
 *
 * Each open item also gets a zero-effect anchor entry (Dr and Cr the same
 * control account, sourceType AR_INVOICE / AP_BILL, sourceId = document). The
 * receivable or payable itself sits in the opening entry; the anchor only gives
 * record-payment, bill pay and FX settlement the document-level control line
 * and historical rate they read.
 */

import "server-only";

import { createHash, randomUUID } from "node:crypto";

import {
  and,
  asc,
  desc,
  eq,
  gte,
  inArray,
  isNull,
  lt,
  ne,
  type SQL,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { lookupExchangeRate } from "@/chart-of-accounts/exchange-rates/ecb";
import {
  type AutoPostLine,
  postJournalEntry,
} from "@/chart-of-accounts/shared/auto-post";
import {
  accountingDay,
  nextAccountingDay,
} from "@/chart-of-accounts/shared/journal-validation";
import { writeJournalReversal } from "@/chart-of-accounts/shared/ledger-reversal";
import {
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { companies, type CompanyMember } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import {
  getBillPaymentsSubquery,
  getInvoiceOpenBalanceParts,
} from "@/finance/document-balance";
import { paymentBills, paymentInvoices } from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";

import { scopedTranslation } from "./i18n";
import {
  type AccountRow,
  type ItemRow,
  type OpeningImportRecord,
  type OpeningIssue,
  type OpeningItemMetadata,
  type OpeningItemType,
  type OpeningPreview,
  type OpeningReceipt,
  type OpeningReverseResult,
} from "./model";
import {
  centsToAmount,
  normalizeIdentifier,
  normalizeName,
  parseCents,
  parseIsoDay,
  parseItemType,
  parseRate,
  parseTable,
} from "./parse";

type Reader = Pick<typeof db, "select">;
type Currency = (typeof CurrenciesArr)[number];

export interface OpeningInput {
  companyId: string;
  goLiveDate: Date;
  trialBalance: string;
  openItems?: string;
  acceptDifference?: boolean;
  differenceReason?: string;
}

interface CompanyInfo {
  id: string;
  name: string;
  currency: string;
}

interface PlannedItem {
  type: OpeningItemType;
  partnerName: string;
  partnerVat: string | null;
  partnerId: string | null;
  documentNumber: string;
  issueDate: Date;
  dueDate: Date | null;
  currency: Currency;
  openCents: number;
  originalCents: number | null;
  exchangeRate: number;
  functionalCents: number;
  /** Control account (receivables or payables) the item is anchored to. */
  accountId: string | null;
}

interface OpeningPlan {
  preview: OpeningPreview;
  lines: { accountId: string; type: AutoPostLine["type"]; cents: number }[];
  items: PlannedItem[];
  periodId: string | null;
}

const currencySchema = z.enum(CurrenciesArr);
const MEMO_PREFIX = "Opening balance import ";
const REASON_PREFIX = "Accepted difference: ";

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function dayBefore(date: Date): Date {
  const day = accountingDay(date);
  day.setUTCDate(day.getUTCDate() - 1);
  return day;
}

function memoFor(importKey: string, reason: string | null): string {
  return reason
    ? `${MEMO_PREFIX}${importKey}\n${REASON_PREFIX}${reason}`
    : `${MEMO_PREFIX}${importKey}`;
}

function memoKey(memo: string | null): string | null {
  const first = memo?.split("\n")[0] ?? "";
  return first.startsWith(MEMO_PREFIX) ? first.slice(MEMO_PREFIX.length) : null;
}

function memoReason(memo: string | null): string | null {
  const line = memo
    ?.split("\n")
    .find((value) => value.startsWith(REASON_PREFIX));
  return line ? line.slice(REASON_PREFIX.length) : null;
}

export class OpeningBalanceRepository {
  private static async company(
    userId: string,
    companyId: string,
    minimumRole: CompanyMember["role"],
    logger: EndpointLogger,
    locale: CountryLanguage,
    client: Reader = db,
  ): Promise<ResponseType<CompanyInfo>> {
    const { t } = scopedTranslation.scopedT(locale);
    const member = await CompanyAuthRepository.requireMember(
      userId,
      companyId,
      minimumRole,
      logger,
      locale,
      client,
    );
    if (!member.success) {
      return fail({
        message: t("errors.forbidden"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const [company] = await client
      .select({
        id: companies.id,
        name: companies.name,
        currency: companies.currency,
      })
      .from(companies)
      .where(eq(companies.id, companyId))
      .limit(1);
    if (!company) {
      return fail({
        message: t("errors.forbidden"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    return success({
      id: company.id,
      name: company.name,
      currency: (company.currency ?? "EUR").trim().toUpperCase(),
    });
  }

  private static async openPeriod(
    client: Reader,
    companyId: string,
    date: Date,
  ): Promise<string | null> {
    const [period] = await client
      .select({ id: accountingPeriods.id })
      .from(accountingPeriods)
      .where(
        and(
          eq(accountingPeriods.companyId, companyId),
          eq(accountingPeriods.status, PeriodStatus.OPEN),
          lt(accountingPeriods.startDate, nextAccountingDay(date)),
          gte(accountingPeriods.endDate, accountingDay(date)),
        ),
      )
      .orderBy(asc(accountingPeriods.startDate), asc(accountingPeriods.id))
      .limit(1);
    return period?.id ?? null;
  }

  /** The posted opening entry of the company that is not reversed. */
  private static async activeImport(
    client: Reader,
    companyId: string,
  ): Promise<{
    id: string;
    sourceId: string | null;
    memo: string | null;
    entryNumber: string;
  } | null> {
    const [entry] = await client
      .select({
        id: journalEntries.id,
        sourceId: journalEntries.sourceId,
        memo: journalEntries.memo,
        entryNumber: journalEntries.entryNumber,
      })
      .from(journalEntries)
      .where(
        and(
          eq(journalEntries.companyId, companyId),
          eq(journalEntries.sourceType, JournalSourceType.OPENING_BALANCE),
          eq(journalEntries.status, JournalEntryStatus.POSTED),
          isNull(journalEntries.reversalOfId),
          isNull(journalEntries.reversedById),
        ),
      )
      .orderBy(desc(journalEntries.createdAt))
      .limit(1);
    return entry ?? null;
  }

  private static async matchPartners(
    client: Reader,
    companyId: string,
    items: readonly {
      type: OpeningItemType;
      name: string;
      vat: string | null;
    }[],
  ): Promise<{ customers: Map<string, string>; vendors: Map<string, string> }> {
    const customers = new Map<string, string>();
    const vendors = new Map<string, string>();
    const pick = (
      rows: readonly { id: string; name: string; vatNumber: string | null }[],
      target: Map<string, string>,
      type: OpeningItemType,
    ): void => {
      for (const item of items.filter((entry) => entry.type === type)) {
        const key = `${item.vat ?? ""}|${normalizeName(item.name)}`;
        const byVat = item.vat
          ? rows.filter(
              (row) =>
                row.vatNumber &&
                normalizeIdentifier(row.vatNumber) === item.vat,
            )
          : [];
        const byName = rows.filter(
          (row) => normalizeName(row.name) === normalizeName(item.name),
        );
        const match =
          byVat.length === 1
            ? byVat[0]
            : byVat.length === 0 && byName.length === 1
              ? byName[0]
              : undefined;
        if (match) {
          target.set(key, match.id);
        }
      }
    };
    if (items.some((item) => item.type === "INVOICE")) {
      pick(
        await client
          .select({
            id: contactPartners.id,
            name: contactPartners.name,
            vatNumber: contactPartners.vatNumber,
          })
          .from(contactPartners)
          .where(
            and(
              eq(contactPartners.companyId, companyId),
              eq(contactPartners.isActive, true),
              isNull(contactPartners.parentId),
            ),
          ),
        customers,
        "INVOICE",
      );
    }
    if (items.some((item) => item.type === "BILL")) {
      pick(
        await client
          .select({
            id: contactPartners.id,
            name: contactPartners.name,
            vatNumber: contactPartners.vatNumber,
          })
          .from(contactPartners)
          .where(
            and(
              eq(contactPartners.companyId, companyId),
              eq(contactPartners.isVendor, true),
              eq(contactPartners.isActive, true),
              isNull(contactPartners.parentId),
            ),
          ),
        vendors,
        "BILL",
      );
    }
    return { customers, vendors };
  }

  /** Reads and validates everything. No writes. Null = unreadable table. */
  private static async plan(
    data: OpeningInput,
    company: CompanyInfo,
    client: Reader,
  ): Promise<OpeningPlan | null> {
    const trialRows = parseTable(data.trialBalance);
    const itemTableRows = parseTable(data.openItems ?? "");
    if (!trialRows || !itemTableRows) {
      return null;
    }
    const goLive = accountingDay(data.goLiveDate);
    const issues = new Set<OpeningIssue>();
    const reason = data.differenceReason?.trim() || null;
    const accepted = data.acceptDifference === true && reason !== null;
    if (data.acceptDifference === true && reason === null) {
      issues.add("reasonRequired");
    }

    // Trial balance -----------------------------------------------------
    const chart = await client
      .select({
        id: accountNodes.id,
        code: accountNodes.code,
        name: accountNodes.name,
        subtype: accountNodes.subtype,
        isPostable: accountNodes.isPostable,
        isActive: accountNodes.isActive,
      })
      .from(accountNodes)
      .where(eq(accountNodes.companyId, company.id))
      .orderBy(asc(accountNodes.code));
    const byCode = new Map(
      chart.map((account) => [account.code.trim(), account]),
    );
    const accounts: AccountRow[] = [];
    const netByAccount = new Map<string, number>();
    let debitCents = 0;
    let creditCents = 0;
    let receivableLedger = 0;
    let payableLedger = 0;
    for (const source of trialRows) {
      const code = source.values.get("accountCode") ?? "";
      const debit = parseCents(source.values.get("debit"));
      const credit = parseCents(source.values.get("credit"));
      const account = byCode.get(code);
      const issue: OpeningIssue | null =
        debit === null || credit === null
          ? "amount"
          : !account
            ? "unknownAccount"
            : !account.isPostable || !account.isActive
              ? "notPostable"
              : null;
      accounts.push({
        row: source.row,
        accountCode: code,
        accountId: account?.id ?? null,
        accountName: account?.name ?? null,
        debit: centsToAmount(debit ?? 0),
        credit: centsToAmount(credit ?? 0),
        issue,
      });
      if (issue || debit === null || credit === null || !account) {
        continue;
      }
      debitCents += debit;
      creditCents += credit;
      netByAccount.set(
        account.id,
        (netByAccount.get(account.id) ?? 0) + debit - credit,
      );
      if (account.subtype === AccountSubtype.ACCOUNTS_RECEIVABLE) {
        receivableLedger += debit - credit;
      }
      if (account.subtype === AccountSubtype.ACCOUNTS_PAYABLE) {
        payableLedger += credit - debit;
      }
    }
    if (trialRows.length === 0) {
      issues.add("emptyTrialBalance");
    }
    if (debitCents !== creditCents) {
      issues.add("unbalanced");
    }
    const lines = chart.flatMap((account) => {
      const net = netByAccount.get(account.id) ?? 0;
      return net === 0
        ? []
        : [
            {
              accountId: account.id,
              type: net > 0 ? LineType.DEBIT : LineType.CREDIT,
              cents: Math.abs(net),
            },
          ];
    });
    if (lines.length < 2 && trialRows.length > 0) {
      issues.add("emptyTrialBalance");
    }

    // Control accounts for the open items. An item may name its account
    // (accountCode column); without one it goes to the receivable/payable
    // account that carries the largest balance in the trial balance, else
    // the first one. When several accounts of a kind carry a balance, every
    // item of that kind must name its account, or settlements would clear
    // the wrong account and leave both off by the same amount.
    const controlCandidates = (
      subtype:
        | typeof AccountSubtype.ACCOUNTS_RECEIVABLE
        | typeof AccountSubtype.ACCOUNTS_PAYABLE,
    ): typeof chart =>
      chart.filter(
        (account) =>
          account.subtype === subtype && account.isPostable && account.isActive,
      );
    const controlsWithBalance = {
      INVOICE: controlCandidates(AccountSubtype.ACCOUNTS_RECEIVABLE).filter(
        (account) => (netByAccount.get(account.id) ?? 0) !== 0,
      ).length,
      BILL: controlCandidates(AccountSubtype.ACCOUNTS_PAYABLE).filter(
        (account) => (netByAccount.get(account.id) ?? 0) !== 0,
      ).length,
    };
    const controlAccount = (
      subtype:
        | typeof AccountSubtype.ACCOUNTS_RECEIVABLE
        | typeof AccountSubtype.ACCOUNTS_PAYABLE,
      sign: 1 | -1,
    ): string | null => {
      const candidates = controlCandidates(subtype);
      const ranked = candidates
        .map((account) => ({
          id: account.id,
          balance: sign * (netByAccount.get(account.id) ?? 0),
        }))
        .toSorted((a, b) => b.balance - a.balance);
      const best = ranked[0];
      return best && best.balance > 0 ? best.id : (candidates[0]?.id ?? null);
    };
    const receivableAccountId = controlAccount(
      AccountSubtype.ACCOUNTS_RECEIVABLE,
      1,
    );
    const payableAccountId = controlAccount(
      AccountSubtype.ACCOUNTS_PAYABLE,
      -1,
    );

    // Open items ----------------------------------------------------------
    const parsedItems = itemTableRows.map((source) => {
      const vatRaw = source.values.get("partnerVat")?.trim() ?? "";
      return {
        source,
        type: parseItemType(source.values.get("type")),
        name: (source.values.get("partnerName") ?? "").trim(),
        vat: vatRaw ? normalizeIdentifier(vatRaw) : null,
        vatRaw: vatRaw || null,
      };
    });
    const partners = await this.matchPartners(
      client,
      company.id,
      parsedItems.flatMap((item) =>
        item.type && item.name
          ? [{ type: item.type, name: item.name, vat: item.vat }]
          : [],
      ),
    );
    const documentNumbers = parsedItems.map((item) =>
      (item.source.values.get("documentNumber") ?? "").trim(),
    );
    const existingInvoices = new Set(
      (
        await client
          .select({ number: paymentInvoices.invoiceNumber })
          .from(paymentInvoices)
          .where(
            and(
              eq(paymentInvoices.companyId, company.id),
              sql`${paymentInvoices.status} <> ${InvoiceStatus.VOID}`,
              inArray(
                paymentInvoices.invoiceNumber,
                documentNumbers.length ? documentNumbers : [""],
              ),
            ),
          )
      ).flatMap(({ number }) => (number ? [number.toUpperCase()] : [])),
    );
    const existingBills = new Set(
      (
        await client
          .select({
            number: paymentBills.billNumber,
            supplier: paymentBills.supplierName,
          })
          .from(paymentBills)
          .where(
            and(
              eq(paymentBills.companyId, company.id),
              ne(paymentBills.status, BillStatus.VOIDED),
              inArray(
                paymentBills.billNumber,
                documentNumbers.length ? documentNumbers : [""],
              ),
            ),
          )
      ).map(
        ({ number, supplier }) =>
          `${(number ?? "").toUpperCase()}|${normalizeName(supplier)}`,
      ),
    );

    // The key covers the input as entered, so the same file maps to the same
    // import even after its documents exist.
    const importKey = createHash("sha256")
      .update(
        JSON.stringify({
          v: 1,
          companyId: company.id,
          goLive: isoDay(goLive),
          accounts: accounts.map((row) => [
            row.accountCode,
            row.debit,
            row.credit,
          ]),
          items: itemTableRows.map((row) =>
            [...row.values.entries()].toSorted(([a], [b]) =>
              a.localeCompare(b),
            ),
          ),
        }),
      )
      .digest("hex");
    const active = await this.activeImport(client, company.id);
    const alreadyApplied =
      active !== null && memoKey(active.memo) === importKey;
    if (active && !alreadyApplied) {
      issues.add("alreadyImported");
    }

    const items: ItemRow[] = [];
    const planned: PlannedItem[] = [];
    const seen = new Set<string>();
    let receivableItems = 0;
    let payableItems = 0;
    /** Item cents per control account, to tie out account by account. */
    const itemsByAccount = new Map<string, number>();
    const lastOpenDay = dayBefore(goLive);
    for (const [index, item] of parsedItems.entries()) {
      const values = item.source.values;
      const documentNumber = documentNumbers[index] ?? "";
      const issueDate = parseIsoDay(values.get("issueDate"));
      const dueRaw = values.get("dueDate")?.trim() ?? "";
      const dueDate = dueRaw ? parseIsoDay(dueRaw) : null;
      const currencyRaw = (values.get("currency") ?? "").trim().toUpperCase();
      const currency = currencySchema.safeParse(
        currencyRaw || company.currency,
      );
      const openCents = parseCents(values.get("openAmount"));
      const originalRaw = values.get("originalAmount")?.trim() ?? "";
      const originalCents = originalRaw ? parseCents(originalRaw) : null;
      const givenRate = parseRate(values.get("exchangeRate"));
      const partnerKey = `${item.vat ?? ""}|${normalizeName(item.name)}`;
      const partnerId =
        item.type === "INVOICE"
          ? (partners.customers.get(partnerKey) ?? null)
          : item.type === "BILL"
            ? (partners.vendors.get(partnerKey) ?? null)
            : null;
      const duplicateKey = `${item.type}|${documentNumber.toUpperCase()}|${normalizeName(item.name)}`;
      const accountCode = values.get("accountCode")?.trim() || null;
      const namedAccount = accountCode ? byCode.get(accountCode) : undefined;
      const itemAccountId = !item.type
        ? null
        : accountCode
          ? namedAccount &&
            namedAccount.isPostable &&
            namedAccount.isActive &&
            namedAccount.subtype ===
              (item.type === "INVOICE"
                ? AccountSubtype.ACCOUNTS_RECEIVABLE
                : AccountSubtype.ACCOUNTS_PAYABLE)
            ? namedAccount.id
            : null
          : item.type === "INVOICE"
            ? receivableAccountId
            : payableAccountId;

      let rate: number | null = null;
      if (currency.success && openCents !== null && givenRate !== "invalid") {
        if (currency.data === company.currency) {
          rate = 1;
        } else if (givenRate !== null) {
          rate = givenRate;
        } else {
          rate =
            (
              await lookupExchangeRate(
                client,
                currency.data,
                company.currency,
                lastOpenDay,
                company.id,
              )
            )?.rate ?? null;
        }
      }
      const functionalCents =
        rate !== null && openCents !== null
          ? Math.round(openCents * rate)
          : null;

      let issue: OpeningIssue | null = null;
      if (!item.type) {
        issue = "itemType";
      } else if (!item.name || !documentNumber) {
        issue = "itemFields";
      } else if (
        openCents === null ||
        openCents <= 0 ||
        (originalRaw !== "" &&
          (originalCents === null || originalCents < openCents))
      ) {
        issue = "amount";
      } else if (
        !issueDate ||
        issueDate.getTime() > lastOpenDay.getTime() ||
        (dueRaw !== "" && !dueDate)
      ) {
        issue = "itemDate";
      } else if (!currency.success) {
        issue = "itemCurrency";
      } else if (
        rate === null ||
        functionalCents === null ||
        functionalCents <= 0
      ) {
        issue = "itemRate";
      } else if (accountCode && !itemAccountId) {
        issue = "itemAccount";
      } else if (
        !accountCode &&
        item.type &&
        controlsWithBalance[item.type] > 1
      ) {
        issue = "itemAccountRequired";
      } else if (seen.has(duplicateKey)) {
        issue = "itemDuplicate";
      } else if (
        !alreadyApplied &&
        (item.type === "INVOICE"
          ? existingInvoices.has(documentNumber.toUpperCase())
          : existingBills.has(
              `${documentNumber.toUpperCase()}|${normalizeName(item.name)}`,
            ))
      ) {
        issue = "itemExists";
      }
      seen.add(duplicateKey);

      items.push({
        row: item.source.row,
        type: item.type,
        partnerName: item.name,
        partnerVat: item.vatRaw,
        partnerId,
        documentNumber,
        accountCode,
        issueDate: issueDate ? isoDay(issueDate) : null,
        dueDate: dueDate ? isoDay(dueDate) : null,
        currency: currency.success ? currency.data : currencyRaw,
        openAmount: centsToAmount(openCents ?? 0),
        originalAmount:
          originalCents === null ? null : centsToAmount(originalCents),
        exchangeRate: rate,
        functionalAmount:
          functionalCents === null ? null : centsToAmount(functionalCents),
        issue,
      });
      if (
        issue ||
        !item.type ||
        !issueDate ||
        !currency.success ||
        openCents === null ||
        rate === null ||
        functionalCents === null
      ) {
        continue;
      }
      if (item.type === "INVOICE") {
        receivableItems += functionalCents;
      } else {
        payableItems += functionalCents;
      }
      if (itemAccountId) {
        itemsByAccount.set(
          itemAccountId,
          (itemsByAccount.get(itemAccountId) ?? 0) + functionalCents,
        );
      }
      planned.push({
        type: item.type,
        partnerName: item.name,
        partnerVat: item.vatRaw,
        partnerId,
        documentNumber,
        issueDate,
        dueDate,
        currency: currency.data,
        openCents,
        originalCents,
        exchangeRate: rate,
        functionalCents,
        accountId: itemAccountId,
      });
    }
    if (planned.some((item) => item.type === "INVOICE" && !item.accountId)) {
      issues.add("noReceivableAccount");
    }
    if (planned.some((item) => item.type === "BILL" && !item.accountId)) {
      issues.add("noPayableAccount");
    }
    // Tie out per control account: with several receivables accounts the
    // totals can match while each account is off.
    const accountMismatch = (
      subtype:
        | typeof AccountSubtype.ACCOUNTS_RECEIVABLE
        | typeof AccountSubtype.ACCOUNTS_PAYABLE,
      sign: 1 | -1,
    ): boolean =>
      controlCandidates(subtype).some(
        (account) =>
          sign * (netByAccount.get(account.id) ?? 0) !==
          (itemsByAccount.get(account.id) ?? 0),
      );
    if (
      (receivableItems !== receivableLedger ||
        accountMismatch(AccountSubtype.ACCOUNTS_RECEIVABLE, 1)) &&
      !accepted
    ) {
      issues.add("receivableMismatch");
    }
    if (
      (payableItems !== payableLedger ||
        accountMismatch(AccountSubtype.ACCOUNTS_PAYABLE, -1)) &&
      !accepted
    ) {
      issues.add("payableMismatch");
    }

    const periodId = await this.openPeriod(client, company.id, goLive);
    if (!periodId) {
      issues.add("noOpenPeriod");
    }

    const rowIssue =
      accounts.some((row) => row.issue) || items.some((row) => row.issue);
    const issueList = [...issues];
    return {
      preview: {
        companyId: company.id,
        companyName: company.name,
        currency: company.currency,
        goLiveDate: isoDay(goLive),
        importKey,
        accounts,
        items,
        totals: {
          debit: centsToAmount(debitCents),
          credit: centsToAmount(creditCents),
          difference: centsToAmount(debitCents - creditCents),
        },
        receivable: {
          ledger: centsToAmount(receivableLedger),
          items: centsToAmount(receivableItems),
          difference: centsToAmount(receivableLedger - receivableItems),
        },
        payable: {
          ledger: centsToAmount(payableLedger),
          items: centsToAmount(payableItems),
          difference: centsToAmount(payableLedger - payableItems),
        },
        issues: issueList,
        existingImportId: active?.sourceId ?? null,
        alreadyApplied,
        ready: !rowIssue && issueList.length === 0,
      },
      lines,
      items: planned,
      periodId,
    };
  }

  static async preview(
    data: OpeningInput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<{ preview: OpeningPreview }>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const company = await this.company(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const plan = await this.plan(data, company.data, db);
      if (!plan) {
        return fail({
          message: t("errors.format"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      return success({ preview: plan.preview });
    } catch (error) {
      // The tables can hold confidential balances: log the company only.
      logger.error("Opening balance preview failed", {
        companyId: data.companyId,
        error: parseError(error).message,
      });
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async counts(
    client: Reader,
    companyId: string,
    importId: string,
  ): Promise<{ invoiceCount: number; billCount: number }> {
    const [invoices] = await client
      .select({ n: sql<number>`count(*)`.mapWith(Number) })
      .from(paymentInvoices)
      .where(
        and(
          eq(paymentInvoices.companyId, companyId),
          sql`${paymentInvoices.metadata}->'openingItem'->>'importId' = ${importId}`,
        ),
      );
    const [bills] = await client
      .select({ n: sql<number>`count(*)`.mapWith(Number) })
      .from(paymentBills)
      .where(
        and(
          eq(paymentBills.companyId, companyId),
          sql`${paymentBills.metadata}->'openingItem'->>'importId' = ${importId}`,
        ),
      );
    return { invoiceCount: invoices?.n ?? 0, billCount: bills?.n ?? 0 };
  }

  private static async postAnchor(
    tx: LedgerTransaction,
    params: {
      companyId: string;
      companyCurrency: string;
      date: Date;
      userId: string;
      logger: EndpointLogger;
      item: PlannedItem;
      documentId: string;
      accountId: string;
    },
  ): Promise<string | null> {
    const { item } = params;
    const foreign = item.currency !== params.companyCurrency;
    const line = (type: AutoPostLine["type"]): AutoPostLine => ({
      subtype:
        item.type === "INVOICE"
          ? AccountSubtype.ACCOUNTS_RECEIVABLE
          : AccountSubtype.ACCOUNTS_PAYABLE,
      accountNodeId: params.accountId,
      type,
      amount: centsToAmount(item.openCents),
      currency: item.currency,
      ...(foreign
        ? {
            functionalAmount: centsToAmount(item.functionalCents),
            functionalCurrency: params.companyCurrency,
            exchangeRate: item.exchangeRate,
          }
        : {}),
      description: `Opening item ${item.documentNumber} (${item.partnerName}): carried in the opening entry`,
    });
    return await postJournalEntry(
      {
        logger: params.logger,
        companyId: params.companyId,
        date: params.date,
        description: `Opening ${item.type === "INVOICE" ? "invoice" : "bill"} ${item.documentNumber}`,
        sourceType:
          item.type === "INVOICE"
            ? JournalSourceType.AR_INVOICE
            : JournalSourceType.AP_BILL,
        sourceId: params.documentId,
        postedByUserId: params.userId,
        // Same account on both sides: no balance effect. Order matters for
        // nothing; record-payment reads the DEBIT, bill pay the CREDIT line.
        lines: [line(LineType.DEBIT), line(LineType.CREDIT)],
      },
      tx,
    );
  }

  static async apply(
    data: OpeningInput & { confirmed: boolean },
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<{ receipt: OpeningReceipt }>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (!data.confirmed) {
      return fail({
        message: t("errors.confirm"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    let rollbackFailure: ErrorResponseType | undefined;
    try {
      const observed = await this.company(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!observed.success) {
        return observed;
      }
      return await db.transaction(async (tx) => {
        // Serializes with every other ledger write of the company.
        await lockLedgerCompany(tx, data.companyId);
        const company = await this.company(
          userId,
          data.companyId,
          CompanyMemberRole.ACCOUNTANT,
          logger,
          locale,
          tx,
        );
        if (!company.success) {
          return company;
        }
        const plan = await this.plan(data, company.data, tx);
        if (!plan) {
          return fail({
            message: t("errors.format"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const { preview } = plan;
        if (preview.alreadyApplied && preview.existingImportId) {
          const active = await this.activeImport(tx, data.companyId);
          if (active?.sourceId) {
            return success({
              receipt: {
                importId: active.sourceId,
                entryId: active.id,
                entryNumber: active.entryNumber,
                ...(await this.counts(tx, data.companyId, active.sourceId)),
                alreadyApplied: true,
              },
            });
          }
        }
        if (!preview.ready) {
          const firstIssue =
            preview.issues[0] ??
            preview.accounts.find((row) => row.issue)?.issue ??
            preview.items.find((row) => row.issue)?.issue;
          return fail({
            message: firstIssue
              ? t(`issues.${firstIssue}`)
              : t("errors.notReady"),
            errorType:
              firstIssue === "alreadyImported"
                ? ErrorResponseTypes.CONFLICT
                : ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const importId = randomUUID();
        const goLive = accountingDay(data.goLiveDate);
        const currency = company.data.currency;
        const reason = data.acceptDifference
          ? (data.differenceReason?.trim() ?? null)
          : null;
        const entryId = await postJournalEntry(
          {
            logger,
            companyId: data.companyId,
            date: goLive,
            description: `Opening balance ${preview.goLiveDate}`,
            sourceType: JournalSourceType.OPENING_BALANCE,
            sourceId: importId,
            postedByUserId: userId,
            lines: plan.lines.map((line) => ({
              // accountNodeId wins; the subtype is only a required fallback field.
              subtype: AccountSubtype.OTHER,
              accountNodeId: line.accountId,
              type: line.type,
              amount: centsToAmount(line.cents),
              currency,
            })),
          },
          tx,
        );
        if (!entryId) {
          rollbackFailure = fail({
            message: t("errors.posting"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
          return tx.rollback();
        }
        const [entry] = await tx
          .update(journalEntries)
          .set({ memo: memoFor(preview.importKey, reason) })
          .where(eq(journalEntries.id, entryId))
          .returning({ entryNumber: journalEntries.entryNumber });

        let invoiceCount = 0;
        let billCount = 0;
        for (const [index, item] of plan.items.entries()) {
          const documentId = randomUUID();
          const metadata: OpeningItemMetadata = {
            importId,
            importKey: preview.importKey,
            openingEntryId: entryId,
            originalAmount:
              item.originalCents === null
                ? null
                : centsToAmount(item.originalCents),
            issueDate: isoDay(item.issueDate),
            exchangeRate: item.exchangeRate,
          };
          const accountId = item.accountId;
          if (!accountId) {
            rollbackFailure = fail({
              message: t(
                item.type === "INVOICE"
                  ? "issues.noReceivableAccount"
                  : "issues.noPayableAccount",
              ),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
            return tx.rollback();
          }
          if (item.type === "INVOICE") {
            await tx.insert(paymentInvoices).values({
              id: documentId,
              userId,
              companyId: data.companyId,
              providerInvoiceId: `OB-${importId.slice(0, 8)}-${String(index + 1).padStart(5, "0")}`,
              invoiceNumber: item.documentNumber,
              invoiceDate: isoDay(item.issueDate),
              amount: centsToAmount(item.openCents).toFixed(2),
              currency: item.currency,
              status: InvoiceStatus.OPEN,
              dueDate: item.dueDate,
              partnerId: item.partnerId,
              metadata: {
                partnerId: item.partnerId ?? undefined,
                customerName: item.partnerName,
                customerVat: item.partnerVat ?? undefined,
                openingItem: metadata,
              },
            });
            invoiceCount += 1;
          } else {
            await tx.insert(paymentBills).values({
              id: documentId,
              companyId: data.companyId,
              supplierName: item.partnerName,
              supplierVatNumber: item.partnerVat,
              vendorId: item.partnerId,
              billNumber: item.documentNumber,
              billDate: item.issueDate,
              dueDate: item.dueDate,
              currency: item.currency,
              status: BillStatus.APPROVED,
              subtotal: centsToAmount(item.openCents),
              taxAmount: 0,
              total: centsToAmount(item.openCents),
              metadata: {
                vendorId: item.partnerId ?? undefined,
                openingItem: metadata,
              },
            });
            billCount += 1;
          }
          const anchorId = await this.postAnchor(tx, {
            companyId: data.companyId,
            companyCurrency: currency,
            date: goLive,
            userId,
            logger,
            item,
            documentId,
            accountId,
          });
          if (!anchorId) {
            rollbackFailure = fail({
              message: t("errors.posting"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
            return tx.rollback();
          }
          if (item.type === "INVOICE") {
            await tx
              .update(paymentInvoices)
              .set({ journalEntryId: anchorId })
              .where(eq(paymentInvoices.id, documentId));
          } else {
            await tx
              .update(paymentBills)
              .set({ journalEntryId: anchorId })
              .where(eq(paymentBills.id, documentId));
          }
        }

        logger.info("Opening balance imported", {
          companyId: data.companyId,
          importId,
          entryId,
          invoiceCount,
          billCount,
        });
        return success({
          receipt: {
            importId,
            entryId,
            entryNumber: entry?.entryNumber ?? "",
            invoiceCount,
            billCount,
            alreadyApplied: false,
          },
        });
      });
    } catch (error) {
      if (rollbackFailure) {
        return rollbackFailure;
      }
      logger.error("Opening balance import failed", {
        companyId: data.companyId,
        error: parseError(error).message,
      });
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async list(
    companyId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<{ imports: OpeningImportRecord[] }>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const company = await this.company(
        userId,
        companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const entries = await db
        .select({
          id: journalEntries.id,
          sourceId: journalEntries.sourceId,
          entryNumber: journalEntries.entryNumber,
          date: journalEntries.date,
          memo: journalEntries.memo,
          reversedById: journalEntries.reversedById,
        })
        .from(journalEntries)
        .where(
          and(
            eq(journalEntries.companyId, companyId),
            eq(journalEntries.sourceType, JournalSourceType.OPENING_BALANCE),
            isNull(journalEntries.reversalOfId),
          ),
        )
        .orderBy(desc(journalEntries.createdAt));
      const totals = entries.length
        ? await db
            .select({
              entryId: journalEntryLines.journalEntryId,
              total:
                sql<number>`sum(coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount}))`.mapWith(
                  Number,
                ),
            })
            .from(journalEntryLines)
            .where(
              and(
                inArray(
                  journalEntryLines.journalEntryId,
                  entries.map(({ id }) => id),
                ),
                eq(journalEntryLines.type, LineType.DEBIT),
              ),
            )
            .groupBy(journalEntryLines.journalEntryId)
        : [];
      const reversalIds = entries.flatMap((entry) =>
        entry.reversedById ? [entry.reversedById] : [],
      );
      const reversals = reversalIds.length
        ? await db
            .select({
              id: journalEntries.id,
              entryNumber: journalEntries.entryNumber,
            })
            .from(journalEntries)
            .where(inArray(journalEntries.id, reversalIds))
        : [];
      const imports: OpeningImportRecord[] = [];
      for (const entry of entries) {
        if (!entry.sourceId) {
          continue;
        }
        imports.push({
          importId: entry.sourceId,
          entryId: entry.id,
          entryNumber: entry.entryNumber,
          goLiveDate: isoDay(entry.date),
          status: entry.reversedById ? "reversed" : "posted",
          reversalEntryNumber:
            reversals.find(({ id }) => id === entry.reversedById)
              ?.entryNumber ?? null,
          ...(await this.counts(db, companyId, entry.sourceId)),
          debitTotal:
            Math.round(
              (totals.find(({ entryId }) => entryId === entry.id)?.total ?? 0) *
                100,
            ) / 100,
          currency: company.data.currency,
          differenceReason: memoReason(entry.memo),
        });
      }
      return success({ imports });
    } catch (error) {
      logger.error("Opening balance list failed", {
        companyId,
        error: parseError(error).message,
      });
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async reverse(
    importId: string,
    confirmed: boolean,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<{ result: OpeningReverseResult }>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (!confirmed) {
      return fail({
        message: t("errors.confirm"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const notFound = (): ErrorResponseType =>
      fail({
        message: t("errors.notFound"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    let rollbackFailure: ErrorResponseType | undefined;
    try {
      const [observed] = await db
        .select({ companyId: journalEntries.companyId })
        .from(journalEntries)
        .where(
          and(
            eq(journalEntries.sourceType, JournalSourceType.OPENING_BALANCE),
            eq(journalEntries.sourceId, importId),
            isNull(journalEntries.reversalOfId),
          ),
        )
        .limit(1);
      if (!observed) {
        return notFound();
      }
      const access = await this.company(
        userId,
        observed.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!access.success) {
        // Do not confirm that another company's import exists.
        return notFound();
      }
      const companyId = observed.companyId;
      return await db.transaction(async (tx) => {
        await lockLedgerCompany(tx, companyId);
        const [original] = await tx
          .select()
          .from(journalEntries)
          .where(
            and(
              eq(journalEntries.companyId, companyId),
              eq(journalEntries.sourceType, JournalSourceType.OPENING_BALANCE),
              eq(journalEntries.sourceId, importId),
              isNull(journalEntries.reversalOfId),
            ),
          )
          .limit(1)
          .for("update");
        if (!original) {
          return notFound();
        }
        if (
          original.reversedById ||
          original.status !== JournalEntryStatus.POSTED
        ) {
          return fail({
            message: t("errors.alreadyReversed"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const periodId = await this.openPeriod(tx, companyId, original.date);
        if (!periodId) {
          return fail({
            message: t("issues.noOpenPeriod"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const belongs = (
          metadata:
            | typeof paymentInvoices.metadata
            | typeof paymentBills.metadata,
        ): SQL => sql`${metadata}->'openingItem'->>'importId' = ${importId}`;
        const { payments, credits, paymentJoin, creditJoin, amountPaid } =
          getInvoiceOpenBalanceParts(tx, companyId);
        const invoices = await tx
          .select({
            id: paymentInvoices.id,
            status: paymentInvoices.status,
            journalEntryId: paymentInvoices.journalEntryId,
            paid: amountPaid,
            credited: sql<string>`coalesce(${credits.credited}, 0)`,
          })
          .from(paymentInvoices)
          .leftJoin(payments, paymentJoin)
          .leftJoin(credits, creditJoin)
          .where(
            and(
              eq(paymentInvoices.companyId, companyId),
              belongs(paymentInvoices.metadata),
            ),
          );
        const billPayments = getBillPaymentsSubquery(tx, companyId);
        const bills = await tx
          .select({
            id: paymentBills.id,
            status: paymentBills.status,
            journalEntryId: paymentBills.journalEntryId,
            paid: sql<string>`coalesce(${billPayments.paid}, 0)`,
          })
          .from(paymentBills)
          .leftJoin(
            billPayments,
            and(
              sql`${billPayments.billId} = ${paymentBills.id}`,
              sql`${billPayments.currency} = ${paymentBills.currency}`,
            ),
          )
          .where(
            and(
              eq(paymentBills.companyId, companyId),
              belongs(paymentBills.metadata),
            ),
          );
        const touched =
          invoices.some(
            (invoice) =>
              invoice.status === InvoiceStatus.PAID ||
              invoice.status === InvoiceStatus.UNCOLLECTIBLE ||
              Number(invoice.paid) > 0 ||
              Number(invoice.credited) > 0,
          ) ||
          bills.some(
            (bill) =>
              bill.status !== BillStatus.APPROVED || Number(bill.paid) > 0,
          );
        if (touched) {
          return fail({
            message: t("errors.hasPayments"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const reverseEntry = async (
          entryId: string,
          description: string,
        ): Promise<{ id: string; entryNumber: string } | null> => {
          const [entry] = await tx
            .select()
            .from(journalEntries)
            .where(
              and(
                eq(journalEntries.id, entryId),
                eq(journalEntries.companyId, companyId),
              ),
            )
            .limit(1)
            .for("update");
          if (
            !entry ||
            entry.status !== JournalEntryStatus.POSTED ||
            entry.reversedById
          ) {
            // Already reversed (for example an invoice voided on its own).
            return null;
          }
          const lines = await tx
            .select()
            .from(journalEntryLines)
            .where(eq(journalEntryLines.journalEntryId, entry.id))
            .orderBy(asc(journalEntryLines.sortOrder));
          return (
            (await writeJournalReversal(tx, entry, lines, {
              periodId,
              date: entry.date,
              userId,
              memo: `Reversal of opening balance import ${importId}`,
              description,
            })) ?? null
          );
        };

        const reversal = await reverseEntry(
          original.id,
          `Reversal: ${original.description}`,
        );
        if (!reversal) {
          rollbackFailure = fail({
            message: t("errors.posting"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
          return tx.rollback();
        }
        let voidedInvoices = 0;
        for (const invoice of invoices) {
          if (invoice.journalEntryId) {
            await reverseEntry(
              invoice.journalEntryId,
              "Reversal: opening invoice",
            );
          }
          if (invoice.status !== InvoiceStatus.VOID) {
            await tx
              .update(paymentInvoices)
              .set({ status: InvoiceStatus.VOID, updatedAt: new Date() })
              .where(eq(paymentInvoices.id, invoice.id));
            voidedInvoices += 1;
          }
        }
        for (const bill of bills) {
          if (bill.journalEntryId) {
            await reverseEntry(bill.journalEntryId, "Reversal: opening bill");
          }
        }
        // An unpaid imported bill is voided, never deleted: payment batches,
        // archived documents and attachments may still point at it, and the
        // row is part of the audit trail with its anchor and reversal.
        if (bills.length) {
          await tx
            .update(paymentBills)
            .set({
              status: BillStatus.VOIDED,
              metadata: sql`coalesce(${paymentBills.metadata}, '{}'::jsonb) || ${JSON.stringify(
                {
                  voided: {
                    at: new Date().toISOString(),
                    byUserId: userId,
                    reason: `Opening balance import ${importId} reversed`,
                  },
                },
              )}::jsonb`,
              updatedAt: new Date(),
            })
            .where(
              and(
                eq(paymentBills.companyId, companyId),
                inArray(
                  paymentBills.id,
                  bills.map(({ id }) => id),
                ),
              ),
            );
        }
        logger.info("Opening balance import reversed", {
          companyId,
          importId,
          reversalEntryId: reversal.id,
        });
        return success({
          result: {
            importId,
            reversalEntryId: reversal.id,
            reversalEntryNumber: reversal.entryNumber,
            voidedInvoices,
            removedBills: bills.length,
          },
        });
      });
    } catch (error) {
      if (rollbackFailure) {
        return rollbackFailure;
      }
      logger.error("Opening balance reversal failed", {
        importId,
        error: parseError(error).message,
      });
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
