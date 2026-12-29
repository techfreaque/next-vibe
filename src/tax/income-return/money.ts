import { toRecordUnits } from "@/tax-records/shared/period";

/** § 47: round the amount to the nearest cent, ties away from zero. */
export function roundRatio(numerator: bigint, denominator: bigint): bigint {
  const magnitude = numerator < BigInt(0) ? -numerator : numerator;
  const rounded = (magnitude + denominator / BigInt(2)) / denominator;
  return numerator < BigInt(0) ? -rounded : rounded;
}

export function centsFromBookUnits(units: bigint): bigint {
  return roundRatio(units, BigInt(100));
}

export function inputCents(amount: string): bigint {
  return toRecordUnits(amount) / BigInt(100);
}

export function decimalCents(cents: bigint): string {
  return signedDecimal(cents, BigInt(100), 2);
}

export function decimalBookUnits(units: bigint): string {
  return signedDecimal(units, BigInt(10_000), 4);
}

function signedDecimal(
  units: bigint,
  scale: bigint,
  fractionDigits: number,
): string {
  const absolute = units < BigInt(0) ? -units : units;
  return `${units < BigInt(0) ? "-" : ""}${absolute / scale}.${String(absolute % scale).padStart(fractionDigits, "0")}`;
}
