import { describe, expect, spyOn, test } from "bun:test";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import * as envAvailability from "next-vibe/agent/availability/env-availability";
import {
  canonicalComparisonPathForSlugs,
  FROZEN_COMPARISON_PAIRS,
} from "next-vibe/agent/models/public-catalog/compare-canonical";
import {
  canonicalComparisonPath,
  PUBLIC_CHAT_MODEL_IDS,
} from "next-vibe/agent/models/public-catalog/model-facts";
import { resolveComparePair } from "next-vibe/agent/models/public-catalog/model-page-loaders";

import { generateMetadata } from "@/_pages/(unbottled)/models/compare/[a]/[b]/page";
import { configScopedTranslation } from "@/env/i18n";
import {
  buildSitemapXml,
  comparePairSitemapLocales,
} from "@/seo/sitemap/build-sitemap";

const ALL_AVAILABILITY: envAvailability.AgentEnvAvailability = {
  openRouter: true,
  claudeCode: true,
  voice: true,
  braveSearch: true,
  kagiSearch: true,
  mojeekSearch: true,
  yepSearch: true,
  anySearch: true,
  uncensoredAI: true,
  freedomGPT: true,
  gabAI: true,
  veniceAI: true,
  nanoGPT: true,
  scrappey: true,
  openAiImages: true,
  openAiStt: true,
  replicate: true,
  falAi: true,
  modelsLab: true,
  edenAiStt: true,
  deepgram: true,
  openAiTts: true,
  edenAiTts: true,
  elevenlabs: true,
  unbottledSystem: false,
  unbottledForce: false,
};

describe("stable canonical comparison ordering", () => {
  test("frozen pairs are unique and override alphabetical order", () => {
    const seen = new Set<string>();
    for (const [first, second] of FROZEN_COMPARISON_PAIRS) {
      expect(first).toMatch(/^[a-z0-9-]+$/);
      expect(second).toMatch(/^[a-z0-9-]+$/);
      expect(first > second).toBe(true);
      const pair = `${first}/${second}`;
      expect(seen.has(pair)).toBe(false);
      seen.add(pair);
      expect(canonicalComparisonPathForSlugs(second, first)).toBe(
        `/models/compare/${pair}`,
      );
    }
    expect(canonicalComparisonPathForSlugs("new-model-z", "new-model-a")).toBe(
      "/models/compare/new-model-a/new-model-z",
    );
  });

  test("reordering PUBLIC_CHAT_MODEL_IDS never flips a canonical pair", () => {
    const original = [...PUBLIC_CHAT_MODEL_IDS];
    const pairs = original.flatMap((left, index) =>
      original.slice(index + 1).map((right) => ({ left, right })),
    );
    expect(pairs.length).toBeGreaterThan(0);
    const before = pairs.map(({ left, right }) =>
      canonicalComparisonPath(left, right),
    );

    Array.prototype.reverse.call(PUBLIC_CHAT_MODEL_IDS);
    try {
      expect(
        pairs.map(({ left, right }) => canonicalComparisonPath(left, right)),
      ).toEqual(before);
      expect(
        pairs.map(({ left, right }) => canonicalComparisonPath(right, left)),
      ).toEqual(before);
    } finally {
      Array.prototype.reverse.call(PUBLIC_CHAT_MODEL_IDS);
    }
  });

  test("compare page canonical and hreflang targets agree with the sitemap", async () => {
    const availability = spyOn(
      envAvailability,
      "getEnvAvailability",
    ).mockResolvedValue(ALL_AVAILABILITY);
    try {
      const a = "uncensored-lm-v1-2";
      const b = "gpt-6-2-sol";
      const { t } = configScopedTranslation.scopedT("en-GLOBAL");
      const base = t("websiteUrl").replace(/\/+$/, "");
      const path = `/models/compare/${a}/${b}`;
      const xml = buildSitemapXml(ALL_AVAILABILITY, [], base);
      const metadata = await generateMetadata({
        params: Promise.resolve({ locale: "en-US", a, b }),
      });
      const { canonical, languages } = metadata.alternates ?? {};
      const expectedCanonical = `${base}/en-GLOBAL${path}`;
      expect(canonical).toBe(expectedCanonical);
      expect(xml).toContain(`<loc>${expectedCanonical}</loc>`);
      expect(Object.keys(languages ?? {})).toContain("en-GB");
      expect(Object.keys(languages ?? {})).toContain("x-default");
      // Every edition has an hreflang tag on the page; the sitemap lists the
      // default and the editions people search for (6f2c8b40b2).
      const listed = comparePairSitemapLocales(path);
      expect(listed).toContain("en-GLOBAL");
      for (const [language, url] of Object.entries(languages ?? {})) {
        if (typeof url !== "string") {
          expect.unreachable(
            `Expected an absolute hreflang URL for ${language}`,
          );
        }
        expect(url).toEndWith(path);
        const inSitemap = listed.some(
          (locale) => url === `${base}/${locale}${path}`,
        );
        expect(xml.includes(`<loc>${url}</loc>`), url).toBe(inSitemap);
      }
      expect(xml).not.toContain(`/models/compare/${b}/${a}</loc>`);
    } finally {
      availability.mockRestore();
    }
  });

  test("the loader rejects unknown, malformed, and same-model pairs", () => {
    const model = "claude-sonnet-5-5";
    for (const other of ["missing-model", "%E0%A4%A", "claude-code-sonnet"]) {
      expect(
        resolveComparePair("en-GLOBAL", model, other, ALL_AVAILABILITY),
      ).toBeNull();
    }
  });

  test("the loader preserves retired comparison URLs and normalizes reversed pairs", () => {
    const current = "uncensored-lm-v1-2";
    const successor = "glm-5-3-flash-uncensored";
    const retired = "supergemma4-26b-uncensored";
    const pair = resolveComparePair(
      "de-DE",
      current,
      successor,
      ALL_AVAILABILITY,
    );
    expect(pair?.left.id).toBe(ChatModelId.UNCENSORED_LM_V1_2);
    expect(pair?.right.id).toBe(ChatModelId.GLM_5_3_FLASH_UNCENSORED);

    for (const [a, b, path] of [
      [successor, current, `/models/compare/${current}/${successor}`],
      [retired, current, `/models/compare/${current}/${successor}`],
      [retired, successor, `/models/${successor}`],
    ] as const) {
      try {
        resolveComparePair("de-DE", a, b, ALL_AVAILABILITY);
        expect.unreachable(`Expected redirect for ${a}/${b}`);
      } catch (error) {
        const descriptor =
          error instanceof Error
            ? Object.getOwnPropertyDescriptor(error, "digest")
            : undefined;
        const digest =
          typeof descriptor?.value === "string" ? descriptor.value : null;
        expect(digest).toBe(`NEXT_REDIRECT;replace;/de-DE${path};308;`);
      }
    }
  });
});
