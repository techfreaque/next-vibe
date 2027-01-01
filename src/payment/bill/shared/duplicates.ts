import "server-only";

import { type SQL, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { journalEntries } from "@/chart-of-accounts/db";
import {
  JournalEntryStatus,
  JournalSourceType,
} from "@/chart-of-accounts/enum";
import { accountingImportApplications } from "@/finance/accounting-import/db";
import { accountingOriginals } from "@/finance/document-archive/db";
import { billMailboxReview } from "@/messenger/system-mailbox/bills/db";

import { paymentBills } from "../../db";
import { BillStatus } from "../../enum";
import type { BillDuplicatePair } from "./duplicate-types";

type BillIdentity = Pick<
  typeof paymentBills.$inferSelect,
  | "companyId"
  | "supplierName"
  | "supplierVatNumber"
  | "billNumber"
  | "billDate"
  | "currency"
  | "total"
> & { vendorId?: string };

type BillDuplicateRead = Pick<typeof db, "execute">;

function folded(value: SQL): SQL {
  return sql`nullif(upper(btrim(regexp_replace(normalize(${value}, NFKC), '[[:space:]]+', ' ', 'g'))), '')`;
}

function compact(value: SQL): SQL {
  return sql`nullif(regexp_replace(${folded(value)}, '[[:space:]./_-]+', '', 'g'), '')`;
}

function documentReference(value: SQL): SQL {
  return sql`regexp_replace(${folded(value)}, '[ ]+(?=[./_-])|(?<=[./_-])[ ]+', '', 'g')`;
}

function storedIdentity(): SQL {
  return sql`
    ${paymentBills.id} as id, ${paymentBills.metadata}->>'vendorId' as vendor,
    ${compact(sql`${paymentBills.supplierVatNumber}`)} as vat,
    ${compact(sql`${paymentBills.supplierName}`)} as supplier_key,
    ${folded(sql`${paymentBills.supplierName}`)} as supplier_name,
    ${documentReference(sql`${paymentBills.billNumber}`)} as reference_key,
    ${paymentBills.billDate}::date as bill_day, ${paymentBills.currency} as currency,
    ${paymentBills.total} as total
  `;
}

// Names support a conservative fallback. Two known, different supplier identities
// cannot create a name-only or typographic match.
function sameSupplier(): SQL {
  return sql`(
    coalesce(a.vendor = b.vendor, false)
    or (
      (a.vendor is null or b.vendor is null)
      and (coalesce(a.vat = b.vat, false)
        or ((a.vat is null or b.vat is null) and a.supplier_key = b.supplier_key))
    )
  )`;
}

function sameDocumentReference(): SQL {
  return sql`(
    ${sameSupplier()} and a.reference_key = b.reference_key
    and (
      a.vendor = b.vendor or a.vat = b.vat
      or (a.supplier_name = b.supplier_name and a.bill_day = b.bill_day
        and a.currency = b.currency
        and (a.vendor is not null or b.vendor is not null or a.total = b.total))
    )
  ) is true`;
}

function reversed(billId: SQL, companyId: SQL): SQL {
  // A reversed AP posting is historical evidence (VOIDED is only for bills
  // that never reached the ledger).
  return sql`(
    exists (select 1 from ${journalEntries}
      where ${journalEntries.companyId} = ${companyId}
        and ${journalEntries.sourceType} = ${JournalSourceType.AP_BILL}
        and ${journalEntries.sourceId} = ${billId}
        and ${journalEntries.reversalOfId} is null
        and ${journalEntries.status} = ${JournalEntryStatus.REVERSED})
    and not ${hasPosting(billId, companyId)}
  )`;
}

function hasPosting(billId: SQL, companyId: SQL): SQL {
  return sql`exists (select 1 from ${journalEntries}
    where ${journalEntries.companyId} = ${companyId}
      and ${journalEntries.sourceType} = ${JournalSourceType.AP_BILL}
      and ${journalEntries.sourceId} = ${billId}
      and ${journalEntries.reversalOfId} is null
      and ${journalEntries.status} = ${JournalEntryStatus.POSTED})`;
}

export async function hasExactIncomingBill(
  reader: BillDuplicateRead,
  bill: BillIdentity,
): Promise<boolean> {
  if (!bill.billNumber) {
    return false;
  }
  const matches = await reader.execute<{ id: string }>(sql`
    with a as (
      select ${bill.vendorId ?? null}::text as vendor,
        ${compact(sql`${bill.supplierVatNumber}::text`)} as vat,
        ${compact(sql`${bill.supplierName}::text`)} as supplier_key,
        ${folded(sql`${bill.supplierName}::text`)} as supplier_name,
        ${documentReference(sql`${bill.billNumber}::text`)} as reference_key,
        ${bill.billDate.toISOString()}::date as bill_day, ${bill.currency}::text as currency,
        ${bill.total}::numeric as total
    ), b as (
      select ${storedIdentity()}
      from ${paymentBills}
      where ${paymentBills.companyId} = ${bill.companyId}
        and ${paymentBills.billNumber} is not null
        and ${paymentBills.status} <> ${BillStatus.VOIDED}
        and not ${reversed(sql`${paymentBills.id}`, sql`${paymentBills.companyId}`)}
    )
    select b.id from b cross join a where ${sameDocumentReference()} limit 1
  `);
  return matches.rows.length > 0;
}

// At most one edit or one adjacent transposition. Only considered alongside
// corroborating supplier, currency, amount and nearby date evidence.
function nearbyReference(): SQL {
  return sql`(
    least(length(a.reference_compact), length(b.reference_compact)) >= 5
    and greatest(length(a.reference_compact), length(b.reference_compact)) <= 100
    and abs(length(a.reference_compact) - length(b.reference_compact)) <= 1
    and exists (
      select 1 from generate_series(1, greatest(length(a.reference_compact), length(b.reference_compact))) p
      where left(a.reference_compact, p - 1) = left(b.reference_compact, p - 1)
        and (
          (length(a.reference_compact) = length(b.reference_compact) and (
            substr(a.reference_compact, p + 1) = substr(b.reference_compact, p + 1)
            or (substr(a.reference_compact, p, 2) = reverse(substr(b.reference_compact, p, 2))
              and substr(a.reference_compact, p + 2) = substr(b.reference_compact, p + 2))
          ))
          or (length(a.reference_compact) > length(b.reference_compact)
            and substr(a.reference_compact, p + 1) = substr(b.reference_compact, p))
          or (length(b.reference_compact) > length(a.reference_compact)
            and substr(a.reference_compact, p) = substr(b.reference_compact, p + 1))
        )
    )
  )`;
}

function isOneOf(id: SQL, billIds: readonly string[]): SQL {
  return sql`${id} in (${sql.join(
    billIds.map((billId) => sql`${billId}`),
    sql`, `,
  )})`;
}

function originalPairs(companyId: string, billIds?: readonly string[]): SQL {
  return sql`
    select distinct a.bill_id as first_id, b.bill_id as second_id
    from ${accountingOriginals} a
    join ${accountingOriginals} b on b.company_id = a.company_id and b.sha256 = a.sha256
      and ${billIds ? sql`${isOneOf(sql`a.bill_id`, billIds)} and b.bill_id <> a.bill_id` : sql`a.bill_id < b.bill_id`}
    where a.company_id = ${companyId}
  `;
}

export async function hasPostedBillDuplicate(
  reader: BillDuplicateRead,
  companyId: string,
  billId: string,
): Promise<boolean> {
  const matches = await reader.execute<{ id: string }>(sql`
    with originals as (${originalPairs(companyId, [billId])}), bills as (
      select ${storedIdentity()}
      from ${paymentBills}
      where ${paymentBills.companyId} = ${companyId}
        and (${paymentBills.id} = ${billId}
          or ((${paymentBills.status} in (${BillStatus.APPROVED}, ${BillStatus.PAID})
            or ${paymentBills.journalEntryId} is not null
            or ${hasPosting(sql`${paymentBills.id}`, sql`${paymentBills.companyId}`)})
          and not ${reversed(sql`${paymentBills.id}`, sql`${paymentBills.companyId}`)}))
    )
    select b.id from bills a join bills b on a.id <> b.id
    left join originals on originals.first_id = a.id and originals.second_id = b.id
    where a.id = ${billId} and (originals.first_id is not null or ${sameDocumentReference()})
    limit 1
  `);
  return matches.rows.length > 0;
}

function record(alias: "a" | "b"): SQL {
  const row = sql.identifier(alias);
  return sql`jsonb_build_object(
    'id', ${row}.id, 'reference', ${row}.reference, 'supplier', ${row}.supplier,
    'date', to_char(${row}.bill_day, 'YYYY-MM-DD'), 'currency', ${row}.currency,
    'total', ${row}.total::text, 'status', ${row}.status, 'source', ${row}.source,
    'archived', ${row}.archived, 'reversed', ${row}.reversed
  )`;
}

export async function readBillDuplicates(
  reader: BillDuplicateRead,
  scope: {
    companyId: string;
    /** Only pairs of these bills, each as the first of its pair. */
    billIds?: readonly string[];
    limit: number;
    offset?: number;
  },
): Promise<{ pairs: BillDuplicatePair[]; hasMore: boolean }> {
  const { companyId, billIds, limit, offset = 0 } = scope;
  const { rows } = await reader.execute<BillDuplicatePair>(sql`
    with originals as (${originalPairs(companyId, billIds)}), bills as (
      select ${storedIdentity()}, ${paymentBills.billNumber} as reference,
        ${paymentBills.supplierName} as supplier, ${paymentBills.taxAmount} as tax,
        ${paymentBills.status} as status,
        ${compact(sql`${paymentBills.billNumber}`)} as reference_compact,
        ${reversed(sql`${paymentBills.id}`, sql`${paymentBills.companyId}`)} as reversed,
        exists (select 1 from ${accountingOriginals}
          where ${accountingOriginals.companyId} = ${companyId}
            and ${accountingOriginals.billId} = ${paymentBills.id}) as archived,
        case
          when exists (select 1 from ${billMailboxReview}
            where ${billMailboxReview.companyId} = ${companyId}
              and ${billMailboxReview.billId} = ${paymentBills.id})
            or ${paymentBills.metadata}->>'mailboxTaxPending' is not null then 'mailbox'
          when exists (select 1 from ${accountingImportApplications}
            where ${accountingImportApplications.companyId} = ${companyId}
              and ${accountingImportApplications.billId} = ${paymentBills.id}) then 'imported'
          when ${paymentBills.metadata}->>'bankStatementLineId' is not null then 'bank'
          when ${paymentBills.metadata}->>'purchaseOrderId' is not null then 'purchaseOrder'
          when ${paymentBills.metadata}->>'supplierEvidenceId' is not null then 'supplierEvidence'
          else 'manual'
        end as source
      from ${paymentBills} where ${paymentBills.companyId} = ${companyId}
    ), supplier_keys as (
      select bills.*, key.kind, key.value
      from bills cross join lateral (
        values ('vendor', vendor), ('vat', vat), ('name', supplier_key)
      ) as key(kind, value)
      where key.value is not null
    ), candidates as (
      select a.id as first_id, b.id as second_id from supplier_keys a join supplier_keys b
        on a.kind = b.kind and a.value = b.value and a.reference_compact = b.reference_compact
        and ${billIds ? sql`${isOneOf(sql`a.id`, billIds)} and a.id <> b.id` : sql`a.id < b.id`}
      union
      select a.id as first_id, b.id as second_id from supplier_keys a join supplier_keys b
        on a.kind = b.kind and a.value = b.value and a.currency = b.currency and a.total = b.total
        and b.bill_day between a.bill_day - 7 and a.bill_day + 7
        and ${billIds ? sql`${isOneOf(sql`a.id`, billIds)} and a.id <> b.id` : sql`a.id < b.id`}
      where a.total > 0
      union
      select first_id, second_id from originals
    ), evidence as (
      select a.id as first_id, b.id as second_id, originals.first_id is not null as original,
        ${sameDocumentReference()} as exact_reference,
        (${sameSupplier()} and a.reference_key = b.reference_key) is true as reference,
        (${sameSupplier()} and a.reference_key <> b.reference_key and (
          a.reference_compact = b.reference_compact
          or (a.currency = b.currency and a.total = b.total and a.total > 0
            and b.bill_day between a.bill_day - 7 and a.bill_day + 7
            and ${nearbyReference()})
        )) is true as reference_variant,
        (${sameSupplier()} and a.currency = b.currency and a.total = b.total and a.total > 0
          and (a.reference_key is null or b.reference_key is null)
          and ((a.bill_day = b.bill_day and a.tax = b.tax)
            or ((a.source = 'bank' or b.source = 'bank')
              and b.bill_day between a.bill_day - 7 and a.bill_day + 7))
        ) is true as same_amount_and_date
      from candidates c join bills a on a.id = c.first_id join bills b on b.id = c.second_id
      left join originals on originals.first_id = a.id and originals.second_id = b.id
    )
    select ${record("a")} as first, ${record("b")} as second,
      jsonb_build_object(
        'original', e.original, 'reference', e.reference,
        'referenceVariant', e.reference_variant, 'sameAmountAndDate', e.same_amount_and_date
      ) as evidence,
      (e.original or e.exact_reference) as exact
    from evidence e join bills a on a.id = e.first_id join bills b on b.id = e.second_id
    where e.original or e.reference or e.reference_variant or e.same_amount_and_date
    order by (e.original or e.exact_reference) desc, greatest(a.bill_day, b.bill_day) desc, a.id, b.id
    limit ${limit + 1} offset ${offset}
  `);
  return { pairs: rows.slice(0, limit), hasMore: rows.length > limit };
}
