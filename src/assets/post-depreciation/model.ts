import { z } from "zod";

export const bookMonthSchema = z
  .string()
  .regex(/^(?:19\d{2}|[2-8]\d{3}|9[0-8]\d{2})-(?:0[1-9]|1[0-2])$/u);
export const tokenSchema = z.string().regex(/^[a-f0-9]{64}$/u);

export const blockerCodes = [
  "currency",
  "precision",
  "unsupported",
  "zero",
  "future",
  "period",
  "year",
  "approval",
  "accounts",
] as const;
export type DepreciationBlocker = (typeof blockerCodes)[number];
