/** Reads the books of a period and turns them into DATEV bookings. */

import "server-only";

import { and, asc, eq, gt, inArray, max, or } from "drizzle-orm";

import { companies } from "@/companies/db";
import { contactPartners } from "@/contacts/db";
import { expenseReports } from "@/expenses/db";
import { bankStatementLineSplits } from "@/finance/bank/db";
import { supplierEvidenceRecords } from "@/finance/supplier-evidence/db";
import { paymentBills, paymentInvoices } from "@/payment/db";
import { vendorCreditNotes } from "@/payment/vendor-credit/db";
import { DATEV_CHARTS } from "@/tax/compliance/profiles";

import { accountNodes, journalEntries, journalEntryLines } from "../db";
import { accountingDimensions, journalLineDimensions } from "../dimensions/db";
import {
  AccountSubtype,
  JournalSourceType,
  ledgerEntryStatuses,
  LineType,
} from "../enum";
import { readableEntryText } from "../journal/shared/entry-text";
import type { JournalSourceLink } from "../reports/source-link";
import {
  journalSourceKey,
  resolveJournalSources,
} from "../reports/source-link-resolve";
import { companyCharts } from "../shared/company-chart";
import { journalSelection } from "../shared/journal-selection";
import type { LedgerTransaction } from "../shared/ledger-write";
import { accountFunction, datevAccountOf, type DatevChart } from "./accounts";
import { type DatevBooking, entryBookings, type LedgerLine } from "./bookings";
import { datevAccounts, datevPartnerAccounts, datevSettings } from "./db";

type Reader = Pick<LedgerTransaction, "select" | "selectDistinct">;
export type PartnerSide = "customer" | "supplier";

/** Numbers of entries without a known customer or supplier. */
export const DIVERSE = { customer: 10_000, supplier: 70_000 } as const;
const LAST = { customer: 69_999, supplier: 99_999 } as const;

/** Entries that settle a document booked before. */
const PAYMENT_SOURCES = new Set<string>([
  JournalSourceType.AR_PAYMENT,
  JournalSourceType.AR_REFUND,
  JournalSourceType.AP_PAYMENT,
  JournalSourceType.AP_VAT_CORRECTION,
  JournalSourceType.AP_CREDIT_REFUND,
  JournalSourceType.EXPENSE_REIMBURSEMENT,
]);

/** One file holds at most this many ledger lines. */
export const MAX_LINES = 30_000;

export interface DatevCompany {
  id: string;
  name: string;
  currency: string;
  yearStartMonth: number;
  chart: { key: DatevChart; first: boolean };
  consultantNumber: number | null;
  clientNumber: number | null;
  accountLength: number;
}

/** Null when the company does not use a chart a DATEV adviser works with. */
export async function datevCompany(
  tx: Reader,
  companyId: string,
): Promise<DatevCompany | null> {
  const [row] = await tx
    .select({
      name: companies.name,
      country: companies.country,
      currency: companies.currency,
      yearStartMonth: companies.fiscalYearStart,
      consultantNumber: datevSettings.consultantNumber,
      clientNumber: datevSettings.clientNumber,
      accountLength: datevSettings.accountLength,
    })
    .from(companies)
    .leftJoin(datevSettings, eq(datevSettings.companyId, companies.id))
    .where(eq(companies.id, companyId));
  const [used] = await companyCharts(tx, companyId);
  const own = DATEV_CHARTS.find((chart) => chart === used);
  if (!row || (!own && used !== "DE")) {
    return null;
  }
  return {
    id: companyId,
    name: row.name,
    currency: row.currency ?? "EUR",
    yearStartMonth: row.yearStartMonth ?? 1,
    chart: { key: own ?? "DE_SKR03", first: !own },
    consultantNumber: row.consultantNumber,
    clientNumber: row.clientNumber,
    accountLength: row.accountLength ?? 4,
  };
}

export interface AccountChoice {
  id: string;
  code: string;
  name: string;
  datevAccount: string | null;
  /** Receivables and payables: each customer and supplier has an own account. */
  personal: boolean;
}

export interface CollectedEntry {
  id: string;
  number: string;
  day: string;
  text: string;
  documentNumber: string;
  /** Record whose files belong to the entry; also the document link's id. */
  record: {
    kind: "invoice" | "bill" | "expenseReport" | "vendorCredit" | "entry";
    id: string;
  };
  /** The entry books the document itself, not its payment. */
  documentOfEntry: boolean;
  vatNumber: string | null;
  rows: DatevBooking[];
  separateTax: boolean;
}

export interface Collected {
  entries: CollectedEntry[];
  /** Accounts with bookings in the period. */
  accounts: AccountChoice[];
  partners: { partnerId: string; side: PartnerSide; number: number }[];
  /** Entries whose euro amount is not known. */
  withoutEuro: number;
  /** Entries on a customer or supplier account without the person. */
  withoutPartner: number;
  roundingCents: number;
  tooMany: boolean;
  lastPostedAt: Date | null;
}

const partnerSide = (subtype: string): PartnerSide | null =>
  subtype === AccountSubtype.ACCOUNTS_RECEIVABLE
    ? "customer"
    : subtype === AccountSubtype.ACCOUNTS_PAYABLE
      ? "supplier"
      : null;

const partnerKey = (partnerId: string, side: PartnerSide): string =>
  `${side}:${partnerId}`;

interface SourceFacts {
  partnerId: string | null;
  number: string | null;
  vatNumber?: string | null;
}

/** Partner and number of the documents the entries came from. */
async function sourceFacts(
  tx: Reader,
  links: readonly NonNullable<JournalSourceLink>[],
): Promise<Map<string, SourceFacts>> {
  const ids = (kind: NonNullable<JournalSourceLink>["kind"]): string[] => [
    ...new Set(links.filter((link) => link.kind === kind).map(({ id }) => id)),
  ];
  const facts = new Map<string, SourceFacts>();
  const invoices = ids("invoice");
  if (invoices.length > 0) {
    for (const row of await tx
      .select({
        id: paymentInvoices.id,
        partnerId: paymentInvoices.partnerId,
        number: paymentInvoices.invoiceNumber,
        vatNumber: contactPartners.vatNumber,
      })
      .from(paymentInvoices)
      .leftJoin(
        contactPartners,
        eq(contactPartners.id, paymentInvoices.partnerId),
      )
      .where(inArray(paymentInvoices.id, invoices))) {
      facts.set(row.id, row);
    }
  }
  const bills = ids("bill");
  if (bills.length > 0) {
    for (const row of await tx
      .select({
        id: paymentBills.id,
        partnerId: paymentBills.vendorId,
        number: paymentBills.billNumber,
      })
      .from(paymentBills)
      .where(inArray(paymentBills.id, bills))) {
      facts.set(row.id, row);
    }
  }
  const credits = ids("vendorCredit");
  if (credits.length > 0) {
    for (const row of await tx
      .select({
        id: vendorCreditNotes.id,
        partnerId: vendorCreditNotes.vendorId,
        number: vendorCreditNotes.creditNoteNumber,
      })
      .from(vendorCreditNotes)
      .where(inArray(vendorCreditNotes.id, credits))) {
      facts.set(row.id, row);
    }
  }
  const reports = ids("expenseReport");
  if (reports.length > 0) {
    for (const row of await tx
      .select({ id: expenseReports.id, number: expenseReports.reportNumber })
      .from(expenseReports)
      .where(inArray(expenseReports.id, reports))) {
      facts.set(row.id, { ...row, partnerId: null });
    }
  }
  return facts;
}

/** Partners of entries booked from a bank line or a supplier's record. */
async function entryPartners(
  tx: Reader,
  entryIds: readonly string[],
): Promise<Map<string, SourceFacts>> {
  const facts = new Map<string, SourceFacts>();
  if (entryIds.length === 0) {
    return facts;
  }
  for (const row of await tx
    .select({
      entryId: bankStatementLineSplits.createdJournalEntryId,
      customerId: paymentInvoices.partnerId,
      supplierId: paymentBills.vendorId,
      invoiceNumber: paymentInvoices.invoiceNumber,
      billNumber: paymentBills.billNumber,
    })
    .from(bankStatementLineSplits)
    .leftJoin(
      paymentInvoices,
      eq(paymentInvoices.id, bankStatementLineSplits.invoiceId),
    )
    .leftJoin(paymentBills, eq(paymentBills.id, bankStatementLineSplits.billId))
    .where(
      inArray(bankStatementLineSplits.createdJournalEntryId, [...entryIds]),
    )) {
    const partnerId = row.customerId ?? row.supplierId;
    if (row.entryId && partnerId) {
      // A bank line that settles documents of several partners names none.
      const known = facts.get(row.entryId);
      facts.set(row.entryId, {
        partnerId: !known || known.partnerId === partnerId ? partnerId : null,
        number: known ? null : (row.invoiceNumber ?? row.billNumber),
      });
    }
  }
  for (const row of await tx
    .select({
      entryId: supplierEvidenceRecords.journalEntryId,
      partnerId: supplierEvidenceRecords.vendorId,
      number: supplierEvidenceRecords.invoiceReference,
    })
    .from(supplierEvidenceRecords)
    .where(inArray(supplierEvidenceRecords.journalEntryId, [...entryIds]))) {
    if (row.entryId) {
      facts.set(row.entryId, row);
    }
  }
  return facts;
}

const isoDay = (date: Date): string => date.toISOString().slice(0, 10);

/** Cents that add up to zero: a rest from rounding goes to the largest line. */
function balanced(lines: LedgerLine[]): number {
  const rest = lines.reduce((sum, { cents }) => sum + cents, 0);
  const largest = lines.toSorted(
    (left, right) => Math.abs(right.cents) - Math.abs(left.cents),
  )[0];
  if (rest !== 0 && largest) {
    largest.cents -= rest;
  }
  return Math.abs(rest);
}

export async function collectPeriod(
  tx: Reader,
  company: DatevCompany,
  range: { from: string; to: string },
): Promise<Collected> {
  const lines = await tx
    .select({
      entryId: journalEntries.id,
      entryNumber: journalEntries.entryNumber,
      date: journalEntries.date,
      postedAt: journalEntries.postedAt,
      description: journalEntries.description,
      sourceType: journalEntries.sourceType,
      sourceId: journalEntries.sourceId,
      lineId: journalEntryLines.id,
      type: journalEntryLines.type,
      amount: journalEntryLines.amount,
      currency: journalEntryLines.currency,
      functionalAmount: journalEntryLines.functionalAmount,
      functionalCurrency: journalEntryLines.functionalCurrency,
      accountId: accountNodes.id,
      code: accountNodes.code,
      name: accountNodes.name,
      subtype: accountNodes.subtype,
      templateNodeId: accountNodes.templateNodeId,
      own: datevAccounts.datevAccount,
    })
    .from(journalEntries)
    .innerJoin(
      journalEntryLines,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .leftJoin(datevAccounts, eq(datevAccounts.accountId, accountNodes.id))
    .where(
      and(
        eq(journalEntries.companyId, company.id),
        inArray(journalEntries.status, ledgerEntryStatuses),
        journalSelection({ dateFrom: range.from, dateTo: range.to }),
      ),
    )
    .orderBy(
      asc(journalEntries.date),
      asc(journalEntries.entryNumber),
      asc(journalEntries.id),
      asc(journalEntryLines.sortOrder),
      asc(journalEntryLines.id),
    )
    .limit(MAX_LINES + 1);
  const result: Collected = {
    entries: [],
    accounts: [],
    partners: [],
    withoutEuro: 0,
    withoutPartner: 0,
    roundingCents: 0,
    tooMany: lines.length > MAX_LINES,
    lastPostedAt: null,
  };
  if (result.tooMany || lines.length === 0) {
    return result;
  }

  const byEntry = new Map<string, typeof lines>();
  const accounts = new Map<string, AccountChoice>();
  for (const line of lines) {
    byEntry.set(line.entryId, [...(byEntry.get(line.entryId) ?? []), line]);
    if (!accounts.has(line.accountId)) {
      accounts.set(line.accountId, {
        id: line.accountId,
        code: line.code,
        name: line.name,
        datevAccount: datevAccountOf(
          {
            code: line.code,
            own: line.own,
            fromTemplate: line.templateNodeId !== null,
          },
          company.chart,
        ),
        personal: partnerSide(line.subtype) !== null,
      });
    }
    if (
      line.postedAt &&
      (!result.lastPostedAt || line.postedAt > result.lastPostedAt)
    ) {
      result.lastPostedAt = line.postedAt;
    }
  }
  result.accounts = [...accounts.values()].toSorted((left, right) =>
    left.code < right.code ? -1 : 1,
  );

  const entryIds = [...byEntry.keys()];
  const sources = await resolveJournalSources(tx, company.id, lines);
  const links = [...sources.values()].flatMap(({ link }) =>
    link ? [link] : [],
  );
  const facts = await sourceFacts(tx, links);
  const direct = await entryPartners(tx, entryIds);
  const numbers = new Map(
    (
      await tx
        .select({
          partnerId: datevPartnerAccounts.partnerId,
          side: datevPartnerAccounts.side,
          number: datevPartnerAccounts.number,
        })
        .from(datevPartnerAccounts)
        .where(eq(datevPartnerAccounts.companyId, company.id))
    ).flatMap(({ partnerId, side, number }) =>
      partnerId ? [[partnerKey(partnerId, side), number] as const] : [],
    ),
  );
  const costCentres = new Map(
    (
      await tx
        .select({
          lineId: journalLineDimensions.journalEntryLineId,
          code: accountingDimensions.code,
        })
        .from(journalLineDimensions)
        .innerJoin(
          accountingDimensions,
          eq(accountingDimensions.id, journalLineDimensions.dimensionId),
        )
        .innerJoin(
          journalEntryLines,
          eq(journalEntryLines.id, journalLineDimensions.journalEntryLineId),
        )
        .where(
          and(
            eq(journalLineDimensions.companyId, company.id),
            inArray(journalEntryLines.journalEntryId, entryIds),
            eq(accountingDimensions.dimensionType, "COST_CENTRE"),
          ),
        )
    ).map(({ lineId, code }) => [lineId, code] as const),
  );

  const partnerIds = [
    ...new Set(
      [...facts.values(), ...direct.values()].flatMap(({ partnerId }) =>
        partnerId ? [partnerId] : [],
      ),
    ),
  ];
  const names = new Map(
    partnerIds.length === 0
      ? []
      : (
          await tx
            .select({ id: contactPartners.id, name: contactPartners.name })
            .from(contactPartners)
            .where(inArray(contactPartners.id, partnerIds))
        ).map(({ id, name }) => [id, name] as const),
  );

  /** Read by a German adviser, whatever language the company works in. */
  const bookingText = (
    description: string,
    partnerId: string | null | undefined,
  ): string => {
    const text = readableEntryText(description, "de-DE");
    const name = partnerId && names.get(partnerId);
    return !name || text.includes(name) ? text : `${name}, ${text}`;
  };

  const used = new Map<string, Collected["partners"][number]>();
  for (const [entryId, own] of byEntry) {
    const [first] = own;
    if (!first) {
      continue;
    }
    const link = sources.get(journalSourceKey(first))?.link ?? null;
    const fact = direct.get(entryId) ?? (link ? facts.get(link.id) : undefined);
    let missingEuro = false;
    let missingPartner = false;
    const ledgerLines = own.map((line): LedgerLine => {
      const euro =
        line.currency === "EUR"
          ? line.amount
          : line.functionalCurrency === "EUR"
            ? line.functionalAmount
            : null;
      missingEuro ||= euro === null;
      const cents =
        Math.round((euro ?? 0) * 100) * (line.type === LineType.DEBIT ? 1 : -1);
      const side = partnerSide(line.subtype);
      if (side) {
        const partnerId = fact?.partnerId;
        missingPartner ||= !partnerId;
        if (!partnerId) {
          return { account: String(DIVERSE[side]), cents, personal: true };
        }
        const key = partnerKey(partnerId, side);
        const number = numbers.get(key) ?? 0;
        used.set(key, { partnerId, side, number });
        return { account: String(number), cents, personal: true };
      }
      const account = accounts.get(line.accountId)?.datevAccount ?? "";
      return {
        account,
        cents,
        ...accountFunction(company.chart.key, account),
        costCentre: costCentres.get(line.lineId),
      };
    });
    if (missingEuro) {
      result.withoutEuro += 1;
      continue;
    }
    result.withoutPartner += missingPartner ? 1 : 0;
    result.roundingCents += balanced(ledgerLines);
    const { rows, roundingCents, separateTax } = entryBookings(ledgerLines);
    result.roundingCents += roundingCents;
    result.entries.push({
      id: entryId,
      number: first.entryNumber,
      day: isoDay(first.date),
      text: bookingText(first.description, fact?.partnerId),
      documentNumber: fact?.number ?? first.entryNumber,
      record:
        link &&
        (link.kind === "invoice" ||
          link.kind === "bill" ||
          link.kind === "expenseReport" ||
          link.kind === "vendorCredit")
          ? { kind: link.kind, id: link.id }
          : { kind: "entry", id: entryId },
      documentOfEntry: !PAYMENT_SOURCES.has(first.sourceType),
      vatNumber: fact?.vatNumber ?? null,
      rows,
      separateTax,
    });
  }
  result.partners = [...used.values()];
  return result;
}

/** Gives every customer and supplier of the period an account. The caller holds the company lock. */
export async function assignPartnerNumbers(
  tx: Pick<LedgerTransaction, "select" | "insert">,
  companyId: string,
  partners: Collected["partners"],
): Promise<"full" | "assigned"> {
  for (const side of ["customer", "supplier"] as const) {
    const fresh = partners.filter(
      (partner) => partner.side === side && partner.number === 0,
    );
    if (fresh.length === 0) {
      continue;
    }
    const [last] = await tx
      .select({ number: max(datevPartnerAccounts.number) })
      .from(datevPartnerAccounts)
      .where(
        and(
          eq(datevPartnerAccounts.companyId, companyId),
          eq(datevPartnerAccounts.side, side),
        ),
      );
    const start = (last?.number ?? DIVERSE[side]) + 1;
    if (start + fresh.length - 1 > LAST[side]) {
      return "full";
    }
    await tx.insert(datevPartnerAccounts).values(
      fresh.map(({ partnerId }, index) => ({
        companyId,
        partnerId,
        side,
        number: start + index,
      })),
    );
  }
  return "assigned";
}

/** Entries of the period posted after the last handover. */
export async function postedSince(
  tx: Reader,
  companyId: string,
  range: { from: string; to: string },
  since: Date,
): Promise<number> {
  const rows = await tx
    .select({ id: journalEntries.id })
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        inArray(journalEntries.status, ledgerEntryStatuses),
        journalSelection({ dateFrom: range.from, dateTo: range.to }),
        or(
          gt(journalEntries.postedAt, since),
          gt(journalEntries.createdAt, since),
        ),
      ),
    );
  return rows.length;
}
