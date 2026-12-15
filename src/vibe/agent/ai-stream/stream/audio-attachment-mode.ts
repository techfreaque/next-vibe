import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

export const {
  enum: AudioAttachmentMode,
  options: AudioAttachmentModeOptions,
} = createEnumOptions(scopedTranslation, {
  WORDS: "words",
  EVERYTHING: "everything",
});

export const audioAttachmentModeSchema = z.enum(AudioAttachmentMode);

export type AudioAttachmentMode = z.infer<typeof audioAttachmentModeSchema>;
