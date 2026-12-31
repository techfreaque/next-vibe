import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  metadataGenerator,
  NOINDEX_FOLLOW_ROBOTS,
} from "next-vibe/core/i18n/core/metadata";

import { scopedTranslation } from "../cloud/i18n";
import { site } from "../site";

const PATHS = {
  login: "user/login",
  signup: "user/signup",
  settings: "user/settings",
} as const;

/** Title of a page behind or around the sign-in. Never in a search index. */
export function accountMetadata(
  locale: CountryLanguage,
  page: keyof typeof PATHS,
): Metadata {
  const { t } = scopedTranslation.scopedT(locale);
  const title = `${t(`account.${page}`)}: ${site.name}`;
  return metadataGenerator(locale, {
    path: PATHS[page],
    title,
    description: title,
    category: t("tags.cloud"),
    imageAlt: site.name,
    keywords: [site.name],
    additionalMetadata: { robots: NOINDEX_FOLLOW_ROBOTS },
  });
}
