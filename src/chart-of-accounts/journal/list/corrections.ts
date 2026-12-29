/** The journal list presents one current entry per correction, with history reachable from its detail. */

import { aliasedTable, and, eq, isNull, or, type SQL, sql } from "drizzle-orm";

import { journalEntries } from "../../db";
import { JournalEntryStatus, JournalSourceType } from "../../enum";
import {
  journalSearch,
  journalSelection,
} from "../../shared/journal-selection";
import { isCorrectionOf } from "../correction/correction";
import type { CoaJournalListRequestOutput } from "./definition";

const original = aliasedTable(journalEntries, "journal_original");
const reversal = aliasedTable(journalEntries, "journal_reversal");
const replacement = aliasedTable(journalEntries, "journal_replacement");

export function journalListSelection(
  data: CoaJournalListRequestOutput,
): SQL | undefined {
  const { search, status, ...scope } = data;
  const matches = journalSearch(search);
  return and(
    journalSelection({ ...scope, status }),
    // A report period must retain either leg of a reversal that crosses its boundary.
    status !== JournalEntryStatus.REVERSED
      ? sql`not exists (
          select 1 from ${journalEntries} as ${original}
          join ${journalEntries} as ${reversal} on ${and(
            eq(reversal.id, original.reversedById),
            eq(reversal.reversalOfId, original.id),
            eq(reversal.companyId, original.companyId),
            isNull(reversal.reversedById),
            journalSelection(scope, reversal),
          )}
          join ${journalEntries} as ${replacement} on ${and(
            isCorrectionOf(replacement, original.id, original.companyId),
            journalSelection(scope, replacement),
          )}
          where ${and(
            eq(original.companyId, journalEntries.companyId),
            or(
              eq(original.id, journalEntries.id),
              eq(reversal.id, journalEntries.id),
            ),
            journalSelection(scope, original),
          )}
        )`
      : undefined,
    matches &&
      or(
        matches,
        and(
          eq(journalEntries.sourceType, JournalSourceType.MANUAL),
          sql`${journalEntries.sourceId} is not null`,
          sql`exists (
      with recursive previous(id) as (
        select ${journalEntries.id}
        union
        select ${original.id}
        from previous
        join ${journalEntries} as ${replacement} on ${replacement.id} = previous.id
        join ${journalEntries} as ${original} on ${and(
          isCorrectionOf(replacement, original.id, original.companyId),
          eq(original.companyId, journalEntries.companyId),
        )}
      )
      select 1 from previous
      join ${journalEntries} as ${original} on ${original.id} = previous.id
      left join ${journalEntries} as ${reversal} on ${and(
        eq(reversal.id, original.reversedById),
        eq(reversal.companyId, original.companyId),
      )}
      where ${or(journalSearch(search, original), journalSearch(search, reversal))}
    )`,
        ),
      ),
  );
}

/** Each reversal flips the sign, including when a reversal is itself undone. */
export const journalAmountSign = sql<number>`case
  when ${journalEntries.reversalOfId} is null then 1
  else coalesce((
    with recursive history(id, parent, sign) as (
      select ${journalEntries.id}, ${journalEntries.reversalOfId}, 1
      union
      select ${original.id}, ${original.reversalOfId}, -history.sign
      from history join ${journalEntries} as ${original} on ${original.id} = history.parent
        and ${original.companyId} = ${journalEntries.companyId}
    )
    select sign from history where parent is null
  ), -1)
end`;

export const isCorrectedEntry = sql<boolean>`exists (
  select 1 from ${journalEntries} as ${original}
  join ${journalEntries} as ${reversal} on ${and(
    eq(reversal.id, original.reversedById),
    eq(reversal.companyId, original.companyId),
    eq(reversal.reversalOfId, original.id),
  )}
  where ${isCorrectionOf(journalEntries, original.id, original.companyId)}
)`;
