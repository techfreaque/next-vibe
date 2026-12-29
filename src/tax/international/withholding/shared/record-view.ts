import type { TaxWithholdingRecord } from "../../db";

export function toRecordView(row: TaxWithholdingRecord): {
  id: string;
  direction: TaxWithholdingRecord["direction"];
  payeeName: string;
  counterpartyCountry: string;
  incomeType: TaxWithholdingRecord["incomeType"];
  paymentDate: string;
  currency: string;
  grossCents: number;
  basis: TaxWithholdingRecord["basis"];
  appliedRatePpm: number;
  withheldCents: number;
  netCents: number;
  certificateRef: string | null;
  dueDate: string | null;
  status: TaxWithholdingRecord["status"];
  settledOn: string | null;
  settlementRef: string | null;
} {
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
  };
}
