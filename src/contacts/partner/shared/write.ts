/**
 * Partner write helpers: map validated request values onto table columns.
 */

import "server-only";

import type { ContactPartner, NewContactPartner } from "../../db";
import {
  type PartnerAddressTypeValue,
  PartnerKind,
  type PartnerKindValue,
  type PartnerSalutationValue,
} from "../../enum";
import { cleanOptional, normalizeIbanValue, normalizeVat } from "./checks";

/** Editable partner input as declared in fields.ts (all optional). */
export interface PartnerInput {
  kind?: typeof PartnerKindValue;
  name?: string;
  salutation?: typeof PartnerSalutationValue;
  firstName?: string;
  lastName?: string;
  parentId?: string | null;
  addressType?: typeof PartnerAddressTypeValue;
  code?: string;
  jobTitle?: string;
  email?: string;
  phone?: string;
  website?: string;
  vatNumber?: string;
  taxId?: string;
  registrationNumber?: string;
  eInvoiceReference?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  country?: string;
  language?: string;
  isCustomer?: boolean;
  isVendor?: boolean;
  defaultCurrency?: string;
  customerPaymentTermsDays?: number | null;
  vendorPaymentTermsDays?: number | null;
  pricelistId?: string | null;
  customerPaymentTermsId?: string | null;
  vendorPaymentTermsId?: string | null;
  iban?: string;
  bic?: string;
  tags?: string[];
  notes?: string;
}

function upper(value: string | null | undefined): string | null | undefined {
  const cleaned = cleanOptional(value);
  return cleaned ? cleaned.toUpperCase() : cleaned;
}

function tags(value: string[] | undefined): string[] | undefined {
  if (value === undefined) {
    return undefined;
  }
  return [...new Set(value.map((tag) => tag.trim()).filter(Boolean))];
}

/** Column patch for update: undefined keys stay untouched. */
export function partnerPatch(
  input: PartnerInput,
): Partial<NewContactPartner> & { updatedAt: Date } {
  const patch: Partial<NewContactPartner> & { updatedAt: Date } = {
    updatedAt: new Date(),
  };
  if (input.kind !== undefined) {
    patch.kind = input.kind;
  }
  if (input.name !== undefined) {
    patch.name = input.name.trim();
  }
  if (input.salutation !== undefined) {
    patch.salutation = input.salutation;
  }
  const isCompany = input.kind === PartnerKind.COMPANY;
  const personName = (isCompany ? [] : [input.firstName, input.lastName])
    .flatMap((part) => part?.trim() || [])
    .join(" ");
  if (personName) {
    patch.name = personName;
    patch.firstName = cleanOptional(input.firstName) ?? null;
    patch.lastName = cleanOptional(input.lastName) ?? null;
  } else if (input.name !== undefined) {
    // A name typed as a whole replaces the parts of an older one.
    patch.firstName = null;
    patch.lastName = null;
  }
  if (isCompany) {
    patch.salutation = null;
  }
  if (input.parentId !== undefined) {
    patch.parentId = input.parentId;
  }
  if (input.addressType !== undefined) {
    patch.addressType = input.addressType;
  }
  const textColumns = {
    code: input.code,
    jobTitle: input.jobTitle,
    email: input.email,
    phone: input.phone,
    website: input.website,
    taxId: input.taxId,
    registrationNumber: input.registrationNumber,
    eInvoiceReference: input.eInvoiceReference,
    addressLine1: input.addressLine1,
    addressLine2: input.addressLine2,
    city: input.city,
    region: input.region,
    postalCode: input.postalCode,
    language: input.language,
    notes: input.notes,
  } as const;
  for (const [key, value] of Object.entries(textColumns)) {
    const cleaned = cleanOptional(value);
    if (cleaned !== undefined) {
      Object.assign(patch, { [key]: cleaned });
    }
  }
  if (input.vatNumber !== undefined) {
    patch.vatNumber = normalizeVat(input.vatNumber);
  }
  if (input.iban !== undefined) {
    patch.iban = normalizeIbanValue(input.iban);
  }
  const country = upper(input.country);
  if (country !== undefined) {
    patch.country = country;
  }
  const currency = upper(input.defaultCurrency);
  if (currency !== undefined) {
    patch.defaultCurrency = currency;
  }
  const bic = upper(input.bic);
  if (bic !== undefined) {
    patch.bic = bic;
  }
  if (input.isCustomer !== undefined) {
    patch.isCustomer = input.isCustomer;
  }
  if (input.isVendor !== undefined) {
    patch.isVendor = input.isVendor;
  }
  if (input.customerPaymentTermsDays !== undefined) {
    patch.customerPaymentTermsDays = input.customerPaymentTermsDays;
  }
  if (input.vendorPaymentTermsDays !== undefined) {
    patch.vendorPaymentTermsDays = input.vendorPaymentTermsDays;
  }
  if (input.pricelistId !== undefined) {
    patch.pricelistId = input.pricelistId;
  }
  if (input.customerPaymentTermsId !== undefined) {
    patch.customerPaymentTermsId = input.customerPaymentTermsId;
  }
  if (input.vendorPaymentTermsId !== undefined) {
    patch.vendorPaymentTermsId = input.vendorPaymentTermsId;
  }
  const cleanedTags = tags(input.tags);
  if (cleanedTags !== undefined) {
    patch.tags = cleanedTags;
  }
  return patch;
}

export function partnerSummary(row: ContactPartner): {
  id: string;
  companyId: string;
  name: string;
  kind: ContactPartner["kind"];
  parentId: string | null;
  code: string | null;
  email: string | null;
  isCustomer: boolean;
  isVendor: boolean;
  isActive: boolean;
  updatedAt: Date;
} {
  return {
    id: row.id,
    companyId: row.companyId,
    name: row.name,
    kind: row.kind,
    parentId: row.parentId,
    code: row.code,
    email: row.email,
    isCustomer: row.isCustomer,
    isVendor: row.isVendor,
    isActive: row.isActive,
    updatedAt: row.updatedAt,
  };
}
