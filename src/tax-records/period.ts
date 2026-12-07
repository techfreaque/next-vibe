import { z } from "zod";

export const recordYearSchema = z.coerce
  .number<number | string>()
  .int()
  .min(1900)
  .max(9998);

export function cashPeriod(
  year: number,
  month?: number,
): { from: string; until: string } {
  const from = month ?? 1;
  const next = month === undefined || month === 12 ? 1 : month + 1;
  const nextYear = next === 1 ? year + 1 : year;
  return {
    from: `${year}-${String(from).padStart(2, "0")}-01`,
    until: `${nextYear}-${String(next).padStart(2, "0")}-01`,
  };
}

export const recordAmountSchema = z
  .string()
  .trim()
  .regex(/^\d{1,16}(?:\.\d{1,4})?$/u)
  .refine((amount) => /[1-9]/u.test(amount));

export const recordCurrencySchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{3}$/u);

const decimalScale = BigInt(10_000);

export function toRecordUnits(amount: string): bigint {
  const [whole = "0", fraction = ""] = amount.split(".");
  return BigInt(whole) * decimalScale + BigInt(fraction.padEnd(4, "0"));
}

export function formatRecordUnits(units: bigint): string {
  return `${units / decimalScale}.${String(units % decimalScale).padStart(4, "0")}`;
}
