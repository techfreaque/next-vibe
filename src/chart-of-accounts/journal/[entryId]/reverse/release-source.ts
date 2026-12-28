import "server-only";

import { and, eq, ne } from "drizzle-orm";

import {
  treasuryDebtFacilities,
  treasuryDebtInstalments,
} from "@/finance/treasury/debt/db";

import type { JournalEntry } from "../../../db";
import { journalEntries } from "../../../db";
import { JournalEntryStatus, JournalSourceType } from "../../../enum";
import { journalAccrualInstallments } from "../../accruals/db";
import {
  accountingProvisionEvents,
  accountingProvisions,
} from "../../../provisions/db";
import { deriveProvisionStatus } from "../../../provisions/model";
import type { LedgerTransaction } from "../../../shared/ledger-write";

/**
 * A loan instalment, an accrual month or a provision step was booked by this entry. When the
 * entry is reversed the record follows in the same transaction, so it never
 * claims a booking the books no longer hold and can be booked again.
 *
 * Returns false when the record cannot follow: a later step still builds on
 * this one, or the entry is itself the reversal of such a booking.
 */
export async function releaseReversedSource(
  tx: LedgerTransaction,
  entry: JournalEntry,
): Promise<boolean> {
  if (entry.sourceType !== JournalSourceType.MANUAL) {
    return true;
  }
  if (entry.reversalOfId) {
    return !(await wasBookedByLoanOrProvision(tx, entry, entry.reversalOfId));
  }
  if (!entry.sourceId) {
    return true;
  }

  const [instalment] = await tx
    .update(treasuryDebtInstalments)
    .set({
      status: "SCHEDULED",
      journalEntryId: null,
      postedByUserId: null,
      postedAt: null,
    })
    .where(
      and(
        eq(treasuryDebtInstalments.journalEntryId, entry.id),
        eq(treasuryDebtInstalments.companyId, entry.companyId),
      ),
    )
    .returning({ facilityId: treasuryDebtInstalments.facilityId });
  if (instalment) {
    await tx
      .update(treasuryDebtFacilities)
      .set({ status: "ACTIVE", updatedAt: new Date() })
      .where(
        and(
          eq(treasuryDebtFacilities.id, instalment.facilityId),
          eq(treasuryDebtFacilities.status, "PAID_OFF"),
        ),
      );
    return true;
  }

  // Skipped, not open again: an automatic run would book it a second time.
  const [installment] = await tx
    .update(journalAccrualInstallments)
    .set({
      status: "SKIPPED",
      journalEntryId: null,
      postedByUserId: null,
      postedAt: null,
    })
    .where(
      and(
        eq(journalAccrualInstallments.journalEntryId, entry.id),
        eq(journalAccrualInstallments.companyId, entry.companyId),
      ),
    )
    .returning({ id: journalAccrualInstallments.id });
  if (installment) {
    return true;
  }

  const [event] = await tx
    .select()
    .from(accountingProvisionEvents)
    .where(
      and(
        eq(accountingProvisionEvents.journalEntryId, entry.id),
        eq(accountingProvisionEvents.companyId, entry.companyId),
      ),
    );
  return event ? releaseProvisionEvent(tx, event) : true;
}

/** The first reversal already opened the record again: book it from there. */
async function wasBookedByLoanOrProvision(
  tx: LedgerTransaction,
  entry: JournalEntry,
  originalId: string,
): Promise<boolean> {
  const [original] = await tx
    .select({ sourceId: journalEntries.sourceId })
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.id, originalId),
        eq(journalEntries.companyId, entry.companyId),
      ),
    );
  if (!original?.sourceId) {
    return false;
  }
  const [instalment] = await tx
    .select({ id: treasuryDebtInstalments.id })
    .from(treasuryDebtInstalments)
    .where(eq(treasuryDebtInstalments.id, original.sourceId));
  if (instalment) {
    return true;
  }
  const [event] = await tx
    .select({ id: accountingProvisionEvents.id })
    .from(accountingProvisionEvents)
    .where(eq(accountingProvisionEvents.journalEntryId, originalId));
  return Boolean(event);
}

async function releaseProvisionEvent(
  tx: LedgerTransaction,
  event: typeof accountingProvisionEvents.$inferSelect,
): Promise<boolean> {
  const [provision] = await tx
    .select()
    .from(accountingProvisions)
    .where(eq(accountingProvisions.id, event.provisionId))
    .for("update");
  if (!provision) {
    return false;
  }

  const otherSteps = await tx
    .select({ id: accountingProvisionEvents.id })
    .from(accountingProvisionEvents)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, accountingProvisionEvents.journalEntryId),
    )
    .where(
      and(
        eq(accountingProvisionEvents.provisionId, provision.id),
        ne(accountingProvisionEvents.id, event.id),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
      ),
    )
    .limit(1);
  if (event.eventType === "POST" && otherSteps.length > 0) {
    return false;
  }

  const original =
    provision.originalAmountCents -
    (event.eventType === "INCREASE" ? event.amountCents : 0);
  const released =
    provision.releasedAmountCents -
    (event.eventType === "RELEASE" ? event.amountCents : 0);
  const utilized =
    provision.utilizedAmountCents -
    (event.eventType === "UTILIZE" ? event.amountCents : 0);
  if (released + utilized > original) {
    return false;
  }

  await tx
    .update(accountingProvisions)
    .set({
      originalAmountCents: original,
      releasedAmountCents: released,
      utilizedAmountCents: utilized,
      status: deriveProvisionStatus(
        original,
        released,
        utilized,
        event.eventType !== "POST",
      ),
      updatedAt: new Date(),
    })
    .where(eq(accountingProvisions.id, provision.id));
  return true;
}
