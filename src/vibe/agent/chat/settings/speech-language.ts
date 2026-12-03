import "server-only";

import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import { chatSettings } from "./db";

/** Read only the preference needed by the speech call. */
export async function readSpeechLanguagePreference(
  user: JwtPayloadType,
  kind: "tts" | "stt",
): Promise<string | undefined> {
  if (user.isPublic) {
    return undefined;
  }
  const [settings] = await db
    .select({
      language:
        kind === "tts" ? chatSettings.ttsLanguage : chatSettings.sttLanguage,
    })
    .from(chatSettings)
    .where(eq(chatSettings.userId, user.id))
    .limit(1);
  return settings?.language ?? undefined;
}
