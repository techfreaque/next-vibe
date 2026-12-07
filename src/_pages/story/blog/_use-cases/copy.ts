import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";

import { subjectModelName, type UseCase } from "./catalog";
import { scopedTranslation } from "./i18n";

/** Shared by the article, metadata, blog index and structured data. */
export function getUseCaseSummary(
  subject: UseCase,
  locale: CountryLanguage,
): Record<"title" | "excerpt" | "category" | "readTime", TranslatedKeyType> {
  const { t } = scopedTranslation.scopedT(locale);
  const params = { model: subjectModelName(subject) };
  return {
    title: t(`posts.${subject}.title`, params),
    excerpt: t(`posts.${subject}.description`, params),
    category: t("common.category"),
    readTime: t("common.readTime"),
  };
}
