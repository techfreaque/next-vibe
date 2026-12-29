import { createHash } from "node:crypto";

import { VOICE_SAMPLE_LANGUAGES, type VoiceSampleManifest } from "./constants";

export function voiceSampleAudioVersion(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex").slice(0, 12);
}

export function manifestSource(manifest: VoiceSampleManifest): string {
  const entries = Object.entries(manifest)
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(([voiceId, clips]) => {
      const languages = VOICE_SAMPLE_LANGUAGES.flatMap((language) => {
        const version = clips?.[language];
        return version ? [`    ${language}: "${version}",`] : [];
      });
      if (languages.length === 1) {
        return `  ${JSON.stringify(voiceId)}: { ${languages[0].trim().slice(0, -1)} },`;
      }
      return `  ${JSON.stringify(voiceId)}: {\n${languages.join("\n")}\n  },`;
    });
  return `/**
 * Voice preview clips under public/voice-samples, with a content version per language.
 * Written by bun src/vibe/agent/media/text-to-speech/voice-samples/generate.ts --write-manifest.
 */
import type { VoiceSampleManifest } from "./constants";

export const VOICE_SAMPLE_MANIFEST: VoiceSampleManifest = {
${entries.join("\n")}
};
`;
}
