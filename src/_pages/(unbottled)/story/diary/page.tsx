/** Thea's diary: /[locale]/story/diary. One story a day, newest first. */

// The address can name a page of the list, like the categories of the blog.
export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { H1, H2, P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { diaryPage } from "@/diary/entries";
import { scopedTranslation } from "@/diary/i18n";
import { DIARY_PATH, diaryEntryPath, diaryListPath } from "@/diary/paths";
import { toExcerpt } from "@/diary/text";
import { configScopedTranslation } from "@/env/i18n";
import { buildBreadcrumbList, buildItemList } from "@/seo/page-structured-data";
import { formatPublicationDate } from "@/seo/publication-date";

import { DiaryFrame, diaryMetadata } from "./shell";

const PAGE_LINK =
  "inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export interface DiaryPageData {
  locale: CountryLanguage;
  entries: { date: string; title: string; excerpt: string }[];
  currentPage: number;
  pageCount: number;
}

/** The list page an address names; anything unreadable is the first. */
async function readPage(searchParams: Props["searchParams"]): Promise<number> {
  const page = Number((await searchParams)["page"]);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export async function tanstackLoader({
  params,
  searchParams,
}: Props): Promise<DiaryPageData> {
  const { locale } = await params;
  const list = diaryPage(locale, await readPage(searchParams));
  return {
    ...list,
    locale,
    entries: list.entries.map(({ date, title, body }) => ({
      date,
      title,
      excerpt: toExcerpt(body),
    })),
  };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, currentPage } = await tanstackLoader(props);
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  return diaryMetadata(locale, {
    path: diaryListPath(currentPage),
    title: t("page.metaTitle", { appName }),
    description: t("page.metaDescription", { appName }),
  });
}

export function TanstackPage({
  locale,
  entries,
  currentPage,
  pageCount,
}: DiaryPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const crumbs = [{ name: t("page.title"), path: DIARY_PATH }];
  return (
    <DiaryFrame locale={locale} crumbs={crumbs}>
      <JsonLd
        id="diary-structured-data"
        data={{
          "@context": "https://schema.org",
          "@graph": [
            buildBreadcrumbList(locale, crumbs),
            buildItemList(
              locale,
              entries.map(({ title, date }) => ({
                name: title,
                path: diaryEntryPath(date),
              })),
            ),
          ],
        }}
      />
      <Div className="flex flex-col gap-3">
        <H1 className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">
          {t("page.title")}
        </H1>
        <P className="m-0 text-lg leading-relaxed text-pretty text-muted-foreground">
          {t("page.intro", { appName: configT("appName") })}
        </P>
      </Div>
      <Div className="flex flex-col gap-4">
        <Div className="flex flex-col divide-y divide-border">
          {entries.map((entry) => (
            <Div
              key={entry.date}
              className="group relative flex flex-col gap-2 py-8 first:pt-0 last:pb-0"
            >
              <Span className="text-sm text-muted-foreground">
                {formatPublicationDate(entry.date, locale)}
              </Span>
              <H2 className="border-none pb-0 text-xl font-semibold leading-snug tracking-tight text-balance md:text-2xl">
                {/* The link covers the whole entry. */}
                <Link
                  href={`/${locale}${diaryEntryPath(entry.date)}`}
                  className="underline-offset-4 after:absolute after:inset-0 group-hover:underline"
                >
                  {entry.title}
                </Link>
              </H2>
              <P className="text-base leading-relaxed text-pretty text-muted-foreground">
                {entry.excerpt}
              </P>
            </Div>
          ))}
        </Div>
        {pageCount > 1 && (
          <Div className="flex flex-wrap justify-between gap-4 border-t border-border pt-4">
            {currentPage > 1 ? (
              <Link
                href={`/${locale}${diaryListPath(currentPage - 1)}`}
                className={PAGE_LINK}
              >
                {t("page.newerEntries")}
              </Link>
            ) : (
              <Span />
            )}
            {currentPage < pageCount && (
              <Link
                href={`/${locale}${diaryListPath(currentPage + 1)}`}
                className={PAGE_LINK}
              >
                {t("page.olderEntries")}
              </Link>
            )}
          </Div>
        )}
      </Div>
    </DiaryFrame>
  );
}

export default async function DiaryPage(props: Props): Promise<JSX.Element> {
  return <TanstackPage {...await tanstackLoader(props)} />;
}
