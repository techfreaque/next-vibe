import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const { enum: ThreadMediaType, options: ThreadMediaTypeOptions } =
  createEnumOptions(scopedTranslation, {
    IMAGE: "image",
    VIDEO: "video",
    AUDIO: "audio",
    SOUND: "sound",
  });
