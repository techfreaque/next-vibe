/**
 * A company that starts charging VAT for a past period owes the VAT inside
 * the prices it already took. This works out that VAT per issued document,
 * and on request books it.
 *
 * The issued documents stay as they are: they showed no VAT, so they owe none
 * by their wording, and private customers have no claim to a new one. The VAT
 * is kept next to the document (metadata.saleVat) and moves from the revenue
 * account to the VAT account in one entry per month.
 */

import "server-only";

import { and, asc, eq, gte, inArray, lt, sql } from "drizzle-orm";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalSourceType,
  ledgerEntryStatuses,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  lookupExchangeRate,
  lookupMonthlyAverageRate,
} from "@/chart-of-accounts/exchange-rates/ecb";
import {
  type AutoPostLine,
  postJournalEntry,
} from "@/chart-of-accounts/shared/auto-post";
import {
  findOpenPeriod,
  type LedgerTransaction,
} from "@/chart-of-accounts/shared/ledger-write";
import { isCompanyOwnerUser } from "@/chart-of-accounts/shared/owner-equity-db";
import { readLegalSnapshot } from "@/tax/compliance/legal-snapshot";
import { getCountryProfile } from "@/tax/compliance/profiles";
import {
  decideSaleVat,
  type SaleVatBasis,
  type SaleVatDecision,
  vatInsideGross,
} from "@/tax/compliance/sale-vat";
import {
  EU_CONSUMER_BASES,
  readSaleVat,
  type RESTATEMENT_BLOCKERS,
  type SaleVatRecord,
} from "@/tax/compliance/sale-vat-record";
import { CompanyTaxRegime } from "@/tax/regime/enum";

import { paymentInvoices } from "../db";
import { InvoiceStatus } from "../enum";
import { germanSmallBusinessRevenueCode } from "./constants";
import { paymentAccountingEvidence, paymentAccountingPostings } from "./db";
import {
  loadBillingCountriesOfSales,
  loadEuConsumerTurnover,
  loadStandardRevenueAccount,
  saleVatRecord,
} from "./sale-vat";

export interface RestatedGroup {
  /** 2026-Q4 */
  quarter: string;
  basis: SaleVatBasis;
  rate: number;
  documents: number;
  /** EUR at the rate the VAT return uses. */
  grossCents: number;
  vatCents: number;
}

export interface RestatedSales {
  documents: number;
  /** Purchases of the owner from their own company are no sales. */
  ownPurchases: number;
  groups: RestatedGroup[];
  blocked: (typeof RESTATEMENT_BLOCKERS)[number] | null;
}

const documentRefs = z.object({
  customerId: z.string().nullish(),
  accountingEvidenceId: z.uuid().nullish(),
  originalInvoiceId: z.uuid().nullish(),
});

interface Restated {
  id: string;
  month: string;
  journalEntryId: string | null;
  record: SaleVatRecord;
}

/** The end of the month, of the window, or today: whichever comes first. */
function postingDay(month: string, until: string | null): Date {
  const today = new Date().toISOString().slice(0, 10);
  const last = [
    Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0),
    until ? Date.parse(`${until}T00:00:00.000Z`) - 86_400_000 : Infinity,
    Date.parse(`${today}T00:00:00.000Z`),
  ];
  return new Date(Math.min(...last));
}

export async function restateSales(
  tx: LedgerTransaction,
  input: {
    companyId: string;
    country: string | null;
    currency: string | null;
    /** First day charged with VAT, YYYY-MM-DD. */
    from: string;
    /** First day of a later scheme, exclusive. */
    until: string | null;
    dryRun: boolean;
    userId: string;
    logger: EndpointLogger;
  },
): Promise<RestatedSales> {
  const { companyId } = input;
  const profile = getCountryProfile(input.country);
  const functional = (input.currency ?? "EUR").toUpperCase();
  const documents = await tx
    .select({
      id: paymentInvoices.id,
      invoiceDate: paymentInvoices.invoiceDate,
      amount: paymentInvoices.amount,
      currency: paymentInvoices.currency,
      metadata: paymentInvoices.metadata,
      journalEntryId: paymentInvoices.journalEntryId,
    })
    .from(paymentInvoices)
    .where(
      and(
        eq(paymentInvoices.companyId, companyId),
        inArray(paymentInvoices.status, [
          InvoiceStatus.OPEN,
          InvoiceStatus.PAID,
          InvoiceStatus.UNCOLLECTIBLE,
        ]),
        gte(paymentInvoices.invoiceDate, input.from),
        input.until ? lt(paymentInvoices.invoiceDate, input.until) : undefined,
        sql`${paymentInvoices.metadata}->'saleVat' is null`,
      ),
    )
    .orderBy(asc(paymentInvoices.invoiceDate), asc(paymentInvoices.createdAt));
  const result: RestatedSales = {
    documents: 0,
    ownPurchases: 0,
    groups: [],
    blocked: null,
  };
  const sales = documents.flatMap((row) => {
    const refs = documentRefs.safeParse(row.metadata).data ?? {};
    const legal = readLegalSnapshot(row.metadata);
    return !legal || legal.regime === CompanyTaxRegime.STANDARD
      ? []
      : [{ ...row, refs, legal }];
  });
  if (sales.length === 0) {
    return result;
  }

  const evidenceIds = sales.flatMap(
    ({ refs }) => refs.accountingEvidenceId ?? [],
  );
  const evidence = evidenceIds.length
    ? await tx
        .select({
          id: paymentAccountingEvidence.id,
          provider: paymentAccountingEvidence.provider,
          sourceKind: paymentAccountingEvidence.sourceKind,
          externalId: paymentAccountingEvidence.externalId,
          paymentIntentId: paymentAccountingEvidence.paymentIntentId,
        })
        .from(paymentAccountingEvidence)
        .where(inArray(paymentAccountingEvidence.id, evidenceIds))
    : [];
  const countries = await loadBillingCountriesOfSales(
    evidence.filter((row) => row.sourceKind === "sale"),
  );
  const billingCountry = new Map(
    evidence.map((row) => [
      row.id,
      countries.get(row.paymentIntentId ?? row.externalId),
    ]),
  );

  const eurByDay = new Map<string, number | null>();
  const eurRate = async (
    currency: string,
    day: string,
  ): Promise<number | null> => {
    const key = `${currency}:${day}`;
    const known = eurByDay.get(key);
    if (known !== undefined) {
      return known;
    }
    const found = await lookupExchangeRate(
      tx,
      currency,
      "EUR",
      new Date(`${day}T00:00:00.000Z`),
      companyId,
    );
    eurByDay.set(key, found?.rate ?? null);
    return found?.rate ?? null;
  };
  const returnRates = new Map<string, number | null>();
  const returnRate = async (
    currency: string,
    day: string,
  ): Promise<number | null> => {
    if (profile.reverseChargePurchases.fxRate !== "monthlyAverage") {
      return eurRate(currency, day);
    }
    const key = `${currency}:${day.slice(0, 7)}`;
    const known = returnRates.get(key);
    if (known !== undefined) {
      return known;
    }
    const found = await lookupMonthlyAverageRate(
      tx,
      currency,
      "EUR",
      day.slice(0, 7),
    );
    returnRates.set(key, found?.rate ?? null);
    return found?.rate ?? null;
  };

  const turnover = new Map<number, number>();
  const firstYear = Number(sales[0].invoiceDate.slice(0, 4));
  const booked = await loadEuConsumerTurnover(
    tx,
    companyId,
    `${firstYear}-01-01`,
  );
  turnover.set(firstYear - 1, booked.previousYearCents);
  turnover.set(firstYear, booked.currentYearCents);

  const owners = new Map<string | null, boolean>();
  const decisions = new Map<string, SaleVatDecision>();
  const groups = new Map<string, RestatedGroup>();
  const restated: Restated[] = [];
  for (const sale of sales) {
    const customerId = sale.refs.customerId ?? null;
    if (!owners.has(customerId)) {
      owners.set(
        customerId,
        await isCompanyOwnerUser(tx, companyId, customerId),
      );
    }
    if (owners.get(customerId)) {
      result.ownPurchases += 1;
      continue;
    }
    const signed = Math.round(Number(sale.amount) * 100);
    const direction = signed < 0 ? -1 : 1;
    const gross = Math.abs(signed);
    const day = sale.invoiceDate;
    const [daily, monthly] = [
      await eurRate(sale.currency, day),
      await returnRate(sale.currency, day),
    ];
    if (daily === null || monthly === null) {
      return { ...result, blocked: "exchangeRate" };
    }
    let decision: SaleVatDecision | null | undefined;
    if (sale.refs.originalInvoiceId) {
      decision = decisions.get(sale.refs.originalInvoiceId);
      if (!decision) {
        const [original] = await tx
          .select({ metadata: paymentInvoices.metadata })
          .from(paymentInvoices)
          .where(eq(paymentInvoices.id, sale.refs.originalInvoiceId));
        decision = original ? readSaleVat(original.metadata) : null;
      }
      if (!decision) {
        // It corrects a sale of the time without VAT.
        continue;
      }
    } else {
      const year = Number(day.slice(0, 4));
      decision = decideSaleVat({
        profile,
        customerCountry:
          billingCountry.get(sale.refs.accountingEvidenceId ?? "") ??
          sale.legal.customer?.country,
        customerVatId: sale.legal.customer?.vatNumber,
        day,
        grossEurCents: Math.round(gross * daily),
        turnover: {
          previousYearCents: turnover.get(year - 1) ?? 0,
          currentYearCents: turnover.get(year) ?? 0,
        },
      });
      if (!decision) {
        return { ...result, blocked: "noRules" };
      }
      decisions.set(sale.id, decision);
    }
    const tax = vatInsideGross(gross, decision.rate);
    const record = saleVatRecord({
      decision,
      grossMinor: gross,
      taxMinor: tax,
      eurRate: daily,
      direction,
      restated: {
        fromRegime: sale.legal.regime,
        on: new Date().toISOString().slice(0, 10),
      },
    });
    const { basis } = decision;
    if (EU_CONSUMER_BASES.some((counted) => counted === basis)) {
      const year = Number(day.slice(0, 4));
      turnover.set(year, (turnover.get(year) ?? 0) + record.eurNetCents);
    }
    restated.push({
      id: sale.id,
      month: day.slice(0, 7),
      journalEntryId: sale.journalEntryId,
      record,
    });
    const quarter = `${day.slice(0, 4)}-Q${Math.ceil(Number(day.slice(5, 7)) / 3)}`;
    const key = JSON.stringify([quarter, basis, decision.rate]);
    const group = groups.get(key) ?? {
      quarter,
      basis,
      rate: decision.rate,
      documents: 0,
      grossCents: 0,
      vatCents: 0,
    };
    group.documents += 1;
    group.grossCents += gross * direction * monthly;
    group.vatCents += tax * direction * monthly;
    groups.set(key, group);
  }
  result.documents = restated.length;
  result.groups = [...groups.values()]
    .map((group) => ({
      ...group,
      grossCents: Math.round(group.grossCents),
      vatCents: Math.round(group.vatCents),
    }))
    .toSorted(
      (a, b) =>
        a.quarter.localeCompare(b.quarter) || a.basis.localeCompare(b.basis),
    );

  const ledger = await planLedger(tx, {
    companyId,
    country: profile.country,
    restated,
    until: input.until,
  });
  if (typeof ledger === "string") {
    return { ...result, blocked: ledger };
  }
  if (input.dryRun) {
    return result;
  }

  for (const [month, moved] of ledger) {
    const lines: AutoPostLine[] = [...moved.accounts.values()].flatMap(
      ({ account, units }) =>
        units === 0
          ? []
          : [
              {
                accountNodeId: account.id,
                subtype: account.subtype,
                type: units > 0 ? LineType.CREDIT : LineType.DEBIT,
                amount: Math.abs(units) / 10_000,
                currency: functional,
              },
            ],
    );
    if (moved.vatUnits !== 0) {
      lines.push({
        subtype: AccountSubtype.VAT_PAYABLE,
        type: moved.vatUnits > 0 ? LineType.CREDIT : LineType.DEBIT,
        amount: Math.abs(moved.vatUnits) / 10_000,
        currency: functional,
      });
    }
    if (lines.length === 0) {
      continue;
    }
    const entryId = await postJournalEntry(
      {
        companyId,
        date: postingDay(month, input.until),
        description: `VAT inside past sales ${month}`,
        sourceType: JournalSourceType.MANUAL,
        lines,
        logger: input.logger,
        postedByUserId: input.userId,
      },
      tx,
    );
    if (!entryId) {
      return tx.rollback();
    }
  }
  for (const { id, record, journalEntryId } of restated) {
    await tx
      .update(paymentInvoices)
      .set({
        metadata: sql`coalesce(${paymentInvoices.metadata}, '{}'::jsonb) || ${JSON.stringify({ saleVat: record })}::jsonb`,
      })
      .where(eq(paymentInvoices.id, id));
    if (journalEntryId) {
      const taxMinor = Math.abs(record.taxMinor);
      // Later refunds split the tax of the sale by these amounts.
      await tx
        .update(paymentAccountingPostings)
        .set({
          taxMinor,
          netMinor: sql`${paymentAccountingPostings.grossMinor} - ${taxMinor}`,
        })
        .where(
          and(
            eq(paymentAccountingPostings.companyId, companyId),
            eq(paymentAccountingPostings.journalEntryId, journalEntryId),
          ),
        );
    }
  }
  return result;
}

type Account = typeof accountNodes.$inferSelect;
interface MonthMove {
  /** Functional currency in 1/10,000, credit positive. */
  accounts: Map<string, { account: Account; units: number }>;
  vatUnits: number;
}

/** What moves between the revenue and VAT accounts, per month. */
async function planLedger(
  tx: LedgerTransaction,
  input: {
    companyId: string;
    country: ReturnType<typeof getCountryProfile>["country"];
    restated: readonly Restated[];
    until: string | null;
  },
): Promise<Map<string, MonthMove> | "accounts" | "periodClosed"> {
  const entryIds = input.restated.flatMap((row) => row.journalEntryId ?? []);
  const revenue = entryIds.length
    ? await tx
        .select({ line: journalEntryLines, account: accountNodes })
        .from(journalEntryLines)
        .innerJoin(
          journalEntries,
          eq(journalEntries.id, journalEntryLines.journalEntryId),
        )
        .innerJoin(
          accountNodes,
          eq(accountNodes.id, journalEntryLines.accountId),
        )
        .where(
          and(
            inArray(journalEntryLines.journalEntryId, entryIds),
            eq(journalEntries.companyId, input.companyId),
            inArray(journalEntries.status, ledgerEntryStatuses),
            eq(accountNodes.type, AccountType.REVENUE),
          ),
        )
    : [];
  const byEntry = new Map<string, typeof revenue>();
  for (const row of revenue) {
    const rows = byEntry.get(row.line.journalEntryId) ?? [];
    rows.push(row);
    byEntry.set(row.line.journalEntryId, rows);
  }
  const standard = {
    taxed: await loadStandardRevenueAccount(
      tx,
      input.companyId,
      input.country,
      true,
    ),
    untaxed: await loadStandardRevenueAccount(
      tx,
      input.companyId,
      input.country,
      false,
    ),
  };
  const months = new Map<string, MonthMove>();
  for (const { month, journalEntryId, record } of input.restated) {
    const rows = byEntry.get(journalEntryId ?? "");
    if (!rows) {
      return "accounts";
    }
    const move: MonthMove = months.get(month) ?? {
      accounts: new Map<string, { account: Account; units: number }>(),
      vatUnits: 0,
    };
    months.set(month, move);
    const add = (account: Account, units: number): void => {
      const current = move.accounts.get(account.id) ?? { account, units: 0 };
      current.units += units;
      move.accounts.set(account.id, current);
    };
    const gross = record.netMinor + record.taxMinor;
    for (const { line, account } of rows) {
      const units =
        Math.round((line.functionalAmount ?? line.amount) * 10_000) *
        (line.type === LineType.CREDIT ? 1 : -1);
      const vat =
        gross === 0
          ? 0
          : Math.round((units * record.taxMinor) / gross / 100) * 100;
      move.vatUnits += vat;
      if (account.code !== germanSmallBusinessRevenueCode) {
        add(account, -vat);
        continue;
      }
      const target = record.rate > 0 ? standard.taxed : standard.untaxed;
      if (!target) {
        return "accounts";
      }
      add(account, -units);
      add(target, units - vat);
    }
  }
  for (const month of months.keys()) {
    if (
      !(await findOpenPeriod(
        tx,
        input.companyId,
        postingDay(month, input.until),
      ))
    ) {
      return "periodClosed";
    }
  }
  return months;
}
