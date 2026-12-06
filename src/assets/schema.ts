import { z } from "zod";

export const assetIdSchema = z.uuid();
export const inventoryNumberSchema = z.string().trim().min(1).max(64);
export const assetNameSchema = z.string().trim().min(1).max(200);
export const assignmentSchema = z.string().trim().min(1).max(160);
export const assetRevisionSchema = z.number().int().min(1).max(2_147_483_646);
export const assetAmountSchema = z
  .string()
  .trim()
  .regex(/^\d{1,10}(?:\.\d{1,4})?$/);
export const acquisitionCostSchema = assetAmountSchema.refine((amount) =>
  /[1-9]/.test(amount),
);
const currencyCodes =
  typeof Intl.supportedValuesOf === "function"
    ? new Set(Intl.supportedValuesOf("currency"))
    : undefined;
export const assetCurrencySchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{3}$/)
  .refine((currency) => currencyCodes?.has(currency) ?? true);
export const assetDateSchema = z.iso
  .date()
  .refine((date) => date >= "1900-01-01" && date < "9900-01-01");
export const usefulLifeSchema = z.number().int().min(1).max(1200);
export const retirementReasonSchema = z.string().trim().min(1).max(500);
