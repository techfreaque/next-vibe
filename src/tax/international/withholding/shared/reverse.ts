import "server-only";

import { and, eq, isNull } from "drizzle-orm";
import type { DbTransaction } from "next-vibe/database/utils/repository-helpers";

import { type TaxWithholdingRecord, taxWithholdingRecords } from "../../db";
import { WithholdingStatus } from "../../enum";

/**
 * Withdraws a wrong entry without deleting it. Nothing was paid yet: the entry
 * is cancelled. Already paid or credited: it stays as it was filed, and a
 * counter entry dated today takes the amount back.
 *
 * Returns null when the entry is withdrawn already or is a counter entry.
 */
export async function reverseWithholdingRecord(
  tx: DbTransaction,
  recordId: string,
  reason: string,
  userId: string,
): Promise<TaxWithholdingRecord | null> {
  const today = new Date().toISOString().slice(0, 10);
  const [record] = await tx
    .update(taxWithholdingRecords)
    .set({ reversedOn: today, reversalReason: reason, updatedAt: new Date() })
    .where(
      and(
        eq(taxWithholdingRecords.id, recordId),
        isNull(taxWithholdingRecords.reversedOn),
        isNull(taxWithholdingRecords.reversesRecordId),
      ),
    )
    .returning();
  if (!record) {
    return null;
  }
  if (record.status === WithholdingStatus.OPEN) {
    const [cancelled] = await tx
      .update(taxWithholdingRecords)
      .set({ status: WithholdingStatus.CANCELLED })
      .where(eq(taxWithholdingRecords.id, recordId))
      .returning();
    return cancelled ?? null;
  }
  await tx.insert(taxWithholdingRecords).values({
    companyId: record.companyId,
    direction: record.direction,
    payeeName: record.payeeName,
    counterpartyCountry: record.counterpartyCountry,
    partnerId: record.partnerId,
    sourceDocumentId: record.sourceDocumentId,
    incomeType: record.incomeType,
    paymentDate: today,
    currency: record.currency,
    grossCents: -record.grossCents,
    basis: record.basis,
    statutoryRatePpm: record.statutoryRatePpm,
    appliedRatePpm: record.appliedRatePpm,
    withheldCents: -record.withheldCents,
    netCents: -record.netCents,
    certificateRef: record.certificateRef,
    status: WithholdingStatus.OPEN,
    reversesRecordId: record.id,
    profileId: record.profileId,
    createdByUserId: userId,
  });
  return record;
}
