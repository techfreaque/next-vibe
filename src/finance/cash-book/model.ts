import { z } from "zod";

export const deskCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9][A-Z0-9-]{0,23}$/u);
export const currencySchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{3}$/u);
export const referenceSchema = z.string().trim().min(1).max(160);
export const identitySchema = referenceSchema.transform((value) =>
  value.normalize("NFKC").replace(/\s+/gu, " ").toUpperCase(),
);
export const amountSchema = z
  .string()
  .trim()
  .regex(/^\d{1,10}(?:[.,]\d{1,4})?$/u)
  .transform((value) => cashDecimal(cashUnits(value.replace(",", "."))));

export function cashUnits(value: string): bigint {
  const negative = value.startsWith("-");
  const [whole, fraction = ""] = (negative ? value.slice(1) : value).split(".");
  const units =
    BigInt(whole) * BigInt(10_000) + BigInt(fraction.padEnd(4, "0"));
  return negative ? -units : units;
}

export function cashDecimal(units: bigint): string {
  const magnitude = units < BigInt(0) ? -units : units;
  return `${units < BigInt(0) ? "-" : ""}${magnitude / BigInt(10_000)}.${(magnitude % BigInt(10_000)).toString().padStart(4, "0")}`;
}

export function isCashAmount(amount: string, currency: string): boolean {
  if (
    !Intl.supportedValuesOf("currency").includes(currency) ||
    ["XAG", "XAU", "XDR"].includes(currency)
  ) {
    return false;
  }
  const digits =
    new Intl.NumberFormat("en", {
      style: "currency",
      currency,
    }).resolvedOptions().maximumFractionDigits ?? 2;
  return (
    cashUnits(amount) % BigInt(10 ** (4 - Math.min(4, digits))) === BigInt(0)
  );
}
