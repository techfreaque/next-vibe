import { z } from "zod";

import { normalizeIdentifier } from "../compliance/identifiers";
import {
  defaultVatPeriod,
  parseVatPeriod,
  type VatPeriod,
} from "../vat-return/period";
import { EC_CATEGORIES } from "./profile";

export const ecPeriodSchema = z
  .string()
  .regex(/^[1-9]\d{3}-(?:0[1-9]|1[0-2]|Q[1-4])$/);
export const issuerVatIdSchema = z
  .string()
  .trim()
  .max(32)
  .transform((value) => normalizeIdentifier(value) ?? "");
export { defaultVatPeriod };

export function parseEcPeriod(value: string): VatPeriod | null {
  const match = ecPeriodSchema.safeParse(value);
  return match.success ? parseVatPeriod(match.data) : null;
}

export const ecIssueSchema = z.enum([
  "snapshot",
  "original",
  "issuer",
  "recipient",
  "regime",
  "void",
  "notice",
  "amount",
  "currency",
  "advance",
  "taxPoint",
]);

export const ecAvailabilitySchema = z.enum([
  "review",
  "unresolved",
  "empty",
  "roundingReview",
  "profile",
  "jurisdiction",
  "period",
  "frequency",
  "open",
  "schema",
]);

export const ecDocumentSchema = z.object({
  invoiceId: z.uuid(),
  invoiceNumber: z.string(),
  originalInvoiceId: z.uuid().nullable(),
  date: z.iso.date().nullable(),
});

export const ecGroupSchema = z.object({
  issuerVatId: z.string(),
  recipientVatId: z.string(),
  category: z.enum(EC_CATEGORIES),
  currency: z.string(),
  amount: z.number(),
  documents: z.array(ecDocumentSchema),
});

export const ecUnresolvedSchema = ecDocumentSchema.extend({
  issue: ecIssueSchema,
  issuerVatId: z.string().nullable(),
  recipientVatId: z.string().nullable(),
});

export type EcDocument = z.infer<typeof ecDocumentSchema>;
export type EcGroup = z.infer<typeof ecGroupSchema>;
export type EcUnresolved = z.infer<typeof ecUnresolvedSchema>;
export type EcIssue = z.infer<typeof ecIssueSchema>;

export function calendarDay(at: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(at);
}

export function quarterStart(day: string, offset = 0): Date {
  const year = Number(day.slice(0, 4));
  const month = Number(day.slice(5, 7)) - 1;
  return new Date(Date.UTC(year, month - (month % 3) + offset * 3, 1));
}

export function dayString(date: Date): string {
  return date.toISOString().slice(0, 10);
}
