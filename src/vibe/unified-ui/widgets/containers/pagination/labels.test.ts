import { describe, expect, it } from "bun:test";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { scopedTranslation } from "../../../hooks/i18n";

const ALL_LOCALES: CountryLanguage[] = [
  "en-US",
  "de-DE",
  "pl-PL",
  "es-ES",
  "fr-FR",
  "it-IT",
  "sk-SK",
  "hi-IN",
];

describe("pagination i18n labels across all 8 locales", () => {
  it("interpolates the row range and page count without leftover placeholders", () => {
    for (const locale of ALL_LOCALES) {
      const { t } = scopedTranslation.scopedT(locale);
      const showing = t("widgets.pagination.showing", {
        start: 1,
        end: 25,
        total: 120,
      });
      const pageLabel = t("widgets.pagination.page", {
        current: 2,
        total: 5,
      });

      expect(showing).toContain("1");
      expect(showing).toContain("25");
      expect(showing).toContain("120");
      expect(showing).not.toContain("{{");
      expect(showing).not.toContain("\u2014");

      expect(pageLabel).toContain("2");
      expect(pageLabel).toContain("5");
      expect(pageLabel).not.toContain("{{");
      expect(pageLabel).not.toContain("\u2014");
    }

    const en = scopedTranslation.scopedT("en-US").t;
    expect(String(en("widgets.pagination.showing", { start: 1, end: 50, total: 120 }))).toBe(
      "Showing 1 to 50 of 120",
    );
    expect(String(en("widgets.pagination.page", { current: 1, total: 3 }))).toBe("Page 1 of 3");
  });
});
