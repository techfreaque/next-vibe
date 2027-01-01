/**
 * Deducted VAT that goes back after a bill was settled for less, in countries
 * that wait for the supplier's corrected invoice. The payment books the whole
 * rest as income; the VAT in it follows with an entry of its own, in the
 * period the country profile names. What waits is read from the ledger.
 */

import "server-only";

import {
  and,
  asc,
  desc,
  eq,
  inArray,
  isNull,
  like,
  or,
  sql,
} from "drizzle-orm";
import type { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  type AutoPostLine,
  postJournalEntry,
} from "@/chart-of-accounts/shared/auto-post";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { companies } from "@/companies/db";
import { paymentBills } from "@/payment/db";
import {
  decimalToUnits,
  RESIDUAL_TEXT,
  UNITS_PER_MAJOR,
  unitsToAmount,
} from "@/payment/settlement";
import {
  getCountryProfile,
  PROFILE_COUNTRIES,
  type ProfileCountry,
} from "@/tax/compliance/profiles";

import { inputVatShareUnits } from "./discount";
import { readBillPosting } from "./posted-bill";

/** Beginnings of the line texts: they keep the number of the document for good. */
export const CORRECTED_INVOICE_TEXT = "Corrected invoice: ";
const NO_CORRECTED_INVOICE_TEXT = "No corrected invoice: ";

const DAY_MS = 86_400_000;

function daysWithoutDocument(country: ProfileCountry): number | undefined {
  const period = getCountryProfile(country).inputVatCorrectionPeriod;
  return period.kind === "document" ? period.daysWithoutDocument : undefined;
}

const documentCountries = PROFILE_COUNTRIES.filter(
  (country) => daysWithoutDocument(country) !== undefined,
);

const isoDay = (date: Date): string => date.toISOString().slice(0, 10);

const liveEntry = and(
  eq(journalEntries.status, JournalEntryStatus.POSTED),
  isNull(journalEntries.reversalOfId),
  isNull(journalEntries.reversedById),
);

export interface WaitingVatCorrection {
  bill: typeof paymentBills.$inferSelect;
  /** VAT that goes back, in ledger units of the bill's currency. */
  units: number;
  /** ISO days: the payment, and the last one to wait for the document. */
  paidOn: string;
  due: string;
  /** The line that booked the rest: its account gives the VAT back. */
  rest: Pick<
    typeof journalEntryLines.$inferSelect,
    "accountId" | "exchangeRate" | "functionalCurrency"
  >;
}

/** The corrections that still wait, oldest payment first. */
export async function loadWaitingVatCorrections(
  client: Pick<typeof db, "select">,
  scope: { companyId?: string; billId?: string },
): Promise<WaitingVatCorrection[]> {
  const rows = await client
    .select({
      bill: paymentBills,
      country: companies.country,
      paidAt: journalEntries.date,
      amount: journalEntryLines.amount,
      accountId: journalEntryLines.accountId,
      exchangeRate: journalEntryLines.exchangeRate,
      functionalCurrency: journalEntryLines.functionalCurrency,
    })
    .from(journalEntries)
    .innerJoin(companies, eq(companies.id, journalEntries.companyId))
    .innerJoin(
      paymentBills,
      and(
        eq(paymentBills.id, journalEntries.sourceId),
        eq(paymentBills.companyId, journalEntries.companyId),
      ),
    )
    .innerJoin(
      journalEntryLines,
      and(
        eq(journalEntryLines.journalEntryId, journalEntries.id),
        eq(journalEntryLines.type, LineType.CREDIT),
        or(
          like(journalEntryLines.description, `${RESIDUAL_TEXT.writeOff}%`),
          like(journalEntryLines.description, `${RESIDUAL_TEXT.discount}%`),
        ),
      ),
    )
    .where(
      and(
        scope.companyId
          ? eq(journalEntries.companyId, scope.companyId)
          : undefined,
        scope.billId ? eq(journalEntries.sourceId, scope.billId) : undefined,
        inArray(sql`upper(trim(${companies.country}))`, documentCountries),
        eq(journalEntries.sourceType, JournalSourceType.AP_PAYMENT),
        liveEntry,
        sql`not exists (
          select 1 from ${journalEntryLines} taken
          where taken.journal_entry_id = ${journalEntries.id}
            and taken.description like ${`${RESIDUAL_TEXT.vatCorrection}%`}
        )`,
        sql`not exists (
          select 1 from ${journalEntries} correction
          where correction.company_id = ${journalEntries.companyId}
            and correction.source_id = ${journalEntries.sourceId}
            and correction.source_type = ${JournalSourceType.AP_VAT_CORRECTION}
            and correction.status = ${JournalEntryStatus.POSTED}
            and correction.reversal_of_id is null
            and correction.reversed_by_id is null
        )`,
      ),
    )
    .orderBy(asc(journalEntries.date), asc(journalEntries.id));
  const waiting: WaitingVatCorrection[] = [];
  for (const row of rows) {
    const days = daysWithoutDocument(getCountryProfile(row.country).country);
    const units = await inputVatShareUnits(
      client,
      row.bill,
      decimalToUnits(row.amount),
    );
    if (days !== undefined && units > 0) {
      const paidOn = isoDay(row.paidAt);
      waiting.push({
        bill: row.bill,
        units,
        paidOn,
        due: isoDay(new Date(Date.parse(paidOn) + days * DAY_MS)),
        rest: row,
      });
    }
  }
  return waiting;
}

/** The live entry that gave the VAT of a bill back, with its document if one came. */
export async function findVatCorrection(
  client: Pick<typeof db, "select">,
  bill: Pick<typeof paymentBills.$inferSelect, "id" | "companyId">,
): Promise<
  | {
      entry: typeof journalEntries.$inferSelect;
      amount: number;
      documentNumber: string | undefined;
    }
  | undefined
> {
  const [found] = await client
    .select({
      entry: journalEntries,
      amount: journalEntryLines.amount,
      description: journalEntryLines.description,
    })
    .from(journalEntries)
    .innerJoin(
      journalEntryLines,
      and(
        eq(journalEntryLines.journalEntryId, journalEntries.id),
        eq(journalEntryLines.type, LineType.CREDIT),
      ),
    )
    .where(
      and(
        eq(journalEntries.companyId, bill.companyId),
        eq(journalEntries.sourceId, bill.id),
        eq(journalEntries.sourceType, JournalSourceType.AP_VAT_CORRECTION),
        liveEntry,
      ),
    )
    .orderBy(desc(journalEntries.createdAt))
    .limit(1);
  return (
    found && {
      entry: found.entry,
      amount: found.amount,
      documentNumber: correctedInvoiceNumber(found.description),
    }
  );
}

/** The document number in the text of a correction line, if one arrived. */
export function correctedInvoiceNumber(
  description: string | null,
): string | undefined {
  return description?.startsWith(CORRECTED_INVOICE_TEXT)
    ? description.slice(CORRECTED_INVOICE_TEXT.length)
    : undefined;
}

/** The day it counts: the document's arrival, at the latest the last day to wait. */
export function vatCorrectionDay(
  { due }: Pick<WaitingVatCorrection, "due">,
  receivedOn?: string,
): string {
  return receivedOn && receivedOn < due ? receivedOn : due;
}

/**
 * Books a waiting correction on the day its document arrived, or on the last
 * day to wait for it. Null when that day lies in no open period.
 */
export async function bookVatCorrection(
  tx: LedgerTransaction,
  waiting: WaitingVatCorrection,
  params: {
    /** The supplier's corrected invoice; without it the waiting time is over. */
    arrived?: { number: string; receivedOn: string };
    userId?: string;
    logger: EndpointLogger;
  },
): Promise<string | null> {
  const { bill, units, rest } = waiting;
  const { arrived } = params;
  const bookedOn = vatCorrectionDay(waiting, arrived?.receivedOn);
  const vat = (await readBillPosting(tx, bill)).find(
    (line) =>
      line.subtype === AccountSubtype.VAT_RECEIVABLE &&
      line.type === LineType.DEBIT,
  );
  const shared: Pick<
    AutoPostLine,
    | "amount"
    | "currency"
    | "description"
    | "functionalAmount"
    | "functionalCurrency"
    | "exchangeRate"
  > = {
    amount: unitsToAmount(units),
    currency: bill.currency,
    description: arrived
      ? `${CORRECTED_INVOICE_TEXT}${arrived.number}`
      : `${NO_CORRECTED_INVOICE_TEXT}${bill.billNumber ?? bill.supplierName}`,
    ...(rest.exchangeRate && rest.functionalCurrency
      ? {
          functionalAmount:
            Math.round(units * rest.exchangeRate) / UNITS_PER_MAJOR,
          functionalCurrency: rest.functionalCurrency,
          exchangeRate: rest.exchangeRate,
        }
      : {}),
  };
  return await postJournalEntry(
    {
      companyId: bill.companyId,
      date: new Date(`${bookedOn}T00:00:00Z`),
      description: `${RESIDUAL_TEXT.vatCorrection}${bill.billNumber ?? bill.supplierName}`,
      sourceType: JournalSourceType.AP_VAT_CORRECTION,
      sourceId: bill.id,
      postedByUserId: params.userId,
      lines: [
        {
          ...shared,
          subtype: AccountSubtype.OTHER,
          accountNodeId: rest.accountId,
          type: LineType.DEBIT,
        },
        {
          ...shared,
          subtype: AccountSubtype.VAT_RECEIVABLE,
          accountNodeId: vat?.accountId,
          type: LineType.CREDIT,
        },
      ],
      logger: params.logger,
    },
    tx,
  );
}

/** Where the VAT correction of a settled bill stands; undefined without one. */
export async function readVatCorrection(
  client: Pick<typeof db, "select">,
  bill: Pick<typeof paymentBills.$inferSelect, "id" | "companyId">,
): Promise<
  | {
      state: "waiting" | "booked";
      amount: number;
      day: string;
      documentNumber?: string;
    }
  | undefined
> {
  const booked = await findVatCorrection(client, bill);
  if (booked) {
    return {
      state: "booked",
      amount: booked.amount,
      day: isoDay(booked.entry.date),
      documentNumber: booked.documentNumber,
    };
  }
  const [waiting] = await loadWaitingVatCorrections(client, {
    billId: bill.id,
  });
  return (
    waiting && {
      state: "waiting",
      amount: unitsToAmount(waiting.units),
      day: waiting.due,
    }
  );
}
