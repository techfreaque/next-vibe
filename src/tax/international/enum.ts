/**
 * OSS / IOSS and withholding tax enums. Stored values are translation keys.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const { enum: OssScheme, options: OssSchemeOptions } = createEnumOptions(
  scopedTranslation,
  {
    UNION: "enums.scheme.union",
    NON_UNION: "enums.scheme.nonUnion",
    IMPORT: "enums.scheme.import",
  },
);
export const OssSchemeDB = [
  OssScheme.UNION,
  OssScheme.NON_UNION,
  OssScheme.IMPORT,
] as const;

export const {
  enum: WithholdingIncomeType,
  options: WithholdingIncomeTypeOptions,
} = createEnumOptions(scopedTranslation, {
  DIVIDENDS: "enums.incomeType.dividends",
  INTEREST: "enums.incomeType.interest",
  ROYALTIES: "enums.incomeType.royalties",
  SERVICES: "enums.incomeType.services",
  OTHER: "enums.incomeType.other",
});
export const WithholdingIncomeTypeDB = [
  WithholdingIncomeType.DIVIDENDS,
  WithholdingIncomeType.INTEREST,
  WithholdingIncomeType.ROYALTIES,
  WithholdingIncomeType.SERVICES,
  WithholdingIncomeType.OTHER,
] as const;

/** WITHHELD: we withheld from a payee and remit it. SUFFERED: a payer withheld from us (creditable). */
export const {
  enum: WithholdingDirection,
  options: WithholdingDirectionOptions,
} = createEnumOptions(scopedTranslation, {
  WITHHELD: "enums.direction.withheld",
  SUFFERED: "enums.direction.suffered",
});
export const WithholdingDirectionDB = [
  WithholdingDirection.WITHHELD,
  WithholdingDirection.SUFFERED,
] as const;

export const { enum: WithholdingBasis, options: WithholdingBasisOptions } =
  createEnumOptions(scopedTranslation, {
    STATUTORY: "enums.basis.statutory",
    TREATY: "enums.basis.treaty",
    EXEMPT: "enums.basis.exempt",
    MANUAL: "enums.basis.manual",
  });
export const WithholdingBasisDB = [
  WithholdingBasis.STATUTORY,
  WithholdingBasis.TREATY,
  WithholdingBasis.EXEMPT,
  WithholdingBasis.MANUAL,
] as const;

/** CANCELLED: a wrong entry that was never paid or credited. A settled one keeps its status and gets a counter entry. */
export const { enum: WithholdingStatus, options: WithholdingStatusOptions } =
  createEnumOptions(scopedTranslation, {
    OPEN: "enums.status.open",
    REMITTED: "enums.status.remitted",
    CREDITED: "enums.status.credited",
    CANCELLED: "enums.status.cancelled",
  });
export const WithholdingStatusDB = [
  WithholdingStatus.OPEN,
  WithholdingStatus.REMITTED,
  WithholdingStatus.CREDITED,
  WithholdingStatus.CANCELLED,
] as const;

export const { enum: OssExclusion, options: OssExclusionOptions } =
  createEnumOptions(scopedTranslation, {
    DOMESTIC: "enums.exclusion.domestic",
    B2B: "enums.exclusion.b2b",
    OUTSIDE_SCHEME: "enums.exclusion.outsideScheme",
    NOT_TAXED: "enums.exclusion.notTaxed",
    NO_COUNTRY: "enums.exclusion.noCountry",
  });
export const OssExclusionDB = [
  OssExclusion.DOMESTIC,
  OssExclusion.B2B,
  OssExclusion.OUTSIDE_SCHEME,
  OssExclusion.NOT_TAXED,
  OssExclusion.NO_COUNTRY,
] as const;
