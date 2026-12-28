import { scopedTranslation as skillPageScopedTranslation } from "next-vibe/agent/skills/[id]/landing/i18n";
import {
  firstParagraph,
  SEO_TITLE_KEYS,
  type SeoTitleSkillId,
} from "next-vibe/agent/skills/[id]/landing/seo-titles";
import { scopedTranslation as skillsScopedTranslation } from "next-vibe/agent/skills/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import type { BlogPostSlug } from "@/seo/blog-posts";

import { type BlogPostCard, getBlogPostCard } from "./posts-cards";

/** Cards for the given posts, in the given order (unknown slugs skipped). */
export function guideCards(
  locale: CountryLanguage,
  slugs: readonly BlogPostSlug[],
): BlogPostCard[] {
  return slugs.flatMap((slug) => {
    const card = getBlogPostCard(slug, locale);
    return card === undefined ? [] : [card];
  });
}

export interface SkillLinkCard {
  id: SeoTitleSkillId;
  path: string;
  title: string;
  excerpt: string;
}

/** Localized descriptive anchor + first-paragraph excerpt for priority skills. */
export function skillCards(
  locale: CountryLanguage,
  skillIds: readonly SeoTitleSkillId[],
): SkillLinkCard[] {
  const { t: pageT } = skillPageScopedTranslation.scopedT(locale);
  const { t: skillsT } = skillsScopedTranslation.scopedT(locale);
  return skillIds.map((id) => {
    const key = SEO_TITLE_KEYS[id];
    return {
      id,
      path: `/skill/${id}`,
      title: pageT(`seoTitles.${key}`),
      excerpt: firstParagraph(skillsT(`skills.${key}.description`)),
    };
  });
}
