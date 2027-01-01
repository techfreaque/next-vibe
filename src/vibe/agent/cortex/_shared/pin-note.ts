/**
 * What a pinned file is right now, as data and as a sentence. The server writes
 * the sentence for the model, a card writes it again in its viewer's language.
 */
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import { z } from "zod";

import type { scopedTranslation } from "../i18n";

export const PINNED_RULES_FILE_CHARS = 8000;
export const PINNED_RULES_TOTAL_CHARS = 24_000;

export const pinDetailSchema = z.object({
  state: z.enum([
    "loaded",
    "cutByFile",
    "cutByTotal",
    "notLoaded",
    "archived",
    "unread",
    "wrongFolder",
  ]),
  /** Characters of the file; the lines that are not loaded. */
  chars: z.number().optional(),
  from: z.number().optional(),
  to: z.number().optional(),
  /** Other pinned files that no longer fit. */
  pushedOut: z.array(z.string()).optional(),
});
export type PinDetail = z.output<typeof pinDetailSchema>;

type CortexT = ReturnType<typeof scopedTranslation.scopedT>["t"];

export function pinNote(t: CortexT, detail: PinDetail): TranslatedKeyType {
  const note = t(`pin.${detail.state}`, {
    chars: detail.chars ?? 0,
    fileLimit: PINNED_RULES_FILE_CHARS,
    totalLimit: PINNED_RULES_TOTAL_CHARS,
    from: detail.from ?? 0,
    to: detail.to ?? 0,
  });
  return detail.pushedOut?.length
    ? t("pin.others", {
        note,
        totalLimit: PINNED_RULES_TOTAL_CHARS,
        paths: detail.pushedOut.join(", "),
      })
    : note;
}
