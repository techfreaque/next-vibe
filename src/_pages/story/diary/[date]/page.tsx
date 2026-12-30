/** One entry of Thea's diary: /[locale]/story/diary/2026-12-30. */

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { ArrowLeft } from "next-vibe/ui/components/icons/ArrowLeft";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import { Link } from "next-vibe/ui/components/link";
import { Nav } from "next-vibe/ui/components/nav";
import { Span } from "next-vibe/ui/components/span";
import { H1, P } from "next-vibe/ui/components/typography";
import { notFound } from "next-vibe/ui/lib/not-found";
import type { JSX } from "react";

import {
  type DiaryEntry,
  type DiaryNeighbour,
  findDiaryEntry,
} from "@/diary/entries";
import { scopedTranslation } from "@/diary/i18n";
import { DIARY_PATH, diaryEntryPath } from "@/diary/paths";
import { toDescription, toParagraphs } from "@/diary/text";
import type { BreadcrumbEntry } from "@/seo/breadcrumbs";
import { buildPostStructuredData } from "@/seo/page-structured-data";
import { formatPublicationDate } from "@/seo/publication-date";

import { DiaryFrame, diaryMetadata } from "../shell";

export const dynamic = "force-static";
export const revalidate = 3600;

interface Props {
  params: Promise<{ locale: CountryLanguage; date: string }>;
}

export interface DiaryEntryPageData {
  locale: CountryLanguage;
  entry: DiaryEntry;
  earlier: DiaryNeighbour | null;
  later: DiaryNeighbour | null;
}

export async function tanstackLoader({
  params,
}: Props): Promise<DiaryEntryPageData> {
  const { locale, date } = await params;
  const found = findDiaryEntry(date, locale);
  if (found === null) {
    notFound();
  }
  return { locale, ...found };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, entry } = await tanstackLoader(props);
  const { t } = scopedTranslation.scopedT(locale);
  return diaryMetadata(locale, {
    path: diaryEntryPath(entry.date),
    title: t("page.metaEntryTitle", { title: entry.title }),
    description: toDescription(entry.body),
    published: entry.date,
  });
}

function NeighbourLink({
  entry,
  label,
  locale,
  side,
}: {
  entry: DiaryNeighbour | null;
  label: string;
  locale: CountryLanguage;
  side: "earlier" | "later";
}): JSX.Element {
  if (entry === null) {
    return <Div />;
  }
  return (
    <Link
      href={`/${locale}${diaryEntryPath(entry.date)}`}
      className={
        side === "later"
          ? "group flex flex-col gap-1 sm:items-end sm:text-right"
          : "group flex flex-col gap-1"
      }
    >
      <Span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
        {side === "earlier" && <ArrowLeft className="h-3.5 w-3.5" />}
        {label}
        {side === "later" && <ArrowRight className="h-3.5 w-3.5" />}
      </Span>
      <Span className="font-medium text-balance underline-offset-4 group-hover:underline">
        {entry.title}
      </Span>
    </Link>
  );
}

export function TanstackPage({
  locale,
  entry,
  earlier,
  later,
}: DiaryEntryPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const path = diaryEntryPath(entry.date);
  const crumbs: BreadcrumbEntry[] = [
    { name: t("page.title"), path: DIARY_PATH },
    { name: entry.title, path },
  ];
  return (
    <DiaryFrame locale={locale} crumbs={crumbs}>
      <JsonLd
        id="diary-entry-structured-data"
        data={buildPostStructuredData(locale, {
          title: entry.title,
          description: toDescription(entry.body),
          section: t("page.title"),
          path,
          published: entry.date,
          language: getLanguageFromLocale(locale),
          crumbs,
        })}
      />
      <Div className="flex flex-col gap-3">
        <Span className="text-sm text-muted-foreground">
          {formatPublicationDate(entry.date, locale)}
        </Span>
        <H1 className="text-3xl font-semibold leading-tight tracking-tight text-balance break-words md:text-4xl">
          {entry.title}
        </H1>
      </Div>
      <Div className="flex flex-col gap-5">
        {toParagraphs(entry.body).map((paragraph, index) => (
          <P
            key={index}
            className="text-[1.0625rem] leading-[1.75] text-pretty text-foreground/90 md:text-lg"
          >
            {paragraph}
          </P>
        ))}
      </Div>
      {(earlier !== null || later !== null) && (
        <Nav
          aria-label={t("page.moreEntries")}
          className="grid gap-6 border-t border-border pt-6 sm:grid-cols-2"
        >
          <NeighbourLink
            entry={earlier}
            label={t("page.earlier")}
            locale={locale}
            side="earlier"
          />
          <NeighbourLink
            entry={later}
            label={t("page.later")}
            locale={locale}
            side="later"
          />
        </Nav>
      )}
    </DiaryFrame>
  );
}

export default async function DiaryEntryPage(
  props: Props,
): Promise<JSX.Element> {
  return <TanstackPage {...await tanstackLoader(props)} />;
}
