import { describe, expect, it } from "bun:test";

import { DEFAULT_SKILLS } from "../config";
import { scopedTranslation } from "../i18n";
import definitions from "./definition";

// Every shipped skill text must pass the GET response schema in every
// locale, or the skill page fails with invalid_response_error (prod
// 2026-12-18: pt/de contract-reviewer descriptions over 500 characters).
const LOCALES = ["en-US", "de-DE", "pl-PL", "fr-FR", "it-IT", "es-ES", "sk-SK", "hi-IN", "pt-BR", "id-ID"] as const;

describe("system skill texts fit the skill GET response", () => {
  const { tagline, description } = definitions.GET.responseSchema.shape;
  for (const locale of LOCALES) {
    it(locale, () => {
      const { t } = scopedTranslation.scopedT(locale);
      const failures = DEFAULT_SKILLS.flatMap((skill) =>
        [
          ["tagline", tagline.safeParse(t(skill.tagline))],
          ["description", description.safeParse(t(skill.description))],
        ]
          .filter(([, result]) => typeof result !== "string" && !result.success)
          .map(([field]) => `${skill.id}.${String(field)}`),
      );
      expect(failures).toEqual([]);
    });
  }
});
