import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";

import { TtsModelId } from "../models";
import {
  isVoiceSampleLanguage,
  VOICE_SAMPLE_PUBLIC_DIR,
  VOICE_SAMPLE_PUBLIC_PATH,
  voiceSampleTextVersion,
} from "./constants";
import { voiceSampleFilename } from "./filenames";
import { findVoiceSample, hasVoiceSample } from "./lookup";
import { VOICE_SAMPLE_MANIFEST } from "./manifest";
import { voiceSampleAudioVersion } from "./manifest-source";

const manifest = {
  [TtsModelId.OPENAI_NOVA]: { en: "en-version", de: "de-version", fr: "fr-version" },
  [TtsModelId.MAI_EN_US_GRANT]: { en: "version" },
  [TtsModelId.MAI_DE_DE_GRANT]: { de: "version" },
  [TtsModelId.MAI_CS_CZ_GRANT]: {},
};

describe("findVoiceSample", () => {
  it("plays the clip in the requested language", () => {
    const sample = findVoiceSample(TtsModelId.OPENAI_NOVA, "de-DE", manifest);
    expect(sample?.language).toBe("de");
    expect(sample?.voiceId).toBe(TtsModelId.OPENAI_NOVA);
    expect(sample?.matchesRequestedLanguage).toBe(true);
    expect(sample?.url).toBe(
      `${VOICE_SAMPLE_PUBLIC_PATH}/openai/nova-de.mp3?v=de-version${voiceSampleTextVersion("de")}`,
    );
  });

  it("uses the same speaker's variant for the requested language", () => {
    const sample = findVoiceSample(TtsModelId.MAI_EN_US_GRANT, "de", manifest);
    expect(sample?.voiceId).toBe(TtsModelId.MAI_DE_DE_GRANT);
    expect(sample?.language).toBe("de");
    expect(sample?.matchesRequestedLanguage).toBe(true);
  });

  it("falls back to the voice's own language, never another speaker", () => {
    const sample = findVoiceSample(TtsModelId.MAI_EN_US_GRANT, "pl", manifest);
    expect(sample?.voiceId).toBe(TtsModelId.MAI_EN_US_GRANT);
    expect(sample?.language).toBe("en");
    expect(sample?.matchesRequestedLanguage).toBe(false);
  });

  it("falls back to English, then any clip", () => {
    expect(findVoiceSample(TtsModelId.OPENAI_NOVA, "hi", manifest)?.language).toBe(
      "en",
    );
    expect(
      findVoiceSample(TtsModelId.OPENAI_NOVA, "hi", {
        [TtsModelId.OPENAI_NOVA]: { fr: "version", it: "version" },
      })?.language,
    ).toBe("fr");
  });

  it("treats unknown requested languages as a fallback", () => {
    const sample = findVoiceSample(TtsModelId.OPENAI_NOVA, "ja", manifest);
    expect(sample?.language).toBe("en");
    expect(sample?.matchesRequestedLanguage).toBe(false);
  });

  it("returns null for models without clips", () => {
    expect(findVoiceSample("gpt-5", "en", manifest)).toBeNull();
    expect(findVoiceSample(TtsModelId.MAI_CS_CZ_GRANT, "cs", manifest)).toBeNull();
    expect(hasVoiceSample(TtsModelId.MAI_CS_CZ_GRANT, manifest)).toBe(false);
    expect(hasVoiceSample(TtsModelId.OPENAI_NOVA, manifest)).toBe(true);
  });
});

describe("voice sample paths", () => {
  it("uses the voice maker, name and clip language", () => {
    expect(voiceSampleFilename(TtsModelId.OPENAI_NOVA, "en")).toBe("openai/nova-en.mp3");
    expect(voiceSampleFilename(TtsModelId.DEEPGRAM_AURA2_AGATHE, "fr")).toBe(
      "deepgram/aura-2-agathe-fr.mp3",
    );
  });

  it("gives every catalogued voice a distinct, path-safe name", () => {
    const filenames = Object.values(TtsModelId).map((id) => voiceSampleFilename(id, "en"));
    for (const filename of filenames) {
      expect(filename).toMatch(/^[a-z0-9-]+\/[a-z0-9-]+-en\.mp3$/);
    }
    expect(new Set(filenames).size).toBe(filenames.length);
  });

  it("versions edits to the sentence and edits to the audio", () => {
    expect(voiceSampleTextVersion("en")).not.toBe(voiceSampleTextVersion("de"));
    expect(voiceSampleAudioVersion(Buffer.from("a"))).not.toBe(
      voiceSampleAudioVersion(Buffer.from("b")),
    );
  });

  it("maps every manifest entry to a distinct file with the recorded version", () => {
    const root = path.resolve(import.meta.dir, "../../../../../..");
    const seen = new Set<string>();
    for (const [voiceId, clips] of Object.entries(VOICE_SAMPLE_MANIFEST)) {
      for (const [language, version] of Object.entries(clips ?? {})) {
        const sample = findVoiceSample(voiceId, language);
        expect(sample?.matchesRequestedLanguage).toBe(true);
        if (!sample || !isVoiceSampleLanguage(language)) {
          continue;
        }
        const filename = sample.url.split("?")[0].slice(VOICE_SAMPLE_PUBLIC_PATH.length + 1);
        expect(seen.has(filename)).toBe(false);
        seen.add(filename);
        const bytes = readFileSync(path.join(root, VOICE_SAMPLE_PUBLIC_DIR, filename));
        expect(version).toBe(voiceSampleAudioVersion(bytes));
        expect(sample.url).toEndWith(`?v=${version}${voiceSampleTextVersion(language)}`);
      }
    }
  });
});
