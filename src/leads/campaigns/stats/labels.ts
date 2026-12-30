/** Names of journeys and stages in the campaign reports. Client-safe. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  EmailCampaignStage,
  EmailJourneyVariant,
  LeadStatus,
} from "next-vibe/identity/lead/enum";
import { scopedTranslation as leadsI18n } from "next-vibe/identity/lead/i18n";
import { isValidEnumValue } from "next-vibe/unified-ui/_shared/enum";

import type { CampaignQueueGetRequestOutput } from "../queue/definition";
import type { CampaignStatsT } from "./i18n";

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

export function formatWhen(
  value: string | null,
  locale: CountryLanguage,
): string {
  if (!value) {
    return "-";
  }
  return new Date(value).toLocaleString(
    locale.endsWith("-GLOBAL") ? locale.split("-")[0] : locale,
    {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    },
  );
}

/** Readable send error: skips and status changes get a translated label. */
export function errorLabel(
  key: string | null,
  t: CampaignStatsT,
  locale: CountryLanguage,
): string {
  if (!key) {
    return "-";
  }
  if (key.startsWith("duplicate:")) {
    return t("widget.errors.duplicate");
  }
  if (key.startsWith("status_change:")) {
    const status = key.slice("status_change:".length);
    const { t: leadT } = leadsI18n.scopedT(locale);
    return t("widget.errors.statusChange", {
      status: isValidEnumValue(LeadStatus, status) ? leadT(status) : status,
    });
  }
  return key;
}

/** Rates are meaningless without sends: show a dash instead of 0%. */
export function perfValues(
  metrics: Readonly<Record<string, number>>,
): Record<string, number | null> {
  return {
    ...metrics,
    openRate: (metrics.sent ?? 0) > 0 ? (metrics.openRate ?? 0) : null,
    clickRate: (metrics.sent ?? 0) > 0 ? (metrics.clickRate ?? 0) : null,
  };
}

export function variantFilterOf(
  key: string | null,
): CampaignQueueGetRequestOutput["journeyVariant"] {
  switch (key) {
    case "enums.emailJourneyVariant.uncensoredConvert":
      return "enums.emailJourneyVariantFilter.uncensoredConvert";
    case "enums.emailJourneyVariant.sideHustle":
      return "enums.emailJourneyVariantFilter.sideHustle";
    case "enums.emailJourneyVariant.quietRecommendation":
      return "enums.emailJourneyVariantFilter.quietRecommendation";
    case "enums.emailJourneyVariant.signupNurture":
      return "enums.emailJourneyVariantFilter.signupNurture";
    case "enums.emailJourneyVariant.retention":
      return "enums.emailJourneyVariantFilter.retention";
    case "enums.emailJourneyVariant.winback":
      return "enums.emailJourneyVariantFilter.winback";
    case "enums.emailJourneyVariant.newsletterMay2026":
      return "enums.emailJourneyVariantFilter.newsletterMay2026";
    case "enums.emailJourneyVariant.newsletterNov2026":
      return "enums.emailJourneyVariantFilter.newsletterNov2026";
    default:
      return undefined;
  }
}

export function stageFilterOf(
  key: string | null,
): CampaignQueueGetRequestOutput["stage"] {
  switch (key) {
    case "enums.emailCampaignStage.notStarted":
    case "enums.emailCampaignStage.initial":
    case "enums.emailCampaignStage.followup1":
    case "enums.emailCampaignStage.followup2":
    case "enums.emailCampaignStage.followup3":
    case "enums.emailCampaignStage.nurture":
    case "enums.emailCampaignStage.reactivation":
      return key;
    default:
      return undefined;
  }
}
