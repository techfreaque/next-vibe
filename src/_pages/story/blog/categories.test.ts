import { describe, expect, test } from "bun:test";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import {
  BLOG_CATEGORIES,
  BLOG_POSTS,
  isPinnedBlogPost,
} from "@/seo/blog-posts";

import {
  blogCategoryPath,
  parseBlogCategory,
  selectBlogPosts,
} from "./categories";
import { type BlogPostCard, listBlogPostCards } from "./posts-cards";

const locales: CountryLanguage[] = ["en-US", "de-DE", "hi-IN", "id-ID"];

function expectNewestFirst(cards: readonly BlogPostCard[]): void {
  const dates = cards.map((card) => BLOG_POSTS[card.slug].date);
  expect(dates).toEqual(dates.toSorted().toReversed());
}

describe.each(locales)("blog index in %s", (locale) => {
  const all = listBlogPostCards(locale);

  test.each([null, ...BLOG_CATEGORIES])(
    "category %s: pinned posts, then the rest, each newest first",
    (category) => {
      const shown = selectBlogPosts(all, category);
      const pinned = shown.filter((card) => isPinnedBlogPost(card.slug));
      expect(shown.length).toBeGreaterThan(0);
      expect(shown.slice(0, pinned.length)).toEqual(pinned);
      expectNewestFirst(pinned);
      expectNewestFirst(shown.slice(pinned.length));
      expect(new Set(shown.map((card) => card.slug)).size).toBe(shown.length);
      expect(shown).toHaveLength(
        all.filter((card) => category === null || card.category === category)
          .length,
      );
    },
  );

  test("the categories together hold every post once", () => {
    const slugs = BLOG_CATEGORIES.flatMap((category) =>
      selectBlogPosts(all, category).map((card) => card.slug),
    );
    expect(slugs.toSorted()).toEqual(all.map((card) => card.slug).toSorted());
  });
});

test("three to five posts are pinned", () => {
  const pinned = listBlogPostCards("en-US").filter((card) =>
    isPinnedBlogPost(card.slug),
  );
  expect(pinned.length).toBeGreaterThanOrEqual(3);
  expect(pinned.length).toBeLessThanOrEqual(5);
});

test("the address of a category leads back to it, any other shows all posts", () => {
  for (const category of BLOG_CATEGORIES) {
    const url = new URL(blogCategoryPath(category), "https://example.com");
    expect(url.pathname).toBe("/story/blog");
    expect(parseBlogCategory(url.searchParams.get("category") ?? "")).toBe(
      category,
    );
  }
  expect(blogCategoryPath(null)).toBe("/story/blog");
  for (const value of [undefined, "", "unknown", ["media", "models"]]) {
    expect(parseBlogCategory(value)).toBeNull();
  }
});
