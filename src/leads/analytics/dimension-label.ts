import { isValidEnumValue } from "next-vibe/unified-ui/_shared/enum";

import { UNKNOWN_COUNTRY } from "../geo/constants";
import { BotFamily, LeadChannelFilter, LeadDeviceFilter } from "./enum";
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
