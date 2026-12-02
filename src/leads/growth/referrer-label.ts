import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { scopedTranslation } from "./i18n";

interface ReferrerAttribution {
  referrerHost?: string | null;
  source?: string | null;
  medium?: string | null;
  campaign?: string | null;
  refCode?: string | null;
  channel?: string | null;
}

/** The recorded source signal for a visit with no external referrer. */
export function referrerSource({
  refCode,
  source,
  medium,
  campaign,
  channel,
}: ReferrerAttribution): string | null {
  const marker = [
    refCode && `ref=${refCode}`,
    source && `utm_source=${source}`,
    medium && `utm_medium=${medium}`,
    campaign && `utm_campaign=${campaign}`,
  ].find(Boolean);
  return (
    marker ||
    (channel !== "direct" && channel !== "(none)" ? (channel ?? null) : null)
  );
}

export function missingReferrerLabel(
  source: string | null,
  locale: CountryLanguage,
): string | null {
  if (!source) {
    return null;
  }
  const { t } = scopedTranslation.scopedT(locale);
  return t("referrer.noneSentFrom", { source });
}

export function referrerLabel(
  attribution: ReferrerAttribution,
  locale: CountryLanguage,
): string | null {
  return (
    attribution.referrerHost ||
    missingReferrerLabel(referrerSource(attribution), locale)
  );
}
