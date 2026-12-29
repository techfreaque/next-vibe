/** Names of the groups in the signups report. Client-safe. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { subscriptionPlanLabel } from "../format";
import type { UsersStatsT } from "./i18n";

export function localeLabel(key: string, locale: CountryLanguage): string {
  const [lang, country] = key.split("-");
  try {
    const names = new Intl.DisplayNames([locale.split("-")[0] ?? "en"], {
      type: "language",
    });
    const name = lang ? names.of(lang) : undefined;
    return name && country ? `${name} (${country.toUpperCase()})` : key;
  } catch {
    return key;
  }
}

export function planGroupLabel(
  key: string | null,
  t: UsersStatsT,
  locale: CountryLanguage,
): string {
  switch (key) {
    case null:
      return "-";
    case "__packs":
      return t("widget.planPacks");
    case "__lapsed":
      return t("widget.planLapsed");
    default:
      return subscriptionPlanLabel(key, locale);
  }
}
