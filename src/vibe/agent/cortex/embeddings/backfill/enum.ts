import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** What a call does: look, count what a run would cost, run, or end a run. */
export const {
  enum: CortexBackfillAction,
  options: CortexBackfillActionOptions,
  Value: CortexBackfillActionValue,
} = createEnumOptions(scopedTranslation, {
  STATUS: "enums.action.status",
  COUNT: "enums.action.count",
  FILL: "enums.action.fill",
  STOP: "enums.action.stop",
} as const);

export const CortexBackfillActionDB = [
  CortexBackfillAction.STATUS,
  CortexBackfillAction.COUNT,
  CortexBackfillAction.FILL,
  CortexBackfillAction.STOP,
] as const;
