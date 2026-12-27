/**
 * Chat Settings Enums
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/**
 * How thinking blocks and tool calls show in the linear chat view.
 * AUTO = open while the AI works, folded once the answer follows (the
 * behaviour before this setting existed). COMPACT =
 * every run of steps folds into one row above the answer, like ChatGPT and
 * Claude. EXPANDED / COLLAPSED force every section open or folded.
 * HIDDEN is a legacy value (12-04, rejected) that reads as AUTO; it stays in
 * the DB list so stored rows keep parsing.
 */
export const {
  enum: DetailsDisplay,
  options: DetailsDisplayOptions,
  Value: DetailsDisplayValue,
} = createEnumOptions(scopedTranslation, {
  AUTO: "enums.detailsDisplay.auto",
  COMPACT: "enums.detailsDisplay.compact",
  EXPANDED: "enums.detailsDisplay.expanded",
  COLLAPSED: "enums.detailsDisplay.collapsed",
  ANSWERS_ONLY: "enums.detailsDisplay.answersOnly",
  HIDDEN: "enums.detailsDisplay.hidden",
});

export const DEFAULT_DETAILS_DISPLAY = DetailsDisplay.COMPACT;

/** The choices the settings UI offers (legacy HIDDEN is not one of them). */
export const DetailsDisplaySelectableOptions = DetailsDisplayOptions.filter(
  (option) => option.value !== DetailsDisplay.HIDDEN,
);

/** Map legacy values onto a current choice: HIDDEN reads as AUTO. */
export function normalizeDetailsDisplay(
  value: typeof DetailsDisplayValue | null | undefined,
): typeof DetailsDisplayValue {
  return value === DetailsDisplay.HIDDEN
    ? DetailsDisplay.AUTO
    : (value ?? DEFAULT_DETAILS_DISPLAY);
}

export const DetailsDisplayDB = [
  DetailsDisplay.AUTO,
  DetailsDisplay.COMPACT,
  DetailsDisplay.EXPANDED,
  DetailsDisplay.COLLAPSED,
  DetailsDisplay.ANSWERS_ONLY,
  DetailsDisplay.HIDDEN,
] as const;

/** Values a settings update may store: everything but the legacy HIDDEN. */
export const DetailsDisplaySelectableDB = [
  DetailsDisplay.AUTO,
  DetailsDisplay.COMPACT,
  DetailsDisplay.EXPANDED,
  DetailsDisplay.COLLAPSED,
  DetailsDisplay.ANSWERS_ONLY,
] as const;
