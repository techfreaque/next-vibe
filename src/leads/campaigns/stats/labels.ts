/** Names of journeys and stages in the campaign reports. Client-safe. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  EmailCampaignStage,
  EmailJourneyVariant,
} from "next-vibe/identity/lead/enum";
import { scopedTranslation as leadsI18n } from "next-vibe/identity/lead/i18n";
import { isValidEnumValue } from "next-vibe/unified-ui/_shared/enum";
export function leadLabel(key: string | null, locale: CountryLanguage): string {
  if (!key) {
    return "-";
  }
  const { t } = leadsI18n.scopedT(locale);
  if (isValidEnumValue(EmailJourneyVariant, key)) {
    return t(key);
  }
  if (isValidEnumValue(EmailCampaignStage, key)) {
    return t(key);
  }
  return key;
}
