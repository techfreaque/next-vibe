/**
 * Direct debit enums. Stored values are the translation keys.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** SEPA scheme: CORE for consumers and businesses, B2B for businesses only. */
export const { enum: MandateScheme, options: MandateSchemeOptions } =
  createEnumOptions(scopedTranslation, {
    CORE: "enums.scheme.core",
    B2B: "enums.scheme.b2b",
  });
export const MandateSchemeDB = [MandateScheme.CORE, MandateScheme.B2B] as const;
export type MandateSchemeValue = (typeof MandateSchemeDB)[number];

/** Stored mandate state. EXPIRED is derived at read time as well. */
export const { enum: MandateStatus, options: MandateStatusOptions } =
  createEnumOptions(scopedTranslation, {
    ACTIVE: "enums.mandateStatus.active",
    REVOKED: "enums.mandateStatus.revoked",
    EXPIRED: "enums.mandateStatus.expired",
  });
export const MandateStatusDB = [
  MandateStatus.ACTIVE,
  MandateStatus.REVOKED,
  MandateStatus.EXPIRED,
] as const;
export type MandateStatusValue = (typeof MandateStatusDB)[number];

/** FRST for the first collection under a mandate, RCUR afterwards. */
export const { enum: SequenceType, options: SequenceTypeOptions } =
  createEnumOptions(scopedTranslation, {
    FRST: "enums.sequence.first",
    RCUR: "enums.sequence.recurring",
  });
export const SequenceTypeDB = [SequenceType.FRST, SequenceType.RCUR] as const;
export type SequenceTypeValue = (typeof SequenceTypeDB)[number];

export const {
  enum: DirectDebitItemStatus,
  options: DirectDebitItemStatusOptions,
} = createEnumOptions(scopedTranslation, {
  SUBMITTED: "enums.itemStatus.submitted",
  RETURNED: "enums.itemStatus.returned",
});
export const DirectDebitItemStatusDB = [
  DirectDebitItemStatus.SUBMITTED,
  DirectDebitItemStatus.RETURNED,
] as const;
export type DirectDebitItemStatusValue =
  (typeof DirectDebitItemStatusDB)[number];

/** Mandate action of the mandate endpoint. */
export const { enum: MandateAction, options: MandateActionOptions } =
  createEnumOptions(scopedTranslation, {
    SAVE: "enums.mandateAction.save",
    REVOKE: "enums.mandateAction.revoke",
  });
export const MandateActionDB = [
  MandateAction.SAVE,
  MandateAction.REVOKE,
] as const;

/** Why an invoice stays out of a collection. */
export const { enum: SkipReason, options: SkipReasonOptions } =
  createEnumOptions(scopedTranslation, {
    NO_MANDATE: "enums.skip.noMandate",
    MANDATE_EXPIRED: "enums.skip.mandateExpired",
    NOT_EUR: "enums.skip.notEur",
    PRE_NOTIFICATION: "enums.skip.preNotification",
    ALREADY_SUBMITTED: "enums.skip.alreadySubmitted",
    NOTHING_OPEN: "enums.skip.nothingOpen",
  });
export const SkipReasonDB = [
  SkipReason.NO_MANDATE,
  SkipReason.MANDATE_EXPIRED,
  SkipReason.NOT_EUR,
  SkipReason.PRE_NOTIFICATION,
  SkipReason.ALREADY_SUBMITTED,
  SkipReason.NOTHING_OPEN,
] as const;
export type SkipReasonValue = (typeof SkipReasonDB)[number];
