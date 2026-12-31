/**
 * Credits API Enums
 * Defines credit-related enumerations
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/**
 * Credit type identifier for tracking which credit pool is being used
 */
export const {
  enum: CreditTypeIdentifier,
  options: CreditTypeIdentifierOptions,
} = createEnumOptions(scopedTranslation, {
  USER_SUBSCRIPTION: "enums.creditType.userSubscription",
  LEAD_FREE: "enums.creditType.leadFree",
});

/**
 * Stable id of a usage charge that has no endpoint of its own, stored in
 * credit_transactions.feature and translated in the viewer's locale when
 * shown. Charges made by an endpoint store that endpoint's preferred tool
 * name instead (see feature-label.ts).
 */
export const {
  enum: CreditFeature,
  options: CreditFeatureOptions,
  Value: CreditFeatureValue,
} = createEnumOptions(scopedTranslation, {
  TEXT_TO_SPEECH: "enums.creditFeature.textToSpeech",
  SPEECH_TO_TEXT: "enums.creditFeature.speechToText",
  MEMORY_WRITE: "enums.creditFeature.memoryWrite",
  MEMORY_EDIT: "enums.creditFeature.memoryEdit",
  MEMORY_SEARCH: "enums.creditFeature.memorySearch",
  MEMORY_EMBEDDING: "enums.creditFeature.memoryEmbedding",
});

/**
 * Credit transaction type for tracking credit movements
 */
export const {
  enum: CreditTransactionType,
  options: CreditTransactionTypeOptions,
  Value: CreditTransactionTypeValue,
} = createEnumOptions(scopedTranslation, {
  FREE_GRANT: "enums.transactionType.freeGrant",
  FREE_RESET: "enums.transactionType.freeReset",
  PURCHASE: "enums.transactionType.purchase",
  SUBSCRIPTION: "enums.transactionType.subscription",
  USAGE: "enums.transactionType.usage",
  EXPIRY: "enums.transactionType.expiry",
  REFUND: "enums.transactionType.refund",
  TRANSFER: "enums.transactionType.transfer",
  OTHER_DEVICES: "enums.transactionType.otherDevices",
  REFERRAL_EARNING: "enums.transactionType.referralEarning",
  REFERRAL_PAYOUT: "enums.transactionType.referralPayout",
});

/**
 * Credit history filter: credits in (amount > 0) or out (amount < 0).
 */
export const {
  enum: CreditHistoryDirection,
  options: CreditHistoryDirectionOptions,
  Value: CreditHistoryDirectionValue,
} = createEnumOptions(scopedTranslation, {
  IN: "enums.historyDirection.in",
  OUT: "enums.historyDirection.out",
});

/**
 * Credit history filter: what a usage row paid for, derived from the row's
 * model (image, video and audio model families) and feature id. Chat turns
 * (no feature) are messages; every other feature charge is a tool.
 */
export const {
  enum: CreditHistoryUsageKind,
  options: CreditHistoryUsageKindOptions,
  Value: CreditHistoryUsageKindValue,
} = createEnumOptions(scopedTranslation, {
  MESSAGE: "enums.historyUsageKind.message",
  IMAGE: "enums.historyUsageKind.image",
  VIDEO: "enums.historyUsageKind.video",
  AUDIO: "enums.historyUsageKind.audio",
  TOOLS: "enums.historyUsageKind.tools",
});

/**
 * Credit history filter: where incoming credits came from. Purchases are
 * plan and pack payments; grants are free, bonus and admin credits.
 */
export const {
  enum: CreditHistorySource,
  options: CreditHistorySourceOptions,
  Value: CreditHistorySourceValue,
} = createEnumOptions(scopedTranslation, {
  PURCHASE: "enums.historySource.purchase",
  GRANT: "enums.historySource.grant",
  REFERRAL: "enums.historySource.referral",
});

/**
 * Credit pack type for categorizing credit sources
 */
export const {
  enum: CreditPackType,
  options: CreditPackTypeOptions,
  Value: CreditPackTypeValue,
} = createEnumOptions(scopedTranslation, {
  SUBSCRIPTION: "enums.packType.subscription",
  PERMANENT: "enums.packType.permanent",
  BONUS: "enums.packType.bonus",
  EARNED: "enums.packType.earned",
});

export const CreditPackTypeDB = [
  CreditPackType.SUBSCRIPTION,
  CreditPackType.PERMANENT,
  CreditPackType.BONUS,
  CreditPackType.EARNED,
] as const;

export type CreditPackTypeValue = (typeof CreditPackTypeDB)[number];

/**
 * Database enum arrays for Drizzle ORM
 */
export const CreditTypeIdentifierDB = [
  CreditTypeIdentifier.USER_SUBSCRIPTION,
  CreditTypeIdentifier.LEAD_FREE,
] as const;

export const CreditTransactionTypeDB = [
  CreditTransactionType.FREE_GRANT,
  CreditTransactionType.FREE_RESET,
  CreditTransactionType.PURCHASE,
  CreditTransactionType.SUBSCRIPTION,
  CreditTransactionType.USAGE,
  CreditTransactionType.EXPIRY,
  CreditTransactionType.REFUND,
  CreditTransactionType.TRANSFER,
  CreditTransactionType.OTHER_DEVICES,
  CreditTransactionType.REFERRAL_EARNING,
  CreditTransactionType.REFERRAL_PAYOUT,
] as const;

/**
 * Value types derived directly from DB arrays
 */
export type CreditTransactionTypeValue =
  (typeof CreditTransactionTypeDB)[number];

/**
 * Whether a pool gets its free monthly credits (credits balance + UI message)
 */
export const {
  enum: FreeCreditsStatus,
  options: FreeCreditsStatusOptions,
  Value: FreeCreditsStatusValue,
} = createEnumOptions(scopedTranslation, {
  ACTIVE: "enums.freeStatus.active",
  VERIFY_EMAIL: "enums.freeStatus.verifyEmail",
  SUBNET_LIMIT: "enums.freeStatus.subnetLimit",
});

/**
 * Which funding bucket paid a usage debit (credit_transactions.funding_type),
 * stamped at write time by the deduction walk. Null on non-usage rows.
 * FREE_UNKNOWN / PACK_UNKNOWN only label historical rows whose bucket could
 * not be derived exactly.
 */
export const {
  enum: CreditFundingType,
  options: CreditFundingTypeOptions,
  Value: CreditFundingTypeValue,
} = createEnumOptions(scopedTranslation, {
  FREE_ALLOWANCE: "enums.fundingType.freeAllowance",
  FREE_BONUS: "enums.fundingType.freeBonus",
  REFERRAL: "enums.fundingType.referral",
  PURCHASED: "enums.fundingType.purchased",
  SUBSCRIPTION: "enums.fundingType.subscription",
  ADMIN_GRANT: "enums.fundingType.adminGrant",
  FREE_UNKNOWN: "enums.fundingType.freeUnknown",
  PACK_UNKNOWN: "enums.fundingType.packUnknown",
  LIMIT: "enums.fundingType.limit",
});

export const CreditFundingTypeDB = [
  CreditFundingType.FREE_ALLOWANCE,
  CreditFundingType.FREE_BONUS,
  CreditFundingType.REFERRAL,
  CreditFundingType.PURCHASED,
  CreditFundingType.SUBSCRIPTION,
  CreditFundingType.ADMIN_GRANT,
  CreditFundingType.FREE_UNKNOWN,
  CreditFundingType.PACK_UNKNOWN,
  CreditFundingType.LIMIT,
] as const;

export type CreditFundingTypeDBValue = (typeof CreditFundingTypeDB)[number];

/**
 * Why an admin granted credits (credit_packs / credit_transactions
 * .grant_reason). Lets reports split refunds and compensation from gifts.
 * Null on every non-admin row and on grants made before the field existed.
 */
export const { enum: CreditGrantReason, options: CreditGrantReasonOptions } =
  createEnumOptions(scopedTranslation, {
    GIFT_CREATOR: "enums.grantReason.giftCreator",
    TESTER: "enums.grantReason.tester",
    COMPENSATION: "enums.grantReason.compensation",
    GOODWILL: "enums.grantReason.goodwill",
    FEEDBACK: "enums.grantReason.feedback",
  });

export const CreditGrantReasonDB = [
  CreditGrantReason.GIFT_CREATOR,
  CreditGrantReason.TESTER,
  CreditGrantReason.COMPENSATION,
  CreditGrantReason.GOODWILL,
  CreditGrantReason.FEEDBACK,
] as const;

export type CreditGrantReasonValue = (typeof CreditGrantReasonDB)[number];

/**
 * Where an admin credit grant was issued from (credit_grant_audit.surface).
 * Every admin grant records its surface; a grant without one is refused.
 */
export const { enum: CreditGrantSurface, options: CreditGrantSurfaceOptions } =
  createEnumOptions(scopedTranslation, {
    WEB: "enums.grantSurface.web",
    CLI: "enums.grantSurface.cli",
    MCP: "enums.grantSurface.mcp",
    REMOTE: "enums.grantSurface.remote",
    AI_TOOL: "enums.grantSurface.aiTool",
    CRON: "enums.grantSurface.cron",
    OTHER: "enums.grantSurface.other",
  });

export const CreditGrantSurfaceDB = [
  CreditGrantSurface.WEB,
  CreditGrantSurface.CLI,
  CreditGrantSurface.MCP,
  CreditGrantSurface.REMOTE,
  CreditGrantSurface.AI_TOOL,
  CreditGrantSurface.CRON,
  CreditGrantSurface.OTHER,
] as const;

export type CreditGrantSurfaceValue = (typeof CreditGrantSurfaceDB)[number];
