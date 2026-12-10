import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: UploadOutcome,
  options: UploadOutcomeOptions,
  Value: UploadOutcomeValue,
} = createEnumOptions(scopedTranslation, {
  PREVIEW: "enums.outcome.preview",
  CREATED: "enums.outcome.created",
  LINKED: "enums.outcome.linked",
  EXISTING: "enums.outcome.existing",
  NEEDS_FIELDS: "enums.outcome.needsFields",
});

export const UploadOutcomeDB = [
  UploadOutcome.PREVIEW,
  UploadOutcome.CREATED,
  UploadOutcome.LINKED,
  UploadOutcome.EXISTING,
  UploadOutcome.NEEDS_FIELDS,
] as const;

export const {
  enum: UploadIssue,
  options: UploadIssueOptions,
  Value: UploadIssueValue,
} = createEnumOptions(scopedTranslation, {
  MISSING_FIELDS: "enums.issue.missingFields",
  CONFLICTING_DOCUMENTS: "enums.issue.conflictingDocuments",
  UNREADABLE: "enums.issue.unreadable",
  INCOMPLETE: "enums.issue.incomplete",
});

export const UploadIssueDB = [
  UploadIssue.MISSING_FIELDS,
  UploadIssue.CONFLICTING_DOCUMENTS,
  UploadIssue.UNREADABLE,
  UploadIssue.INCOMPLETE,
] as const;

export const {
  enum: UploadMissingField,
  options: UploadMissingFieldOptions,
  Value: UploadMissingFieldValue,
} = createEnumOptions(scopedTranslation, {
  REFERENCE: "enums.missing.reference",
  DATE: "enums.missing.date",
  CURRENCY: "enums.missing.currency",
  GROSS_AMOUNT: "enums.missing.grossAmount",
  TAX_AMOUNT: "enums.missing.taxAmount",
  DEBIT_ACCOUNT: "enums.missing.debitAccountId",
});

export const UploadMissingFieldDB = [
  UploadMissingField.REFERENCE,
  UploadMissingField.DATE,
  UploadMissingField.CURRENCY,
  UploadMissingField.GROSS_AMOUNT,
  UploadMissingField.TAX_AMOUNT,
  UploadMissingField.DEBIT_ACCOUNT,
] as const;

export const {
  enum: BankMatchKind,
  options: BankMatchKindOptions,
  Value: BankMatchKindValue,
} = createEnumOptions(scopedTranslation, {
  EXACT: "enums.matchKind.exact",
  FX: "enums.matchKind.fx",
  BANK_DRAFT: "enums.matchKind.bankDraft",
});

export const BankMatchKindDB = [
  BankMatchKind.EXACT,
  BankMatchKind.FX,
  BankMatchKind.BANK_DRAFT,
] as const;
