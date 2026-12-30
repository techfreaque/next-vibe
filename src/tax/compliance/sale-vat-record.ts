/**
 * How VAT was taken out of the price of a sale (payment_invoices.metadata.saleVat).
 * Written when the sale is booked, or later when the company changes its VAT
 * scheme for a past period: the issued document itself then stays as it is.
 */

import { z } from "zod";

import { VatTreatmentDB } from "./enum";
import type { DocumentMetadata } from "./legal-snapshot";
import { SALE_VAT_BASES, type SaleVatBasis } from "./sale-vat";

export const saleVatRecordSchema = z.object({
  version: z.literal(1),
  treatment: z.enum(VatTreatmentDB),
  basis: z.enum(SALE_VAT_BASES),
  /** Fraction, 0.19 = 19 %. */
  rate: z.number(),
  taxCountry: z.string().nullable(),
  /** Document currency; credit notes are negative. */
  netMinor: z.number().int(),
  taxMinor: z.number().int(),
  /** Counts towards the EU threshold of EUR 10,000. */
  eurNetCents: z.number().int(),
  /** Set when the sale was issued under another VAT scheme. */
  restated: z.object({ fromRegime: z.string(), on: z.iso.date() }).optional(),
});

export type SaleVatRecord = z.infer<typeof saleVatRecordSchema>;

export function readSaleVat(metadata: DocumentMetadata): SaleVatRecord | null {
  const parsed = z.object({ saleVat: saleVatRecordSchema }).safeParse(metadata);
  return parsed.success ? parsed.data.saleVat : null;
}

/** Why past sales cannot be recalculated yet. */
export const RESTATEMENT_BLOCKERS = [
  "noRules",
  "exchangeRate",
  "accounts",
  "periodClosed",
] as const;

/** Sales that count towards the EU threshold for consumers abroad. */
export const EU_CONSUMER_BASES = [
  "euConsumerBelowThreshold",
  "euConsumerOss",
] as const satisfies readonly SaleVatBasis[];
