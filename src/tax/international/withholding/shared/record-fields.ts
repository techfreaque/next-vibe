import { z } from "zod";

import {
  WithholdingBasisDB,
  WithholdingDirectionDB,
  WithholdingIncomeTypeDB,
  WithholdingStatusDB,
} from "../../enum";

export const withholdingRecordSchema = z.object({
  id: z.uuid(),
  direction: z.enum(WithholdingDirectionDB),
  payeeName: z.string(),
  counterpartyCountry: z.string(),
  incomeType: z.enum(WithholdingIncomeTypeDB),
  paymentDate: z.string(),
  currency: z.string(),
  grossCents: z.number().int(),
  basis: z.enum(WithholdingBasisDB),
  appliedRatePpm: z.number().int(),
  withheldCents: z.number().int(),
  netCents: z.number().int(),
  certificateRef: z.string().nullable(),
  dueDate: z.string().nullable(),
  status: z.enum(WithholdingStatusDB),
  settledOn: z.string().nullable(),
  settlementRef: z.string().nullable(),
});

export const EXAMPLE_RECORD = {
  id: "00000000-0000-4000-8000-000000000007",
  direction: "enums.direction.withheld" as const,
  payeeName: "Example Media LLC",
  counterpartyCountry: "US",
  incomeType: "enums.incomeType.royalties" as const,
  paymentDate: "2026-03-12",
  currency: "EUR",
  grossCents: 100000,
  basis: "enums.basis.treaty" as const,
  appliedRatePpm: 100_000,
  withheldCents: 10000,
  netCents: 90000,
  certificateRef: "IRS Form 6166 2026",
  dueDate: "2026-04-15",
  status: "enums.status.open" as const,
  settledOn: null,
  settlementRef: null,
};
