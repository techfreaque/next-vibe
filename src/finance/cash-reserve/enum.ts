/**
 * Cash reserve enums. Values are the translation keys.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** ok: the reserve holds all through the horizon; tight: it breaks on a day
 * in the horizon; short: today's cash is already under it. */
export const { enum: ReserveState, options: ReserveStateOptions } =
  createEnumOptions(scopedTranslation, {
    OK: "enums.state.ok",
    TIGHT: "enums.state.tight",
    SHORT: "enums.state.short",
  });
export const ReserveStateDB = [
  ReserveState.OK,
  ReserveState.TIGHT,
  ReserveState.SHORT,
] as const;
export type ReserveStateValue = (typeof ReserveStateDB)[number];
