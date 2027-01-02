/**
 * The quantity of one measured row: what the formula gives, less the openings.
 * Used by the server and by the sheet while it is typed.
 */

import type { LineUnit } from "@/finance/line-shape";

import { type FormulaError, readFormula, splitOpenings } from "./formula";

/** Measured quantities have three decimals. */
export function roundQuantity(value: number): number {
  return Math.round((value + Number.EPSILON) * 1000) / 1000;
}

export interface Opening {
  text: string;
  size: number;
  /** Left in by the sheet's over-measuring rule. */
  overMeasured: boolean;
}

export interface MeasuredQuantity {
  gross: number;
  deducted: number;
  quantity: number;
  openings: Opening[];
}

export type MeasuredResult =
  | ({ ok: true } & MeasuredQuantity)
  | { ok: false; field: "formula" | "openings"; error: FormulaError }
  | { ok: false; field: "formula" | "openings"; error: null };

export function measureQuantity(input: {
  formula: string;
  openings?: string | null;
  unit: LineUnit | null;
  /** Largest single opening left in; areas only. */
  overMeasureLimit: number;
}): MeasuredResult {
  const gross = readFormula(input.formula);
  if (!gross.ok) {
    return { ok: false, field: "formula", error: gross.error };
  }
  const openings: Opening[] = [];
  let deducted = 0;
  const written = input.openings?.trim() ?? "";
  if (written) {
    // Read whole first, so a typing error is named where it stands.
    const whole = readFormula(written);
    if (!whole.ok) {
      return { ok: false, field: "openings", error: whole.error };
    }
    for (const text of splitOpenings(written)) {
      const part = readFormula(text);
      if (!part.ok) {
        return { ok: false, field: "openings", error: part.error };
      }
      const size = roundQuantity(part.value);
      if (size < 0) {
        return { ok: false, field: "openings", error: null };
      }
      const overMeasured =
        input.unit === "MTK" && size <= input.overMeasureLimit;
      openings.push({ text, size, overMeasured });
      if (!overMeasured) {
        deducted += size;
      }
    }
  }
  const quantity = roundQuantity(gross.value - deducted);
  if (quantity <= 0) {
    return {
      ok: false,
      field: deducted > 0 ? "openings" : "formula",
      error: null,
    };
  }
  return {
    ok: true,
    gross: roundQuantity(gross.value),
    deducted: roundQuantity(deducted),
    quantity,
    openings,
  };
}
