/**
 * Contact verification enums: which public-register check ran, what it found
 * and which register answered. Stored values are the translation keys.
 *
 * Client-safe: no db or server-only imports.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: VerificationCheckKind,
  options: VerificationCheckKindOptions,
  Value: VerificationCheckKindValue,
} = createEnumOptions(scopedTranslation, {
  VIES: "enums.checkKind.vies",
  VAT_REGISTRATION: "enums.checkKind.vatRegistration",
  BANK_ACCOUNT: "enums.checkKind.bankAccount",
  LEGAL_ENTITY: "enums.checkKind.legalEntity",
  FINANCIAL_STATEMENTS: "enums.checkKind.financialStatements",
  TAX_DEBTOR: "enums.checkKind.taxDebtor",
  INSOLVENCY: "enums.checkKind.insolvency",
});

export const {
  enum: VerificationStatus,
  options: VerificationStatusOptions,
  Value: VerificationStatusValue,
} = createEnumOptions(scopedTranslation, {
  VERIFIED: "enums.status.verified",
  NOT_REGISTERED: "enums.status.notRegistered",
  WARNING: "enums.status.warning",
  UNAVAILABLE: "enums.status.unavailable",
  NOT_CONFIGURED: "enums.status.notConfigured",
  MISSING_IDENTIFIER: "enums.status.missingIdentifier",
});

export const {
  enum: VerificationProvider,
  options: VerificationProviderOptions,
  Value: VerificationProviderValue,
} = createEnumOptions(scopedTranslation, {
  EU_VIES: "enums.provider.euVies",
  CZ_ADIS: "enums.provider.czAdis",
  CZ_ARES: "enums.provider.czAres",
  CZ_ISIR: "enums.provider.czIsir",
  SK_RPO: "enums.provider.skRpo",
  SK_RUZ: "enums.provider.skRuz",
  SK_FS_DEBTORS: "enums.provider.skFsDebtors",
  NONE: "enums.provider.none",
});

export const {
  enum: VerificationNotConfiguredReason,
  options: VerificationNotConfiguredReasonOptions,
  Value: VerificationNotConfiguredReasonValue,
} = createEnumOptions(scopedTranslation, {
  COUNTRY: "enums.notConfiguredReason.country",
  KEY_REQUIRED: "enums.notConfiguredReason.keyRequired",
  NO_FREE_SOURCE: "enums.notConfiguredReason.noFreeSource",
});

// DB enum arrays for Drizzle (stored values are the enum translation keys)
export const VerificationCheckKindDB = [
  VerificationCheckKind.VIES,
  VerificationCheckKind.VAT_REGISTRATION,
  VerificationCheckKind.BANK_ACCOUNT,
  VerificationCheckKind.LEGAL_ENTITY,
  VerificationCheckKind.FINANCIAL_STATEMENTS,
  VerificationCheckKind.TAX_DEBTOR,
  VerificationCheckKind.INSOLVENCY,
] as const;

export const VerificationStatusDB = [
  VerificationStatus.VERIFIED,
  VerificationStatus.NOT_REGISTERED,
  VerificationStatus.WARNING,
  VerificationStatus.UNAVAILABLE,
  VerificationStatus.NOT_CONFIGURED,
  VerificationStatus.MISSING_IDENTIFIER,
] as const;

export const VerificationProviderDB = [
  VerificationProvider.EU_VIES,
  VerificationProvider.CZ_ADIS,
  VerificationProvider.CZ_ARES,
  VerificationProvider.CZ_ISIR,
  VerificationProvider.SK_RPO,
  VerificationProvider.SK_RUZ,
  VerificationProvider.SK_FS_DEBTORS,
  VerificationProvider.NONE,
] as const;

export const VerificationNotConfiguredReasonDB = [
  VerificationNotConfiguredReason.COUNTRY,
  VerificationNotConfiguredReason.KEY_REQUIRED,
  VerificationNotConfiguredReason.NO_FREE_SOURCE,
] as const;
