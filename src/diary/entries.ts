/**
 * The diary, newest day first. A day is the folder `entries/<date>/` with its
 * text in every language; the list, the pages, the feed and the sitemap
 * all read it from here.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { DIARY_DAYS } from "@/generated/diary/days";

export interface DiaryEntry {
  /** The day the entry is about, YYYY-MM-DD, and its address. */
  date: string;
  title: string;
  /** Plain text. A blank line starts a new paragraph. */
  body: string;
}

export type DiaryNeighbour = Pick<DiaryEntry, "date" | "title">;

/** Days on one page of the list. */
const PAGE_SIZE = 20;

export function listDiaryEntries(locale: CountryLanguage): DiaryEntry[] {
  return DIARY_DAYS.map(({ date, scopedTranslation }) => {
    const { t } = scopedTranslation.scopedT(locale);
    return { date, title: t("title"), body: t("body") };
  });
}

/** One page of the list. A page that does not exist is the nearest one. */
export function diaryPage(
  locale: CountryLanguage,
  page: number,
): { entries: DiaryEntry[]; currentPage: number; pageCount: number } {
  const entries = listDiaryEntries(locale);
  const pageCount = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  return {
    entries: entries.slice(
      (currentPage - 1) * PAGE_SIZE,
      currentPage * PAGE_SIZE,
    ),
    currentPage,
    pageCount,
  };
}

/** The entry of a day with the days before and after it. */
export function findDiaryEntry(
  date: string,
  locale: CountryLanguage,
): {
  entry: DiaryEntry;
  earlier: DiaryNeighbour | null;
  later: DiaryNeighbour | null;
} | null {
  const entries = listDiaryEntries(locale);
  const index = entries.findIndex((entry) => entry.date === date);
  const entry = entries[index];
  if (entry === undefined) {
    return null;
  }
  const neighbour = (other: DiaryEntry | undefined): DiaryNeighbour | null =>
    other ? { date: other.date, title: other.title } : null;
  return {
    entry,
    earlier: neighbour(entries[index + 1]),
    later: neighbour(entries[index - 1]),
  };
}
