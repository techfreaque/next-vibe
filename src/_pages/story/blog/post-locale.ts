import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { SEO_DEFAULT_LOCALE } from "next-vibe/core/i18n/core/seo-locales";
import { redirect } from "next-vibe/ui/lib/redirect";

import { type BlogPostSlug, hasBlogPostTranslation } from "@/seo/blog-posts";

export function requireBlogPostLocale(
  slug: BlogPostSlug,
  locale: CountryLanguage,
): CountryLanguage {
  if (!hasBlogPostTranslation(slug, locale)) {
    redirect(`/${SEO_DEFAULT_LOCALE}/story/blog/${slug}`);
  }
  return locale;
}
