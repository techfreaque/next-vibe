import { ttsModelDefinitions, TtsModelId } from "../models";
import { VOICE_SAMPLE_EXTENSION, type VoiceSampleLanguage } from "./constants";

function slug(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/\p{Mark}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

interface VoiceName {
  id: TtsModelId;
  qualifiers: string[];
}

// Use the voice maker from the catalogue, independent of the synthesis route.
const groups = new Map<string, VoiceName[]>();
for (const id of Object.values(TtsModelId)) {
  const { by, name } = ttsModelDefinitions[id];
  const [speaker, details = ""] = name.replace(/\)$/, "").split(" (");
  const [engine, region] = details.split(", ");
  // Deepgram identifies its voices by the Aura generation and speaker.
  const deepgram = by === "deepgram";
  const base = `${slug(by)}/${slug(deepgram ? `${engine}-${speaker}` : speaker)}`;
  const qualifier = slug(deepgram ? (region ?? "") : details);
  const group = groups.get(base) ?? [];
  group.push({ id, qualifiers: qualifier ? qualifier.split("-") : [] });
  groups.set(base, group);
}

const voicePaths = new Map<string, string>();
for (const [base, group] of groups) {
  const first = group[0];
  let sharedLength = 0;
  if (group.length > 1) {
    // Drop qualifiers common to every variant, such as "Voxtral Mini".
    while (
      sharedLength < first.qualifiers.length &&
      group.every(
        (voice) =>
          voice.qualifiers[sharedLength] === first.qualifiers[sharedLength],
      )
    ) {
      sharedLength++;
    }
  }
  for (const voice of group) {
    const suffix = group.length > 1 ? voice.qualifiers.slice(sharedLength) : [];
    voicePaths.set(voice.id, [base, ...suffix].join("-"));
  }
}

export function voiceSampleFilename(
  voiceId: string,
  language: VoiceSampleLanguage,
): string | undefined {
  const voice = voicePaths.get(voiceId);
  return voice ? `${voice}-${language}.${VOICE_SAMPLE_EXTENSION}` : undefined;
}
