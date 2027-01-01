import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const { enum: PaymentAlertEvent } = createEnumOptions(
  scopedTranslation,
  {
    FRAUD_RULE: "event.fraudRule",
    FLAGGED: "event.flagged",
    MANY_METHODS: "event.manyMethods",
    REFUNDED: "event.refunded",
    DISPUTED: "event.disputed",
    HELD: "event.held",
  },
);
export const PaymentAlertEventDB = [
  PaymentAlertEvent.FRAUD_RULE,
  PaymentAlertEvent.FLAGGED,
  PaymentAlertEvent.MANY_METHODS,
  PaymentAlertEvent.REFUNDED,
  PaymentAlertEvent.DISPUTED,
  PaymentAlertEvent.HELD,
] as const;

export const { enum: FlaggedBy } = createEnumOptions(scopedTranslation, {
  ISSUER: "flaggedBy.issuer",
  RESOLUTION_CENTER: "flaggedBy.resolutionCenter",
});
export const FlaggedByDB = [
  FlaggedBy.ISSUER,
  FlaggedBy.RESOLUTION_CENTER,
] as const;

/** Why a payment went back. */
export const { enum: RefundTrigger, Value: RefundTriggerValue } =
  createEnumOptions(scopedTranslation, {
    MANUAL: "trigger.manual",
    BLOCKED_CARD: "trigger.blockedCard",
    RISK_RULE: "trigger.riskRule",
    FLAGGED: "trigger.flagged",
    ISSUER_ALERT: "trigger.issuerAlert",
    PROVIDER: "trigger.provider",
    ADMIN: "trigger.admin",
    DUPLICATE: "trigger.duplicate",
    STANDARD: "trigger.standard",
  });
export const RefundTriggerDB = [
  RefundTrigger.MANUAL,
  RefundTrigger.BLOCKED_CARD,
  RefundTrigger.RISK_RULE,
  RefundTrigger.FLAGGED,
  RefundTrigger.ISSUER_ALERT,
  RefundTrigger.PROVIDER,
  RefundTrigger.ADMIN,
  RefundTrigger.DUPLICATE,
  RefundTrigger.STANDARD,
] as const;
