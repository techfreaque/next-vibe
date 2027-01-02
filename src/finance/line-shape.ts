/**
 * Unit, position number and section of a line: one shape for quote, order and
 * invoice lines. A line without them reads and exports as a plain line.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { pluralForm } from "next-vibe/core/i18n/core/language-utils";
import { formatQuantity } from "next-vibe/unified-ui/_shared/format-money";
import { z } from "zod";

import { scopedTranslation } from "@/products/i18n";

/** UN/ECE Recommendation 20 codes, as the e-invoice carries them. */
export const LINE_UNITS = [
  "H87",
  "HUR",
  "DAY",
  "MTR",
  "MTK",
  "MTQ",
  "KGM",
  "TNE",
  "LTR",
  "KMT",
  "SET",
  "LS",
  "C62",
] as const;
export type LineUnit = (typeof LINE_UNITS)[number];

export interface LineShape {
  unit?: LineUnit | null;
  positionNumber?: string | null;
  section?: string | null;
}

/** What an endpoint takes for a line. */
export const lineShapeInput = {
  unit: z.enum(LINE_UNITS).nullable().optional(),
  positionNumber: z.string().trim().max(20).nullable().optional(),
  section: z.string().trim().max(120).nullable().optional(),
};

/** What an endpoint answers for a line. */
export const lineShapeOutput = {
  unit: z.enum(LINE_UNITS).nullable(),
  positionNumber: z.string().nullable(),
  section: z.string().nullable(),
};

/** The three as stored: nothing entered is null. */
export function lineShape(line: LineShape): Required<LineShape> {
  return {
    unit: line.unit ?? null,
    positionNumber: line.positionNumber?.trim() || null,
    section: line.section?.trim() || null,
  };
}

/** "m²", "h", "lump sum"; empty without a unit. */
export function unitName(
  unit: LineUnit | null | undefined,
  locale: CountryLanguage,
): string {
  return unit
    ? scopedTranslation.scopedT(locale).t(`documentLine.units.${unit}`)
    : "";
}

/** The heading a line starts: its section, where the one above had another. */
export function sectionStarts(lines: readonly LineShape[]): (string | null)[] {
  return lines.map((line, index) =>
    line.section && line.section !== lines[index - 1]?.section
      ? line.section
      : null,
  );
}

/** "01.020  Cable tray"; the description alone without a position number. */
export function lineTitle(line: LineShape & { description: string }): string {
  return line.positionNumber
    ? `${line.positionNumber}  ${line.description}`
    : line.description;
}

/** The units written as a word, which has a plural. */
type CountedUnit = "DAY" | "HUR" | "SET" | "C62";

function isCounted(unit: LineUnit): unit is CountedUnit {
  return unit === "DAY" || unit === "HUR" || unit === "SET" || unit === "C62";
}

/** "12 m", "3 days"; the quantity alone without a unit. */
export function lineQuantity(
  quantity: number,
  unit: LineUnit | null | undefined,
  locale: CountryLanguage,
  written = formatQuantity(quantity, locale),
): string {
  if (!unit) {
    return written;
  }
  const name = isCounted(unit)
    ? scopedTranslation
        .scopedT(locale)
        .t(`documentLine.counted.${unit}.${pluralForm(quantity, locale)}`)
    : unitName(unit, locale);
  return `${written} ${name}`;
}
