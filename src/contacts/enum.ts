/**
 * Contacts enums
 * Partner master: companies and people a company sells to or buys from.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** A partner is either a legal entity or a natural person. */
export const {
  enum: PartnerKind,
  options: PartnerKindOptions,
  Value: PartnerKindValue,
} = createEnumOptions(scopedTranslation, {
  COMPANY: "enums.partnerKind.company",
  PERSON: "enums.partnerKind.person",
});

/** How a letter or mail addresses a person. */
export const {
  enum: PartnerSalutation,
  options: PartnerSalutationOptions,
  Value: PartnerSalutationValue,
} = createEnumOptions(scopedTranslation, {
  MS: "enums.partnerSalutation.ms",
  MR: "enums.partnerSalutation.mr",
  NONE: "enums.partnerSalutation.none",
});

/** Role of a child partner under its parent company (Odoo address types). */
export const {
  enum: PartnerAddressType,
  options: PartnerAddressTypeOptions,
  Value: PartnerAddressTypeValue,
} = createEnumOptions(scopedTranslation, {
  CONTACT: "enums.partnerAddressType.contact",
  INVOICE: "enums.partnerAddressType.invoice",
  DELIVERY: "enums.partnerAddressType.delivery",
  OTHER: "enums.partnerAddressType.other",
});

// DB enum arrays for Drizzle (stored values are the enum translation keys)
export const PartnerKindDB = [PartnerKind.COMPANY, PartnerKind.PERSON] as const;
export const PartnerSalutationDB = [
  PartnerSalutation.MS,
  PartnerSalutation.MR,
  PartnerSalutation.NONE,
] as const;
export const PartnerAddressTypeDB = [
  PartnerAddressType.CONTACT,
  PartnerAddressType.INVOICE,
  PartnerAddressType.DELIVERY,
  PartnerAddressType.OTHER,
] as const;

/** Partner list filter: which side of the business a contact is on. */
export const {
  enum: PartnerRoleFilter,
  options: PartnerRoleFilterOptions,
  Value: PartnerRoleFilterValue,
} = createEnumOptions(scopedTranslation, {
  CUSTOMER: "enums.partnerRoleFilter.customer",
  VENDOR: "enums.partnerRoleFilter.vendor",
  /**
   * Registered platform users who never paid, and contacts that neither buy
   * nor sell.
   */
  USER: "enums.partnerRoleFilter.user",
  ALL: "enums.partnerRoleFilter.all",
});

/**
 * The side of the business a listed contact is on (one per row; a contact
 * that buys and sells counts as a customer). Values match the role filter,
 * so a role tab or kanban column maps to its filter option.
 */
export const { enum: PartnerRole, options: PartnerRoleOptions } =
  createEnumOptions(scopedTranslation, {
    CUSTOMER: "enums.partnerRoleFilter.customer",
    USER: "enums.partnerRoleFilter.user",
    VENDOR: "enums.partnerRoleFilter.vendor",
  });

/** Current subscription of the user account behind a contact. */
export const {
  enum: PartnerSubscription,
  options: PartnerSubscriptionOptions,
  Value: PartnerSubscriptionValue,
} = createEnumOptions(scopedTranslation, {
  ACTIVE: "enums.partnerSubscription.active",
  CANCELED: "enums.partnerSubscription.canceled",
  NONE: "enums.partnerSubscription.none",
});

/** Partner list filter: active or archived contacts. */
export const {
  enum: PartnerStatusFilter,
  options: PartnerStatusFilterOptions,
  Value: PartnerStatusFilterValue,
} = createEnumOptions(scopedTranslation, {
  ACTIVE: "enums.partnerStatusFilter.active",
  ARCHIVED: "enums.partnerStatusFilter.archived",
  ALL: "enums.partnerStatusFilter.all",
});

export const PartnerRoleFilterDB = [
  PartnerRoleFilter.CUSTOMER,
  PartnerRoleFilter.USER,
  PartnerRoleFilter.VENDOR,
  PartnerRoleFilter.ALL,
] as const;
export const PartnerRoleDB = [
  PartnerRole.CUSTOMER,
  PartnerRole.USER,
  PartnerRole.VENDOR,
] as const;
export const PartnerSubscriptionDB = [
  PartnerSubscription.ACTIVE,
  PartnerSubscription.CANCELED,
  PartnerSubscription.NONE,
] as const;
export const PartnerStatusFilterDB = [
  PartnerStatusFilter.ACTIVE,
  PartnerStatusFilter.ARCHIVED,
  PartnerStatusFilter.ALL,
] as const;
