/**
 * Ratio history enums. Stored values are the translation keys.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const { enum: RatioPeriodKind, options: RatioPeriodKindOptions } =
  createEnumOptions(scopedTranslation, {
    YEAR: "enums.periodKind.year",
    QUARTER: "enums.periodKind.quarter",
    MONTH: "enums.periodKind.month",
  });
export const RatioPeriodKindDB = [
  RatioPeriodKind.YEAR,
  RatioPeriodKind.QUARTER,
  RatioPeriodKind.MONTH,
] as const;
export type RatioPeriodKindValue = (typeof RatioPeriodKindDB)[number];

/** Whether a higher value of the ratio is better, worse or neither. */
export const { enum: RatioDirection, options: RatioDirectionOptions } =
  createEnumOptions(scopedTranslation, {
    IMPROVING: "enums.direction.improving",
    WORSENING: "enums.direction.worsening",
    STABLE: "enums.direction.stable",
    UNKNOWN: "enums.direction.unknown",
  });
export const RatioDirectionDB = [
  RatioDirection.IMPROVING,
  RatioDirection.WORSENING,
  RatioDirection.STABLE,
  RatioDirection.UNKNOWN,
] as const;
export type RatioDirectionValue = (typeof RatioDirectionDB)[number];
