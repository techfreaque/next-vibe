/**
 * Categories on the blog index: the address of each one and the order of the
 * posts in it. The category, date and pin of a post are fields of BLOG_POSTS.
 */

import {
  BLOG_CATEGORIES,
  type BlogCategory,
  isPinnedBlogPost,
} from "@/seo/blog-posts";

import type { BlogPostCard } from "./posts-cards";

export const BLOG_PATH = "/story/blog";

/** Locale-less address of a category, or of all posts. */
export function blogCategoryPath(category: BlogCategory | null): string {
  return category === null ? BLOG_PATH : `${BLOG_PATH}?category=${category}`;
}

/** The category an address names. Anything else shows all posts. */
export function parseBlogCategory(
  value: string | string[] | undefined,
): BlogCategory | null {
  return BLOG_CATEGORIES.find((category) => category === value) ?? null;
}

/** Posts of a category: pinned ones first, each group in the given order. */
export function selectBlogPosts(
  cards: readonly BlogPostCard[],
  category: BlogCategory | null,
): BlogPostCard[] {
  const shown = cards.filter(
    (card) => category === null || card.category === category,
  );
  return [
    ...shown.filter((card) => isPinnedBlogPost(card.slug)),
    ...shown.filter((card) => !isPinnedBlogPost(card.slug)),
  ];
}
