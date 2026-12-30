/**
 * The diary as files: every day has its text in every language, and the list,
 * the entry, the feed and the sitemap show the same days.
 */

import { describe, expect, it } from "bun:test";
import { readdirSync } from "node:fs";
import { join } from "node:path";

import { SEO_LOCALES } from "next-vibe/core/i18n/core/seo-locales";

import { readDocument } from "@/diary.xml/repository";
import { collectSitemapEntries } from "@/seo/sitemap/build-sitemap";

import { diaryPage, findDiaryEntry, listDiaryEntries } from "./entries";
import { DIARY_PATH, diaryEntryPath } from "./paths";
import { toDescription, toExcerpt, toParagraphs } from "./text";

const MAX_WORDS = 450;
const MAX_TITLE = 90;
const days = readdirSync(join(import.meta.dir, "entries"))
  .toSorted()
  .toReversed();

describe("diary days", () => {
  it("lists every folder, newest first", () => {
    expect(listDiaryEntries("en-GLOBAL").map(({ date }) => date)).toEqual(days);
  });

  it.each([...SEO_LOCALES])("has complete, clean texts in %s", (locale) => {
    const isEnglish = locale.startsWith("en-");
    const english = listDiaryEntries("en-GLOBAL");
    for (const [index, entry] of listDiaryEntries(locale).entries()) {
      const { date, title, body } = entry;
      const where = `${date} ${locale}`;
      expect(title.length, where).toBeLessThanOrEqual(MAX_TITLE);
      // House rule: no dash as punctuation, and no hyphen standing in for one.
      expect([title, body].join("\n"), where).not.toMatch(
        /[\u2013\u2014]|\s-{1,2}\s/u,
      );
      expect(toParagraphs(body).length, where).toBeGreaterThan(3);
      expect(toExcerpt(body), where).toMatch(/[.!?।]\s?["“”»]?$/u);
      expect(body === english[index]?.body, where).toBe(isEnglish);
      if (isEnglish) {
        expect(body.split(/\s+/u).length, where).toBeLessThanOrEqual(MAX_WORDS);
      }
    }
  });

  it("links the days before and after, and knows no other day", () => {
    for (const [index, date] of days.entries()) {
      const found = findDiaryEntry(date, "de-DE");
      expect(found?.entry.date).toBe(date);
      expect(found?.earlier?.date).toBe(days[index + 1]);
      expect(found?.later?.date).toBe(days[index - 1]);
    }
    expect(findDiaryEntry("2020-01-01", "en-GLOBAL")).toBeNull();
    expect(findDiaryEntry("today", "en-GLOBAL")).toBeNull();
  });

  it("shows the nearest page for one that does not exist", () => {
    const last = diaryPage("en-GLOBAL", 10_000);
    expect(last.currentPage).toBe(last.pageCount);
    expect(last.entries.length).toBeGreaterThan(0);
  });
});

describe("diary documents", () => {
  it("feeds the texts of the requested language", async () => {
    const feed = await readDocument({ locale: "de-DE" }, "en-GLOBAL");
    expect(feed.success).toBe(true);
    if (feed.success) {
      const { body } = feed.data;
      expect(body.match(/<item>/g)).toHaveLength(Math.min(days.length, 50));
      expect(body).toContain("<language>de</language>");
      expect(body).toContain(`/de-DE${diaryEntryPath(days[0] ?? "")}`);
      expect(body).toContain("diary.xml?locale=de-DE");
    }
  });

  it("puts the overview and every day into the sitemap, in all languages", () => {
    const entries = collectSitemapEntries({}).filter(({ path }) =>
      path.startsWith(DIARY_PATH),
    );
    expect(entries).toEqual([
      { path: DIARY_PATH, lastmod: days[0] ?? null },
      ...days.map((date) => ({ path: diaryEntryPath(date), lastmod: date })),
    ]);
  });

  it("cuts a description at a word", () => {
    const cut = toDescription("word ".repeat(60).trim());
    expect(cut.length).toBeLessThanOrEqual(155);
    expect(cut.endsWith("word…")).toBe(true);
  });
});
