import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { success } from "next-vibe/core/route/response.schema";

import { listDiaryEntries } from "@/diary/entries";
import { scopedTranslation } from "@/diary/i18n";
import { DIARY_FEED_PATH, DIARY_PATH, diaryEntryPath } from "@/diary/paths";
import { toParagraphs } from "@/diary/text";
import { configScopedTranslation } from "@/env/i18n";
import { buildRss } from "@/seo/documents/rss";
import { defaultLlmsLocale, resolveLlmsLocale } from "@/seo/llms/build-llms";
import { pageUrl } from "@/seo/page-structured-data";

import type definition from "./definition";

/** Readers only need the newest days. */
const FEED_SIZE = 50;

/** One feed per language (`?locale=`), full text included. */
export async function readDocument(
  data: { locale?: string },
  requestLocale: CountryLanguage,
): Promise<ResponseType<typeof definition.GET.types.ResponseOutput>> {
  const locale = resolveLlmsLocale(data.locale ?? requestLocale);
  const entries = listDiaryEntries(locale).slice(0, FEED_SIZE);
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const query = locale === defaultLlmsLocale() ? "" : `?locale=${locale}`;
  return success({
    body: buildRss({
      title: t("page.title"),
      link: pageUrl(locale, DIARY_PATH),
      description: t("page.metaDescription", { appName: configT("appName") }),
      language: getLanguageFromLocale(locale),
      selfUrl: `${configT("websiteUrl").replace(/\/+$/, "")}${DIARY_FEED_PATH}${query}`,
      lastBuildDate: entries[0]?.date ?? null,
      items: entries.map((entry) => {
        const link = pageUrl(locale, diaryEntryPath(entry.date));
        return {
          title: entry.title,
          link,
          guid: { value: link, permalink: true },
          date: entry.date,
          description: toParagraphs(entry.body)
            .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
            .join(""),
        };
      }),
    }),
  });
}

/** Feed readers render descriptions as HTML; an entry is plain text. */
function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
