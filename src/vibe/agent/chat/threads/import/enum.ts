/**
 * Chat Import Enums
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** Apps a chat history export can come from (auto-detected from the file). */
export const {
  enum: ChatImportSource,
  options: ChatImportSourceOptions,
  Value: ChatImportSourceValue,
} = createEnumOptions(scopedTranslation, {
  CHATGPT: "enums.source.chatgpt",
  CLAUDE: "enums.source.claude",
});

export const ChatImportSourceDB = [
  ChatImportSource.CHATGPT,
  ChatImportSource.CLAUDE,
] as const;
