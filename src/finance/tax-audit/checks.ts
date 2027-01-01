/** What an auditor looks at first, counted from the books. */

import "server-only";

import {
  and,
  asc,
  between,
  count,
  eq,
  gte,
  inArray,
  isNotNull,
  isNull,
  lte,
  ne,
  sql,
} from "drizzle-orm";

import {
  accountingPeriods,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  JournalEntryStatus,
  JournalSourceType,
  ledgerEntryStatuses,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { accountingPeriodReopenings } from "@/chart-of-accounts/period/[periodId]/reopen/db";
import { journalSelection } from "@/chart-of-accounts/shared/journal-selection";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { recordAttachments } from "@/documents/db";
import { AttachmentRecordType } from "@/documents/enum";
import { accountingOriginals } from "@/finance/document-archive/db";
import { paymentBills, paymentInvoices } from "@/payment/db";

import { type AuditCheck, auditFixKinds } from "./model";
import {
  missingNumbers,
  type NumberedRecord,
  repeatedNumbers,
} from "./numbers";

type Reader = Pick<LedgerTransaction, "select">;

const SHOWN = 20;
const ENTRY_NUMBER = /^(JE-\d{4}-)(\d{1,15})$/u;

const check = (
  kind: AuditCheck["kind"],
  values: readonly string[],
  total = values.length,
): AuditCheck => ({
  kind,
  count: total,
  values: values.slice(0, SHOWN),
  fix: auditFixKinds.some((fix) => fix === kind),
});

const countOf = async (
  rows: PromiseLike<{ count: number }[]>,
): Promise<number> => (await rows)[0]?.count ?? 0;
const total = count();

/** Gaps of the entry numbers, which start again each calendar year. */
function entryGaps(
  entries: readonly { number: string; day: string }[],
  range: { from: string; to: string },
): string[] {
  const ranges = new Map<string, NumberedRecord[]>();
  for (const { number, day } of entries) {
    const [, prefix, digits] = ENTRY_NUMBER.exec(number) ?? [];
    if (prefix && digits) {
      ranges.set(prefix, [
        ...(ranges.get(prefix) ?? []),
        { sequence: Number(digits), day },
      ]);
    }
  }
  return [...ranges].flatMap(([prefix, records]) =>
    missingNumbers(records, range).map(
      (sequence) => `${prefix}${String(sequence).padStart(4, "0")}`,
    ),
  );
}

export async function auditChecks(
  tx: Reader,
  companyId: string,
  range: { from: string; to: string },
): Promise<AuditCheck[]> {
  const inYear = and(
    eq(journalEntries.companyId, companyId),
    journalSelection({ dateFrom: range.from, dateTo: range.to }),
  );
  const posted = and(
    inYear,
    inArray(journalEntries.status, ledgerEntryStatuses),
  );
  const invoices = await tx
    .select({
      sequence: paymentInvoices.invoiceSequenceNumber,
      day: paymentInvoices.invoiceDate,
      number: paymentInvoices.invoiceNumber,
    })
    .from(paymentInvoices)
    .where(
      and(
        eq(paymentInvoices.companyId, companyId),
        isNotNull(paymentInvoices.invoiceSequenceNumber),
      ),
    );
  const numbered = invoices.flatMap(({ sequence, day }) =>
    sequence === null ? [] : [{ sequence, day }],
  );
  const inRange = numbered.filter(
    ({ day }) => day >= range.from && day <= range.to,
  );
  const entries = await tx
    .select({
      number: journalEntries.entryNumber,
      day: sql<string>`to_char(${journalEntries.date}, 'YYYY-MM-DD')`,
    })
    .from(journalEntries)
    .where(eq(journalEntries.companyId, companyId));
  const unbalanced = await tx
    .select({ number: journalEntries.entryNumber })
    .from(journalEntries)
    .innerJoin(
      journalEntryLines,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .where(posted)
    .groupBy(journalEntries.id)
    .having(
      sql`abs(sum(case when ${journalEntryLines.type} = ${LineType.DEBIT} then 1 else -1 end * coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount}))) >= 0.01`,
    );
  const withoutOriginal = await tx
    .select({
      number: paymentBills.billNumber,
      supplier: paymentBills.supplierName,
    })
    .from(paymentBills)
    .leftJoin(
      accountingOriginals,
      eq(accountingOriginals.billId, paymentBills.id),
    )
    .leftJoin(
      recordAttachments,
      and(
        eq(recordAttachments.recordId, paymentBills.id),
        eq(recordAttachments.recordType, AttachmentRecordType.BILL),
        isNull(recordAttachments.deletedAt),
      ),
    )
    .where(
      and(
        eq(paymentBills.companyId, companyId),
        isNotNull(paymentBills.journalEntryId),
        isNull(accountingOriginals.id),
        isNull(recordAttachments.id),
        gte(paymentBills.billDate, new Date(`${range.from}T00:00:00.000Z`)),
        lte(paymentBills.billDate, new Date(`${range.to}T23:59:59.999Z`)),
      ),
    )
    .orderBy(asc(paymentBills.billDate));
  const drafts = await tx
    .select({ number: journalEntries.entryNumber })
    .from(journalEntries)
    .where(and(inYear, eq(journalEntries.status, JournalEntryStatus.DRAFT)))
    .orderBy(asc(journalEntries.entryNumber));
  const openPeriods = await tx
    .select({ name: accountingPeriods.name })
    .from(accountingPeriods)
    .where(
      and(
        eq(accountingPeriods.companyId, companyId),
        eq(accountingPeriods.status, PeriodStatus.OPEN),
        between(
          accountingPeriods.endDate,
          new Date(`${range.from}T00:00:00.000Z`),
          new Date(`${range.to}T23:59:59.999Z`),
        ),
        // The running month stays open.
        sql`${accountingPeriods.endDate} < now()`,
      ),
    )
    .orderBy(asc(accountingPeriods.startDate));
  const late = await countOf(
    tx
      .select({ count: total })
      .from(journalEntries)
      .where(
        and(
          posted,
          // Non-cash transactions are recorded by the end of the following month.
          sql`${journalEntries.postedAt} >= date_trunc('month', ${journalEntries.date}) + interval '2 months'`,
        ),
      ),
  );
  const corrections = await countOf(
    tx
      .select({ count: total })
      .from(journalEntries)
      .where(and(posted, isNotNull(journalEntries.reversalOfId))),
  );
  const tillSales = await countOf(
    tx
      .select({ count: total })
      .from(journalEntries)
      .where(
        and(posted, eq(journalEntries.sourceType, JournalSourceType.POS_ORDER)),
      ),
  );
  const reopened = await countOf(
    tx
      .select({ count: total })
      .from(accountingPeriodReopenings)
      .innerJoin(
        accountingPeriods,
        eq(accountingPeriods.id, accountingPeriodReopenings.periodId),
      )
      .where(
        and(
          eq(accountingPeriods.companyId, companyId),
          ne(accountingPeriods.startDate, accountingPeriods.endDate),
          lte(
            accountingPeriods.startDate,
            new Date(`${range.to}T23:59:59.999Z`),
          ),
          gte(
            accountingPeriods.endDate,
            new Date(`${range.from}T00:00:00.000Z`),
          ),
        ),
      ),
  );
  return [
    check("invoiceGaps", missingNumbers(numbered, range).map(String)),
    check("invoiceRepeats", repeatedNumbers(inRange).map(String)),
    check("entryGaps", entryGaps(entries, range)),
    check(
      "unbalanced",
      unbalanced.map(({ number }) => number),
    ),
    check(
      "billsWithoutOriginal",
      withoutOriginal.map(({ number, supplier }) =>
        [supplier, number].filter(Boolean).join(" "),
      ),
    ),
    check(
      "drafts",
      drafts.map(({ number }) => number),
    ),
    check(
      "openPeriods",
      openPeriods.map(({ name }) => name),
    ),
    check("lateEntries", [], late),
    check("corrections", [], corrections),
    check("reopened", [], reopened),
    check("tillSales", [], tillSales),
  ];
}
