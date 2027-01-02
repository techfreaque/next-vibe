import { expect, test } from "bun:test";
import { PRIORITY_SKILL_IDS } from "next-vibe/agent/skills/[id]/landing/seo-titles";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import { SEO_DEFAULT_LOCALE } from "next-vibe/core/i18n/core/seo-locales";

import { BLOG_POSTS, GUIDES_PENDING_PT_ID } from "@/seo/blog-posts";
import { buildLlmsTxt } from "@/_pages/(unbottled)/_llms/build-llms";
import { pageUrl } from "@/seo/page-structured-data";

import { guideCards, skillCards } from "./guide-cards";
import { getBlogPostCard, listBlogPostCards } from "./posts-cards";
import { buildBlogPostStructuredData } from "./structured-data";
import {
  BUSINESS_HUB_SKILLS,
  CURATED_SKILLS,
  HUB_GUIDES,
  HUB_SKILLS,
  relatedGuides,
} from "./topics";

const locales: CountryLanguage[] = [
  "en-GLOBAL",
  "de-DE",
  "pl-PL",
  "fr-FR",
  "it-IT",
  "es-ES",
  "sk-SK",
  "hi-IN",
  "pt-BR",
  "id-ID",
];

test.each(locales)("localized post lookups match the index in %s", (locale) => {
  const index = listBlogPostCards(locale);
  expect(new Set(index.map((card) => card.path)).size).toBe(index.length);
  for (const card of index) {
    expect(getBlogPostCard(card.slug, locale)).toEqual(card);
    expect(card.path).toBe(`/story/blog/${card.slug}`);
    const siblings = relatedGuides(card.slug).related;
    expect(siblings).not.toContain(card.slug);
    expect(new Set(siblings).size).toBe(siblings.length);
    expect(guideCards(locale, siblings)).toHaveLength(siblings.length);
  }
  for (const slugs of Object.values(HUB_GUIDES)) {
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(guideCards(locale, slugs).map((card) => card.slug)).toEqual([
      ...slugs,
    ]);
  }
});

test.each(["pt-BR", "pt-PT", "id-ID"] as const)(
  "queued guides stay out of public cards and LLM documents in %s",
  async (locale) => {
    const index = listBlogPostCards(locale);
    const pending = GUIDES_PENDING_PT_ID.map(([slug]) => slug);
    expect(
      index.find((card) => card.slug === "chub-ai-alternatives"),
    ).toBeDefined();
    expect(guideCards(locale, pending)).toEqual([]);
    const llmsTxt = await buildLlmsTxt(locale, "short");
    for (const slug of pending) {
      expect(index.some((card) => card.slug === slug)).toBe(false);
      expect(getBlogPostCard(slug, locale)).toBeUndefined();
      expect(llmsTxt).not.toContain(`/story/blog/${slug}`);
    }
  },
  60_000,
);

test.each(locales)(
  "blog cards supply localized structured data and both LLM documents in %s",
  async (locale) => {
    const cards = listBlogPostCards(locale);
    const language = getLanguageFromLocale(locale);
    const lines = cards.map((card) => {
      const url = pageUrl(locale, card.path);
      expect(
        buildBlogPostStructuredData({ locale, slug: card.slug }),
      ).toMatchObject({
        "@graph": [
          {
            "@type": "BlogPosting",
            headline: card.title,
            description: card.excerpt,
            articleSection: card.categoryTitle,
            inLanguage: language,
            mainEntityOfPage: url,
            datePublished: BLOG_POSTS[card.slug].date,
          },
          { "@type": "BreadcrumbList" },
        ],
      });
      const address =
        locale === SEO_DEFAULT_LOCALE
          ? publicLink(url, { origin: new URL(url).origin })
          : url;
      return `- [${card.title}](${address}): ${card.excerpt}`;
    });
    for (const variant of ["short", "full"] as const) {
      const documentLines = new Set(
        (await buildLlmsTxt(locale, variant)).split("\n"),
      );
      for (const line of lines) {
        expect(documentLines.has(line), line).toBe(true);
      }
    }
  },
  60_000,
);

test("every priority skill receives at least 3 contextual inbound blog/hub links in all locales", () => {
  const inboundCount = new Map<string, number>();
  for (const id of PRIORITY_SKILL_IDS) {
    inboundCount.set(id, 0);
  }
  const addLinks = (ids: readonly string[]): void => {
    for (const id of new Set(ids)) {
      inboundCount.set(id, (inboundCount.get(id) ?? 0) + 1);
    }
  };
  for (const hubIds of Object.values(HUB_SKILLS)) {
    addLinks(hubIds);
  }
  addLinks(BUSINESS_HUB_SKILLS);
  for (const postIds of Object.values(CURATED_SKILLS)) {
    if (postIds) {
      addLinks(postIds);
    }
  }
  for (const id of PRIORITY_SKILL_IDS) {
    expect(inboundCount.get(id) ?? 0, id).toBeGreaterThanOrEqual(3);
  }
  for (const locale of locales) {
    const cards = skillCards(locale, PRIORITY_SKILL_IDS);
    expect(cards).toHaveLength(PRIORITY_SKILL_IDS.length);
    for (const card of cards) {
      expect(card.title.length, `${locale}/${card.id} title`).toBeGreaterThan(
        10,
      );
      expect(
        card.excerpt.length,
        `${locale}/${card.id} excerpt`,
      ).toBeGreaterThan(60);
      expect(card.title).not.toContain("—");
      expect(card.excerpt).not.toContain("—");
      expect(card.title).not.toContain("{{");
      expect(card.excerpt).not.toContain("{{");
    }
  }
});
