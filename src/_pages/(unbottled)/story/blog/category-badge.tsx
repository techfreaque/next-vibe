import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Link } from "next-vibe/ui/components/link";
import type { JSX } from "react";

import type { BlogCategory } from "@/seo/blog-posts";

import { blogCategoryPath } from "./categories";
import { scopedTranslation } from "./i18n";

/** Names the category of a post and opens the posts in it. */
export function BlogCategoryBadge({
  category,
  locale,
}: {
  category: BlogCategory;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Link
      href={`/${locale}${blogCategoryPath(category)}`}
      className="relative z-10 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary transition-colors hover:border-primary/60"
    >
      {t(`categories.${category}.title`)}
    </Link>
  );
}
