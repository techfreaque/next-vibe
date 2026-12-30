import { isValidEnumValue } from "next-vibe/unified-ui/_shared/enum";

import { UNKNOWN_COUNTRY } from "../geo/constants";
import {
  BotFamily,
  LeadChannelFilter,
  LeadDeviceFilter,
  LeadDimension,
  NONE_FILTER_VALUE,
} from "./enum";
import type { LeadSegmentFilters } from "./filters";
import type { LeadAnalyticsT } from "./i18n";

/** Human label of a breakdown key. */
export function dimensionValueLabel(
  key: string | null,
  t: LeadAnalyticsT,
): string {
  if (key === null || key === "") {
    return t("leadAnalytics.none");
  }
  if (isValidEnumValue(BotFamily, key)) {
    return t(key);
  }
  if (isValidEnumValue(LeadChannelFilter, key)) {
    return t(key);
  }
  if (isValidEnumValue(LeadDeviceFilter, key)) {
    return t(key);
  }
  if (key === UNKNOWN_COUNTRY) {
    return t("leadAnalytics.unknownCountry");
  }
  return key;
}

type LeadDimensionValue = (typeof LeadDimension)[keyof typeof LeadDimension];

/** Filter patch that selects the leads of one breakdown row. */
export function dimensionFilter(
  dimension: LeadDimensionValue,
  key: string | null,
): LeadSegmentFilters {
  const text = key ?? NONE_FILTER_VALUE;
  switch (dimension) {
    case LeadDimension.CHANNEL_TYPE:
      return isValidEnumValue(LeadChannelFilter, text)
        ? { channelType: text }
        : {};
    case LeadDimension.DEVICE:
      return isValidEnumValue(LeadDeviceFilter, text) ? { device: text } : {};
    case LeadDimension.BOT_FAMILY:
      return isValidEnumValue(BotFamily, text) ? { botFamily: text } : {};
    case LeadDimension.CHANNEL:
      return { channel: text };
    case LeadDimension.SOURCE:
      return { source: text };
    case LeadDimension.MEDIUM:
      return { medium: text };
    case LeadDimension.CAMPAIGN:
      return { campaign: text };
    case LeadDimension.REFERRER_HOST:
      return { referrerHost: text };
    case LeadDimension.LANDING_PATH:
      return { landingPath: text };
    case LeadDimension.REF_CODE:
      return { refCode: text };
    case LeadDimension.COUNTRY:
      return { country: text };
    case LeadDimension.LOCALE_COUNTRY:
      return { localeCountry: text };
    case LeadDimension.BROWSER:
      return { browser: text };
    case LeadDimension.OS:
      return { os: text };
    case LeadDimension.BROWSER_LANGUAGE:
      return { browserLanguage: text };
    default:
      return {};
  }
}
