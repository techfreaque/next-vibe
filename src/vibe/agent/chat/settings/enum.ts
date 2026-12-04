/**
 * Chat Settings Enums
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/**
 * How thinking blocks and tool calls show in the linear chat view.
 * AUTO = open while the AI works, folded once the answer follows (the
 * behaviour before this setting existed). HIDDEN = questions and answers
 * only, generated images inline.
 */
export const {
  enum: DetailsDisplay,
  options: DetailsDisplayOptions,
  Value: DetailsDisplayValue,
} = createEnumOptions(scopedTranslation, {
  AUTO: "enums.detailsDisplay.auto",
  EXPANDED: "enums.detailsDisplay.expanded",
  COLLAPSED: "enums.detailsDisplay.collapsed",
  HIDDEN: "enums.detailsDisplay.hidden",
});

export const DetailsDisplayDB = [
  DetailsDisplay.AUTO,
  DetailsDisplay.EXPANDED,
  DetailsDisplay.COLLAPSED,
  DetailsDisplay.HIDDEN,
] as const;
