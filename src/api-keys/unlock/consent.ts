/**
 * Consents for the ID check (Max 2026-12-04, person option 2026-12-19).
 * By default our AI assistant Thea reviews the document and the selfie and
 * decides automatically, so the user gives two explicit, unticked consents
 * before any upload:
 *  - consent: AI review of the document by our AI model provider and the
 *    automated decision (Art. 6(1)(a), Art. 22(2)(c) GDPR);
 *  - biometricConsent: comparing the face on the selfie with the photo on the
 *    document (possible biometric data, Art. 9(2)(a) GDPR).
 * When the user picks a person instead, no AI provider sees the images and
 * no automated decision happens: only biometricConsent is required (a person
 * compares the face). The server refuses an upload without the consents its
 * reviewer needs and stores the consent version with timestamps on the
 * verification row. Client-safe (no server imports).
 */

import {
  ApiVerificationReviewer,
  type ApiVerificationReviewerValue,
} from "./enum";

/**
 * Version of the consent texts. Bump it whenever the checkbox wording or the
 * privacy policy section "ID check for the API" changes in substance, so each
 * stored consent points at the text the user actually agreed to.
 */
export const API_UNLOCK_CONSENT_VERSION = "2026-12-19" as const;

/** Anchor of the privacy policy section the consent text links to. */
export const API_ID_CHECK_PRIVACY_ANCHOR = "api-id-check" as const;

/** Privacy policy path of that section (relative to /<locale>). */
export const API_ID_CHECK_PRIVACY_PATH =
  `story/privacy-policy#${API_ID_CHECK_PRIVACY_ANCHOR}` as const;

export interface IdCheckConsentInput {
  /** Who reviews; absent = Thea (AI). */
  reviewer?: typeof ApiVerificationReviewerValue;
  consent?: boolean;
  biometricConsent?: boolean;
}

export type IdCheckConsentError =
  | "submit.fields.consent.validation.required"
  | "submit.fields.biometricConsent.validation.required";

/**
 * Which required consent is missing (translation key), or null when the
 * reviewer's consents are given. A person review needs no AI consent.
 */
export function missingIdCheckConsent(
  input: IdCheckConsentInput,
): IdCheckConsentError | null {
  const person = input.reviewer === ApiVerificationReviewer.PERSON;
  if (!person && input.consent !== true) {
    return "submit.fields.consent.validation.required";
  }
  if (input.biometricConsent !== true) {
    return "submit.fields.biometricConsent.validation.required";
  }
  return null;
}
