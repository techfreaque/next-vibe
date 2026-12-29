import "server-only";

import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import { LanguagesArr } from "next-vibe/core/i18n/core/config";

import { scopedTranslation } from "./index";

/** Prime the chat translation dictionaries in this process before serving. */
export async function warmAiStreamTranslations(): Promise<void> {
  for (const language of LanguagesArr) {
    // The scoped translator resolves the lazy dictionary on the first lookup.
    scopedTranslation.scopedT(`${language}-GLOBAL`).t("tags.streaming");
    await yieldToEventLoop();
  }
}
