import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

export const REFUND_APPEAL_ANCHOR = "protective-refund-appeals";
export const REFUND_APPEAL_CASE_PARAM = "refundCase";
/** `?appeal=1` opens the appeal list for every payment the buyer can appeal. */
export const REFUND_APPEAL_OPEN_PARAM = "appeal";
export const REFUND_APPEAL_PAGE_SIZE = 20;
export const REFUND_APPEAL_MESSAGE_MAX = 2_000;

export function buildProtectiveRefundAppealPath(
  locale: CountryLanguage,
  caseId: string,
): string {
  return `/${locale}/subscription/history?${REFUND_APPEAL_CASE_PARAM}=${encodeURIComponent(caseId)}#${REFUND_APPEAL_ANCHOR}`;
}

/** Link for a buyer whose card payment we cancelled before the charge. */
export function buildCardPaymentAppealLink(locale: CountryLanguage): string {
  return `/${locale}/subscription/history?${REFUND_APPEAL_OPEN_PARAM}=1#${REFUND_APPEAL_ANCHOR}`;
}
