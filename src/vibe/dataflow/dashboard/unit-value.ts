import type { SenseUnit } from "../views/contracts/schema";

/** The number in the scale the formatter expects. */
export function unitValue(
  value: number | string | null | undefined,
  unit: SenseUnit | undefined,
): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  const amount = Number(value);
  if (unit?.kind === "money" && unit.scale === "minor") {
    return amount / 10 ** unit.precision;
  }
  return unit?.kind === "duration" && unit.scale === "s"
    ? amount * 1000
    : amount;
}
