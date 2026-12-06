import "server-only";

import { and, type SQL, sql } from "drizzle-orm";

import { accountNodes, journalEntries, journalEntryLines } from "../../db";
import { LineType } from "../../enum";

export interface JournalFindingRow extends Record<
  string,
  string | number | null
> {
  entryId: string;
  entryNumber: string;
  date: string;
  currency: string;
  difference: string | null;
  invalidLineCount: number;
  findingCount: number;
  journalCount: number;
}

export function journalFindingsQuery(
  conditions: SQL[],
  baseCurrency: string,
  useFunctionalAmount: boolean | null,
): SQL {
  // Check whole journals independently of a currency filter on account totals.
  // Use the unfiltered report's valuation when available. For legacy mixed books
  // without a single report currency, select a valuation per journal instead.
  return sql`
    with entry_lines as (
      select
        ${journalEntries.id} as entry_id,
        ${journalEntries.entryNumber} as entry_number,
        ${journalEntries.date} as entry_date,
        ${journalEntryLines.currency} as original_currency,
        ${journalEntryLines.amount} as original_amount,
        coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount}) as base_amount,
        case
          when ${journalEntryLines.type} = ${LineType.DEBIT} then 1
          when ${journalEntryLines.type} = ${LineType.CREDIT} then -1
        end as direction,
        coalesce(${useFunctionalAmount}::boolean, bool_and(
          (case when ${journalEntryLines.functionalAmount} is not null
            then ${journalEntryLines.functionalCurrency}
            else ${journalEntryLines.currency}
          end) is not distinct from ${baseCurrency}
        ) over (partition by ${journalEntries.id})) as use_base
      from ${journalEntryLines}
      join ${journalEntries} on ${journalEntryLines.journalEntryId} = ${journalEntries.id}
      join ${accountNodes} on ${journalEntryLines.accountId} = ${accountNodes.id}
      where ${and(...conditions)}
    ),
    journal_totals as (
      select entry_id, entry_number, entry_date,
        case when use_base then ${baseCurrency} else original_currency end as currency,
        sum(direction * case when use_base then base_amount else original_amount end) as difference,
        count(*) filter (where direction is null)::int as invalid_line_count
      from entry_lines
      group by entry_id, entry_number, entry_date, currency
    ),
    findings as (
      select * from journal_totals
      where difference <> 0 or invalid_line_count > 0
    ),
    counts as (
      select count(*)::int as findings, count(distinct entry_id)::int as journals
      from findings
    )
    select entry_id as "entryId", entry_number as "entryNumber",
      to_char(entry_date, 'YYYY-MM-DD') as date, currency,
      case when invalid_line_count = 0 then difference::numeric(30, 4)::text end as difference,
      invalid_line_count as "invalidLineCount", counts.findings as "findingCount",
      counts.journals as "journalCount"
    from findings cross join counts
    order by entry_date desc, entry_id, currency
    limit 20
  `;
}
