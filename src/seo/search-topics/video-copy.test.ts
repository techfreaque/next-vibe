import { globSync, readFileSync } from "node:fs";

import { describe, expect, test } from "bun:test";
import { ModelUtility } from "next-vibe/agent/models/enum";
import { isLegacyModel } from "next-vibe/agent/models/models";
import { isUncensoredContent } from "next-vibe/agent/models/uncensored-consent/constants";
import {
  getVideoGenModelById,
  videoGenModelDefinitions,
  VideoGenModelId,
} from "next-vibe/agent/media/video-generation/models";
import { SEO_LOCALES } from "next-vibe/core/i18n/core/seo-locales";

import { scopedTranslation as createT } from "next-vibe/agent/media/media-studio/i18n";
import { searchTopicCopy } from "@/seo/search-topics/copy";
import { getUseCaseSummary } from "@/_pages/(unbottled)/story/blog/_use-cases/copy";
import { scopedTranslation as videoGenT } from "@/_pages/(unbottled)/story/blog/ai-video-generators-compared/i18n";
import { scopedTranslation as grokT } from "@/_pages/(unbottled)/story/blog/grok-video-alternatives/i18n";
import { scopedTranslation as wanT } from "@/_pages/(unbottled)/story/blog/wan-video-model-guide/i18n";

import {
  modelCopy,
  UNAVAILABLE_MODEL,
} from "next-vibe/agent/models/public-catalog/model-copy";
import { videoCopyParams } from "next-vibe/agent/models/public-catalog/uncensored-video/copy";

const uncensored = Object.values(VideoGenModelId).flatMap((id) => {
  const option = getVideoGenModelById(id);
  return option && !isLegacyModel(option) && isUncensoredContent(option.content)
    ? [videoGenModelDefinitions[id]]
    : [];
});
const explicit = uncensored.filter((model) =>
  model.utilities.includes(ModelUtility.ADULT_EXPLICIT),
);
const softened = uncensored.filter((model) => !explicit.includes(model));

/** Drops `names` from `text`, longest first, so "Wan 3.0" cannot hide in a longer name. */
function namesIn(text: string): string[] {
  let rest = text;
  return Object.values(videoGenModelDefinitions)
    .map((model) => model.name)
    .toSorted((a, b) => b.length - a.length)
    .filter((name) => {
      const found = rest.includes(name);
      rest = rest.replaceAll(name, "");
      return found;
    });
}

describe("uncensored video copy", () => {
  test("the catalog says what every uncensored video model allows", () => {
    expect(explicit.length).toBeGreaterThan(0);
    for (const model of softened) {
      expect(model.utilities).toContain(ModelUtility.ADULT_IMPLIED);
    }
  });

  for (const locale of SEO_LOCALES) {
    test(`answers name exactly the catalog's uncensored video models in ${locale}`, () => {
      const params = videoCopyParams(locale);
      const all = uncensored.map((model) => model.name).toSorted();
      const answers = [
        createT.scopedT(locale).t("answer.video.faq.uncensored.a", params),
        videoGenT.scopedT(locale).t("faq.uncensored.a", params),
        videoGenT.scopedT(locale).t("limits.callout", params),
        wanT.scopedT(locale).t("policy.uncensoredHere", params),
        grokT.scopedT(locale).t("wan.callout", params),
      ];
      for (const answer of answers) {
        expect(namesIn(answer).toSorted()).toEqual(all);
        expect(answer).not.toMatch(/\{\{|\u2014/u);
        expect(answer).not.toContain(UNAVAILABLE_MODEL);
      }
      expect(namesIn(String(params["explicitVideos"])).toSorted()).toEqual(
        explicit.map((model) => model.name).toSorted(),
      );
      expect(namesIn(String(params["softenedVideos"])).toSorted()).toEqual(
        softened.map((model) => model.name).toSorted(),
      );
      const topic = searchTopicCopy("/models/wan-3-0", locale);
      expect(topic.answer).toContain(String(params["wan30Uncensored"]));
      for (const subject of ["wan30", "videoGen"] as const) {
        const { title, excerpt } = getUseCaseSummary(subject, locale);
        expect(title.length).toBeLessThanOrEqual(60);
        expect(excerpt.length).toBeLessThanOrEqual(160);
        expect(excerpt).not.toMatch(/\{\{/u);
      }
    });
  }

  test("a model this instance does not serve is not named", () => {
    const params = videoCopyParams("en-US", [
      VideoGenModelId.WAN_3_0_UNCENSORED,
    ]);
    const { t } = modelCopy(videoGenT.scopedT("en-US"));
    expect(namesIn(t("faq.uncensored.a", params))).toEqual([
      videoGenModelDefinitions[VideoGenModelId.WAN_3_0_UNCENSORED].name,
    ]);
    const none = modelCopy(videoGenT.scopedT("en-US")).t(
      "limits.callout",
      videoCopyParams("en-US", []),
    );
    expect(namesIn(none)).toEqual([]);
    expect(none.length).toBeGreaterThan(0);
  });

  test("no page types an uncensored video model's name into running copy", () => {
    // Page titles, headings, keywords and link labels rank for the typed name.
    const allowed = /^(title|heading|keywords|link|seedanceGuide)$/u;
    const typed = globSync("src/_pages/**/i18n/*/index.ts").flatMap((path) =>
      [
        ...readFileSync(path, "utf8").matchAll(
          /(\w+):\s*"((?:[^"\\]|\\.)*)"/gu,
        ),
      ].flatMap(([, key = "", text = ""]) =>
        !allowed.test(key) &&
        uncensored.some((model) => text.includes(model.name))
          ? [`${path}: ${key}`]
          : [],
      ),
    );
    expect(typed).toEqual([]);
  });
});
