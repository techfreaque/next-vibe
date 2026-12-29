import type { z } from "zod";

import type { TaxWithholdingRecord } from "../../db";
import type { withholdingRecordSchema } from "./record-fields";

export function toRecordView(
  row: TaxWithholdingRecord,
): z.infer<typeof withholdingRecordSchema> {
  return {
    id: row.id,
    direction: row.direction,
    payeeName: row.payeeName,
    counterpartyCountry: row.counterpartyCountry,
    incomeType: row.incomeType,
    paymentDate: row.paymentDate,
    currency: row.currency,
    grossCents: row.grossCents,
    basis: row.basis,
    appliedRatePpm: row.appliedRatePpm,
    withheldCents: row.withheldCents,
    netCents: row.netCents,
    certificateRef: row.certificateRef,
    dueDate: row.dueDate,
    status: row.status,
    settledOn: row.settledOn,
    settlementRef: row.settlementRef,
    reversedOn: row.reversedOn,
    reversalReason: row.reversalReason,
    reversesRecordId: row.reversesRecordId,
    correctsRecordId: row.correctsRecordId,
  };
}
