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
export const PartnerAddressTypeDB = [
  PartnerAddressType.CONTACT,
  PartnerAddressType.INVOICE,
  PartnerAddressType.DELIVERY,
  PartnerAddressType.OTHER,
] as const;
