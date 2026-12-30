/** What the diary list and an entry share: metadata and frame. */

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { canonicalSeoLocale } from "next-vibe/core/i18n/core/seo-locales";
import { Div } from "next-vibe/ui/components/div";
import { ExternalLink, Link } from "next-vibe/ui/components/link";
import { P } from "next-vibe/ui/components/typography";
import type { JSX, ReactNode } from "react";

import { scopedTranslation } from "@/diary/i18n";
import { DIARY_FEED_PATH } from "@/diary/paths";
import { configScopedTranslation } from "@/env/i18n";
import type { BreadcrumbEntry } from "@/seo/breadcrumbs";

import { READING_COLUMN } from "../_shared/article";
import { BreadcrumbTrail, buildBreadcrumbTrail } from "../_shared/breadcrumbs";

const LINK_CLASS =
  "inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline";

/** The feed in the language of the page. */
function feedPath(locale: CountryLanguage): string {
  return `${DIARY_FEED_PATH}?locale=${canonicalSeoLocale(locale)}`;
}

export function diaryMetadata(
  locale: CountryLanguage,
  page: {
    path: string;
    title: Parameters<typeof metadataGenerator>[1]["title"];
    description: string;
    /** Day of an entry, YYYY-MM-DD. */
    published?: string;
  },
): Metadata {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  const metadata = metadataGenerator(locale, {
    path: page.path.slice(1),
    title: page.title,
    description: page.description,
    category: t("page.metaCategory"),
    imageAlt: t("page.imageAlt", { appName }),
    keywords: [t("page.metaKeywords", { appName })],
    additionalMetadata:
      page.published === undefined
        ? undefined
        : { openGraph: { type: "article", publishedTime: page.published } },
  });
  return {
    ...metadata,
    alternates: {
      ...metadata.alternates,
      types: {
        "application/rss+xml": [
          {
            url: `${configT("websiteUrl").replace(/\/+$/, "")}${feedPath(locale)}`,
            title: t("page.title"),
          },
        ],
      },
    },
  };
}

export function DiaryFrame({
  locale,
  crumbs,
  children,
}: {
  locale: CountryLanguage;
  crumbs: readonly BreadcrumbEntry[];
  children: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="min-h-screen bg-background">
      <Div className={READING_COLUMN}>
        <Div className="flex flex-col gap-8 py-8 md:py-14">
          <BreadcrumbTrail items={buildBreadcrumbTrail(locale, crumbs)} />
          {children}
          <Div className="flex flex-col gap-1 border-t border-border pt-6 text-sm">
            <P className="m-0 text-sm leading-relaxed text-muted-foreground">
              {t("page.checked")}
            </P>
            <Div className="flex flex-wrap gap-x-6">
              <Link
                href={`/${locale}/story/blog/ai-agent-runs-a-startup`}
                className={LINK_CLASS}
              >
                {t("page.howIWork")}
              </Link>
              <ExternalLink href={feedPath(locale)} className={LINK_CLASS}>
                {t("page.rss")}
              </ExternalLink>
            </Div>
          </Div>
        </Div>
      </Div>
    </Div>
  );
}
