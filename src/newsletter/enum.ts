/**
 * Newsletter enums
 * Defines the enums used in the newsletter module
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/**
 * Newsletter Preferences Enum
 * Defines the possible newsletter preferences
 */
export const {
  enum: NewsletterPreference,
  options: NewsletterPreferenceOptions,
  Value: NewsletterPreferenceValue,
} = createEnumOptions(scopedTranslation, {
  MARKETING: "enum.preferences.marketing",
  PRODUCT_NEWS: "enum.preferences.productNews",
  COMPANY_UPDATES: "enum.preferences.companyUpdates",
  INDUSTRY_INSIGHTS: "enum.preferences.industryInsights",
  EVENTS: "enum.preferences.events",
});

export const NewsletterPreferenceDB = [
  NewsletterPreference.MARKETING,
  NewsletterPreference.PRODUCT_NEWS,
  NewsletterPreference.COMPANY_UPDATES,
  NewsletterPreference.INDUSTRY_INSIGHTS,
  NewsletterPreference.EVENTS,
] as const;

/**
 * Newsletter Subscription Status Enum
 * Defines the possible subscription statuses
 */
export const {
  enum: NewsletterSubscriptionStatus,
  options: NewsletterSubscriptionStatusOptions,
  Value: NewsletterSubscriptionStatusValue,
} = createEnumOptions(scopedTranslation, {
  SUBSCRIBED: "enum.status.subscribed",
  UNSUBSCRIBED: "enum.status.unsubscribed",
  PENDING: "enum.status.pending",
  BOUNCED: "enum.status.bounced",
  COMPLAINED: "enum.status.complained",
});

export const NewsletterSubscriptionStatusDB = [
  NewsletterSubscriptionStatus.SUBSCRIBED,
  NewsletterSubscriptionStatus.UNSUBSCRIBED,
  NewsletterSubscriptionStatus.PENDING,
  NewsletterSubscriptionStatus.BOUNCED,
  NewsletterSubscriptionStatus.COMPLAINED,
] as const;

/**
 * Free-credit newsletter bonus state, returned by subscribe so the UI can say
 * whether the monthly bonus is live or waits on the confirmation email.
 */
export const {
  enum: NewsletterCreditBonus,
  options: NewsletterCreditBonusOptions,
  Value: NewsletterCreditBonusValue,
} = createEnumOptions(scopedTranslation, {
  ACTIVE: "enum.creditBonus.active",
  UNAVAILABLE: "enum.creditBonus.unavailable",
  PENDING_CONFIRMATION: "enum.creditBonus.pendingConfirmation",
  CLAIMED_ELSEWHERE: "enum.creditBonus.claimedElsewhere",
  /** Public visitor: the bonus is account-only, the newsletter itself still works */
  ACCOUNT_REQUIRED: "enum.creditBonus.accountRequired",
});
