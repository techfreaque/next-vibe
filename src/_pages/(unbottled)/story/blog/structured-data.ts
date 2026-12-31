/** schema.org data and trail of a blog post. The rest is in seo/page-structured-data. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JsonLdNode } from "next-vibe/ui/components/json-ld";

import { BLOG_POSTS, type BlogPostSlug } from "@/seo/blog-posts";
import type { BreadcrumbEntry } from "@/seo/breadcrumbs";
import { buildPostStructuredData } from "@/seo/page-structured-data";

import { scopedTranslation as blogScopedTranslation } from "./i18n";
import { getBlogPostCard } from "./posts-cards";

/** BlogPosting + BreadcrumbList for one post (null for an unknown slug). */
export function buildBlogPostStructuredData({
  locale,
  slug,
}: {
  locale: CountryLanguage;
  slug: BlogPostSlug;
}): JsonLdNode | null {
  const card = getBlogPostCard(slug, locale);
  if (card === undefined) {
    return null;
  }
  const published = BLOG_POSTS[slug].date;
  return buildPostStructuredData(locale, {
    title: card.title,
    description: card.excerpt,
    section: card.categoryTitle,
    path: card.path,
    published,
    language: getLanguageFromLocale(locale),
    crumbs: blogPostBreadcrumbs(locale, { name: card.title, path: card.path }),
  });
}

/** The shared section and leaf shown in a blog post's trails. */
export function blogPostBreadcrumbs(
  locale: CountryLanguage,
  post: BreadcrumbEntry,
): BreadcrumbEntry[] {
  const { t } = blogScopedTranslation.scopedT(locale);
  return [{ name: t("page.title"), path: "/story/blog" }, post];
}
