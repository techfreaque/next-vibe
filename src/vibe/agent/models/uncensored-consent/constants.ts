/**
 * Uncensored-model consent: shared constants + pure checks.
 * Client-safe (no server imports): the chat composer, the API key page and
 * the server gates all decide with the same functions.
 */

import { ContentLevel, type ContentLevelValue } from "../../skills/enum";
import { ModelUtility, type ModelUtilityValue } from "../enum";

/**
 * Version of the consent text. Bump it when the wording changes in substance:
 * everyone who agreed to an older version is asked again.
 */
export const UNCENSORED_CONSENT_VERSION = 1;
/** Bump when the public community rules change. Model consent stays valid. */
export const PUBLIC_RULES_VERSION = 1;
export const ADULT_MINIMUM_AGE = 18;

export function arePublicRulesCurrent(
  acceptedAt: Date | string | null | undefined,
  version: number | null | undefined,
): boolean {
  return (
    acceptedAt !== null &&
    acceptedAt !== undefined &&
    version === PUBLIC_RULES_VERSION
  );
}

export const UNCENSORED_CONSENT_ALIAS = "uncensored-consent" as const;
export const UNCENSORED_CONSENT_AGREE_ALIAS =
  "uncensored-consent-agree" as const;
export const UNCENSORED_CONSENT_WITHDRAW_ALIAS =
  "uncensored-consent-withdraw" as const;

/** Is the catalog entry in the uncensored tier? */
export function isUncensoredContent(
  content: typeof ContentLevelValue | undefined | null,
): boolean {
  return content === ContentLevel.UNCENSORED;
}

/** Provider-filtered image routes can still generate explicit adult images. */
export function requiresModelConsent(
  content: typeof ContentLevelValue | undefined,
  utilities?: readonly (typeof ModelUtilityValue)[],
): boolean {
  return (
    isUncensoredContent(content) ||
    (utilities?.includes(ModelUtility.IMAGE_GEN) === true &&
      utilities.includes(ModelUtility.ADULT_EXPLICIT))
  );
}

/** A stored consent counts only for the current consent text version. */
export function isConsentCurrent(
  consentedAt: Date | string | null | undefined,
  version: number | null | undefined,
): boolean {
  return (
    consentedAt !== null &&
    consentedAt !== undefined &&
    typeof version === "number" &&
    version >= UNCENSORED_CONSENT_VERSION
  );
}
