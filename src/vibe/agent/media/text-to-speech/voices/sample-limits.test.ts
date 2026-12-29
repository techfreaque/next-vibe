import { expect, it } from "bun:test";
import { Glob } from "bun";
import { z } from "zod";

import {
  VOICE_SAMPLE_MAX_SECONDS,
  VOICE_SAMPLE_MIN_SECONDS,
} from "./constants";

const uploadTexts = z.object({
  translations: z.object({
    upload: z.object({
      description: z.string(),
      fields: z.object({ fileUrl: z.object({ description: z.string() }) }),
    }),
  }),
});

// A model reads the clip limits only in these texts, before it sends a clip.
it("states the real clip length limits in every language", async () => {
  const files = [...new Glob("i18n/*/index.ts").scanSync(import.meta.dir)];
  expect(files.length).toBeGreaterThan(5);
  for (const file of files) {
    const { upload } = uploadTexts.parse(
      await import(`./${file}`),
    ).translations;
    for (const text of [
      upload.description,
      upload.fields.fileUrl.description,
    ]) {
      const numbers = text.match(/\d+/g)?.map(Number) ?? [];
      expect(numbers.slice(0, 2), file).toEqual([
        VOICE_SAMPLE_MIN_SECONDS,
        VOICE_SAMPLE_MAX_SECONDS,
      ]);
    }
  }
});
