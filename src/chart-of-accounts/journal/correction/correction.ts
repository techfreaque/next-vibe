/**
 * Correcting a booked entry: it leaves the books by a reversal and the right
 * entry follows in the same transaction. The new entry names the wrong one as
 * its source, so all three stay linked.
 */

import "server-only";

import { and, eq, isNull, type SQL, type SQLWrapper } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import { journalEntries, type JournalEntry } from "../../db";
import { JournalEntryStatus, JournalSourceType } from "../../enum";
import { accountingDay } from "../../shared/journal-validation";
import {
  findOpenPeriod,
  type LedgerTransaction,
} from "../../shared/ledger-write";
import { hasManagedJournalDocument } from "../[entryId]/reverse/managed-document";
import { reverseLockedEntry } from "../[entryId]/reverse/reverse-entry";
import { scopedTranslation } from "./i18n";

type LinkedEntry = Pick<JournalEntry, "id" | "entryNumber">;

export function isCorrectionOf(
  entry: Pick<
    typeof journalEntries,
    "companyId" | "sourceType" | "sourceId" | "reversalOfId"
  >,
  originalId: string | SQLWrapper,
  companyId: string | SQLWrapper,
): SQL | undefined {
  return and(
    eq(entry.companyId, companyId),
    eq(entry.sourceType, JournalSourceType.MANUAL),
    eq(entry.sourceId, originalId),
    isNull(entry.reversalOfId),
  );
}

/** The entry that replaced this one. */
export async function findCorrection(
  tx: Pick<LedgerTransaction, "select">,
  { id, companyId }: Pick<JournalEntry, "id" | "companyId">,
): Promise<LinkedEntry | undefined> {
  const [correction] = await tx
    .select({ id: journalEntries.id, entryNumber: journalEntries.entryNumber })
    .from(journalEntries)
    .where(isCorrectionOf(journalEntries, id, companyId))
    .limit(1);
  return correction;
}

/** The entry this one replaced. Other sources, such as a loan, are no entries. */
export async function findCorrected(
  tx: Pick<LedgerTransaction, "select">,
  {
    sourceId,
    sourceType,
    companyId,
  }: Pick<JournalEntry, "sourceId" | "sourceType" | "companyId">,
): Promise<LinkedEntry | undefined> {
  if (!sourceId || sourceType !== JournalSourceType.MANUAL) {
    return undefined;
  }
  const [corrected] = await tx
    .select({ id: journalEntries.id, entryNumber: journalEntries.entryNumber })
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.id, sourceId),
        eq(journalEntries.companyId, companyId),
      ),
    );
  return corrected;
}

/**
 * Only entries a person wrote can be replaced here. What another module
 * booked is changed there, else its record would claim a booking that is gone.
 */
export async function canCorrectEntry(
  tx: LedgerTransaction,
  entry: JournalEntry,
): Promise<boolean> {
  if (
    entry.sourceType !== JournalSourceType.MANUAL ||
    entry.status === JournalEntryStatus.DRAFT ||
    entry.reversalOfId
  ) {
    return false;
  }
  if (entry.sourceId && !(await findCorrected(tx, entry))) {
    return false;
  }
  return (
    !(await findCorrection(tx, entry)) &&
    !(await hasManagedJournalDocument(tx, entry))
  );
}

/**
 * Takes the wrong entry out of the books. The caller holds the ledger lock and
 * books the right one next. An entry that is already reversed only gets linked.
 */
export async function withdrawForCorrection(
  tx: LedgerTransaction,
  {
    entryId,
    companyId,
    userId,
    locale,
  }: {
    entryId: string;
    companyId: string;
    userId: string;
    locale: CountryLanguage;
  },
): Promise<ResponseType<{ correctedNumber: string }>> {
  const { t } = scopedTranslation.scopedT(locale);
  const [entry] = await tx
    .select()
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.id, entryId),
        eq(journalEntries.companyId, companyId),
      ),
    )
    .for("update");
  if (!entry) {
    return fail({
      message: t("errors.notFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  const correction = await findCorrection(tx, entry);
  if (correction) {
    return fail({
      message: t("errors.alreadyCorrected", { number: correction.entryNumber }),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  if (!(await canCorrectEntry(tx, entry))) {
    return fail({
      message: t("errors.ownedElsewhere"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  if (entry.status === JournalEntryStatus.POSTED) {
    // On the same day the wrong amount never shows in a report. Once that
    // month is closed the reversal belongs to today.
    // The day the entry counts on, also for one stored with its time of day.
    const day = accountingDay(entry.date);
    const reversal = await reverseLockedEntry(tx, {
      entryId,
      reversalDate: (await findOpenPeriod(tx, companyId, day))
        ? day
        : undefined,
      userId,
      locale,
    });
    if (!reversal.success) {
      return reversal;
    }
  }
  return success({ correctedNumber: entry.entryNumber });
}
