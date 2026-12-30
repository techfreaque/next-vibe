/**
 * RSS 2.0 feed of the public model changelog. Pure: same entries and text as
 * /[locale]/models/changelog (model-changelog.ts), so the page and the feed
 * can never disagree. Unit-tested in build-feed.test.ts.
 */

import type { AgentEnvAvailability } from "next-vibe/agent/availability/env-availability";
import type { ModelChangelogEvent } from "next-vibe/agent/models/model-changelog/types";
import { scopedTranslation } from "next-vibe/agent/models/public-catalog/changelog/i18n";
import {
  buildChangelogPageView,
  type ChangelogEntryView,
  MODEL_CHANGELOG_FEED_PATH,
  MODEL_CHANGELOG_PATH,
} from "next-vibe/agent/models/public-catalog/model-changelog";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";

import { configScopedTranslation } from "@/env/i18n";
import { buildRss } from "@/seo/documents/rss";

/** Items per feed; readers only need the recent tail. */
export const MODEL_CHANGELOG_FEED_LIMIT = 100;

function itemDescription(entry: ChangelogEntryView): string {
  const parts = [`${entry.typeLabel}.`];
  if (entry.summary.length > 0) {
    parts.push(entry.summary);
  }
  if (entry.link !== null) {
    parts.push(`${entry.link.prefix} ${entry.link.name}.`);
  }
  return parts.join(" ");
}

export function buildModelChangelogFeed(
  locale: CountryLanguage,
  availability: AgentEnvAvailability,
  baseUrl: string,
  events?: readonly ModelChangelogEvent[],
): string {
  const base = baseUrl.replace(/\/+$/, "");
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  const view = buildChangelogPageView(locale, availability, events);
  const pageUrl = `${base}/${locale}${MODEL_CHANGELOG_PATH}`;
  const selfUrl = `${base}${MODEL_CHANGELOG_FEED_PATH}?locale=${locale}`;
  const entries = view.months
    .flatMap((month) => month.entries)
    .slice(0, MODEL_CHANGELOG_FEED_LIMIT);

  return buildRss({
    title: t("feed.title", { appName }),
    link: pageUrl,
    description: t("feed.description", { appName }),
    language: getLanguageFromLocale(locale),
    selfUrl,
    lastBuildDate: view.latestDate,
    items: entries.map((entry) => ({
      title: `${entry.title}: ${entry.name}`,
      link: `${pageUrl}#${entry.id}`,
      guid: { value: `model-changelog:${entry.id}`, permalink: false },
      date: entry.date,
      category: entry.badge,
      description: itemDescription(entry),
    })),
  });
}
