import { describe, expect, it } from "bun:test";
import { existsSync } from "node:fs";
import path from "node:path";

import { TtsModelId } from "../models";
import {
  isVoiceSampleLanguage,
  VOICE_SAMPLE_PUBLIC_DIR,
  VOICE_SAMPLE_PUBLIC_PATH,
  voiceSampleFileId,
  voiceSampleFilename,
} from "./constants";
import { findVoiceSample, hasVoiceSample } from "./lookup";
import { VOICE_SAMPLE_MANIFEST } from "./manifest";

const manifest = {
  [TtsModelId.OPENAI_NOVA]: "en de fr",
  [TtsModelId.MAI_EN_US_GRANT]: "en",
  [TtsModelId.MAI_DE_DE_GRANT]: "de",
  [TtsModelId.MAI_CS_CZ_GRANT]: "",
};

describe("findVoiceSample", () => {
  it("plays the clip in the requested language", () => {
    const sample = findVoiceSample(TtsModelId.OPENAI_NOVA, "de-DE", manifest);
    expect(sample?.language).toBe("de");
    expect(sample?.voiceId).toBe(TtsModelId.OPENAI_NOVA);
    expect(sample?.matchesRequestedLanguage).toBe(true);
    expect(sample?.url).toBe(
      `${VOICE_SAMPLE_PUBLIC_PATH}/${voiceSampleFilename(TtsModelId.OPENAI_NOVA, "de")}`,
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
        [TtsModelId.OPENAI_NOVA]: "fr it",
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

describe("voiceSampleFileId", () => {
  it("is stable, path-safe and distinct per voice and language", () => {
    const id = voiceSampleFileId(TtsModelId.OPENAI_NOVA, "en");
    expect(id).toBe(voiceSampleFileId(TtsModelId.OPENAI_NOVA, "en"));
    expect(id).toMatch(/^vs-[0-9a-f]{16}$/);
    expect(id).not.toBe(voiceSampleFileId(TtsModelId.OPENAI_NOVA, "de"));
    expect(id).not.toBe(voiceSampleFileId(TtsModelId.MAI_EN_US_GRANT, "en"));
  });
});

describe("committed clips", () => {
  it("has a static file in public/voice-samples for every manifest entry", () => {
    const root = path.resolve(import.meta.dir, "../../../../..");
    const missing = Object.entries(VOICE_SAMPLE_MANIFEST).flatMap(
      ([voiceId, languages]) =>
        (languages ?? "")
          .split(" ")
          .filter((language) => isVoiceSampleLanguage(language))
          .map((language) => voiceSampleFilename(voiceId, language))
          .filter(
            (file) =>
              !existsSync(path.join(root, VOICE_SAMPLE_PUBLIC_DIR, file)),
          ),
    );
    expect(missing).toEqual([]);
  });
});
