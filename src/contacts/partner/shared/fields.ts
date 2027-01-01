/**
 * Shared partner field declarations
 * Editable fields used by create and update, and the record response block
 * returned by create, get and update. Every field is optional on input:
 * undefined keeps a stored value, an empty string clears it.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  PartnerAddressTypeDB,
  PartnerAddressTypeOptions,
  PartnerKindDB,
  PartnerKindOptions,
  PartnerSalutationDB,
  PartnerSalutationOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";

const partnerListEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("../list/definition")).default.GET;

export const partnerKindField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.SELECT,
  label: "fields.kind.label" as const,
  description: "fields.kind.description" as const,
  columns: 4,
  options: PartnerKindOptions,
  schema: z.enum(PartnerKindDB).optional(),
});

/** Editable partner fields shared by create and update. */
export const partnerEditableFields = {
  parentId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.parentId.label" as const,
    description: "fields.parentId.description" as const,
    emptyLabel: "fields.parentId.placeholder" as const,
    columns: 6,
    schema: z.uuid().nullable().optional(),
    listEndpoint: partnerListEndpoint,
    labelField: "name",
  }),
  addressType: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.SELECT,
    label: "fields.addressType.label" as const,
    description: "fields.addressType.description" as const,
    columns: 6,
    options: PartnerAddressTypeOptions,
    schema: z.enum(PartnerAddressTypeDB).optional(),
  }),
  salutation: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.SELECT,
    label: "fields.salutation.label" as const,
    description: "fields.salutation.description" as const,
    columns: 4,
    options: PartnerSalutationOptions,
    schema: z.enum(PartnerSalutationDB).optional(),
  }),
  firstName: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.firstName.label" as const,
    description: "fields.firstName.description" as const,
    placeholder: "fields.firstName.placeholder" as const,
    columns: 4,
    schema: z.string().trim().max(120).optional(),
  }),
  lastName: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.lastName.label" as const,
    description: "fields.lastName.description" as const,
    placeholder: "fields.lastName.placeholder" as const,
    columns: 4,
    schema: z.string().trim().max(120).optional(),
  }),
  code: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.code.label" as const,
    description: "fields.code.description" as const,
    placeholder: "fields.code.placeholder" as const,
    columns: 4,
    schema: z.string().trim().max(50).optional(),
  }),
  jobTitle: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.jobTitle.label" as const,
    description: "fields.jobTitle.description" as const,
    placeholder: "fields.jobTitle.placeholder" as const,
    columns: 6,
    schema: z.string().trim().max(120).optional(),
  }),
  email: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.EMAIL,
    label: "fields.email.label" as const,
    description: "fields.email.description" as const,
    placeholder: "fields.email.placeholder" as const,
    columns: 6,
    schema: z.string().trim().max(255).optional(),
  }),
  phone: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.phone.label" as const,
    description: "fields.phone.description" as const,
    placeholder: "fields.phone.placeholder" as const,
    columns: 6,
    schema: z.string().trim().max(50).optional(),
  }),
  website: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.website.label" as const,
    description: "fields.website.description" as const,
    placeholder: "fields.website.placeholder" as const,
    columns: 6,
    schema: z.string().trim().max(255).optional(),
  }),
  vatNumber: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.vatNumber.label" as const,
    description: "fields.vatNumber.description" as const,
    placeholder: "fields.vatNumber.placeholder" as const,
    columns: 6,
    schema: z.string().trim().max(30).optional(),
  }),
  taxId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.taxId.label" as const,
    description: "fields.taxId.description" as const,
    placeholder: "fields.taxId.placeholder" as const,
    columns: 6,
    schema: z.string().trim().max(50).optional(),
  }),
  registrationNumber: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.registrationNumber.label" as const,
    description: "fields.registrationNumber.description" as const,
    placeholder: "fields.registrationNumber.placeholder" as const,
    columns: 6,
    schema: z.string().trim().max(50).optional(),
  }),
  eInvoiceReference: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.eInvoiceReference.label" as const,
    description: "fields.eInvoiceReference.description" as const,
    placeholder: "fields.eInvoiceReference.placeholder" as const,
    columns: 6,
    schema: z.string().trim().max(100).optional(),
  }),
  addressLine1: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.addressLine1.label" as const,
    description: "fields.addressLine1.description" as const,
    placeholder: "fields.addressLine1.placeholder" as const,
    columns: 12,
    schema: z.string().trim().max(255).optional(),
  }),
  addressLine2: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.addressLine2.label" as const,
    description: "fields.addressLine2.description" as const,
    placeholder: "fields.addressLine2.placeholder" as const,
    columns: 12,
    schema: z.string().trim().max(255).optional(),
  }),
  city: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.city.label" as const,
    description: "fields.city.description" as const,
    placeholder: "fields.city.placeholder" as const,
    columns: 4,
    schema: z.string().trim().max(100).optional(),
  }),
  region: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.region.label" as const,
    description: "fields.region.description" as const,
    placeholder: "fields.region.placeholder" as const,
    columns: 4,
    schema: z.string().trim().max(100).optional(),
  }),
  postalCode: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.postalCode.label" as const,
    description: "fields.postalCode.description" as const,
    placeholder: "fields.postalCode.placeholder" as const,
    columns: 4,
    schema: z.string().trim().max(20).optional(),
  }),
  country: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.COUNTRY_SELECT,
    label: "fields.country.label" as const,
    description: "fields.country.description" as const,
    placeholder: "fields.country.placeholder" as const,
    columns: 4,
    schema: z
      .string()
      .trim()
      .regex(/^([A-Za-z]{2})?$/)
      .optional(),
  }),
  language: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.LANGUAGE_SELECT,
    label: "fields.language.label" as const,
    description: "fields.language.description" as const,
    placeholder: "fields.language.placeholder" as const,
    columns: 4,
    schema: z.string().trim().max(12).optional(),
  }),
  isCustomer: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.BOOLEAN,
    label: "fields.isCustomer.label" as const,
    description: "fields.isCustomer.description" as const,
    columns: 6,
    schema: z.boolean().optional(),
  }),
  isVendor: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.BOOLEAN,
    label: "fields.isVendor.label" as const,
    description: "fields.isVendor.description" as const,
    columns: 6,
    schema: z.boolean().optional(),
  }),
  defaultCurrency: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.CURRENCY_SELECT,
    label: "fields.defaultCurrency.label" as const,
    description: "fields.defaultCurrency.description" as const,
    placeholder: "fields.defaultCurrency.placeholder" as const,
    columns: 4,
    schema: z
      .string()
      .trim()
      .regex(/^([A-Za-z]{3})?$/)
      .optional(),
  }),
  customerPaymentTermsDays: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.customerPaymentTermsDays.label" as const,
    description: "fields.customerPaymentTermsDays.description" as const,
    placeholder: "fields.customerPaymentTermsDays.placeholder" as const,
    columns: 4,
    schema: z.number().int().min(0).max(365).nullable().optional(),
  }),
  vendorPaymentTermsDays: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.vendorPaymentTermsDays.label" as const,
    description: "fields.vendorPaymentTermsDays.description" as const,
    placeholder: "fields.vendorPaymentTermsDays.placeholder" as const,
    columns: 4,
    schema: z.number().int().min(0).max(365).nullable().optional(),
  }),
  pricelistId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.pricelistId.label" as const,
    description: "fields.pricelistId.description" as const,
    placeholder: "fields.pricelistId.placeholder" as const,
    emptyLabel: "fields.pricelistId.placeholder" as const,
    columns: 4,
    schema: z.uuid().nullable().optional(),
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("@/sales/pricelist/list/definition")).default.GET,
    labelField: "name",
  }),
  customerPaymentTermsId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.customerPaymentTermsId.label" as const,
    description: "fields.customerPaymentTermsId.description" as const,
    placeholder: "fields.customerPaymentTermsId.placeholder" as const,
    emptyLabel: "fields.customerPaymentTermsId.placeholder" as const,
    columns: 4,
    schema: z.uuid().nullable().optional(),
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("@/payment/payment-terms/list/definition")).default.GET,
    labelField: "name",
  }),
  vendorPaymentTermsId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.vendorPaymentTermsId.label" as const,
    description: "fields.vendorPaymentTermsId.description" as const,
    placeholder: "fields.vendorPaymentTermsId.placeholder" as const,
    emptyLabel: "fields.vendorPaymentTermsId.placeholder" as const,
    columns: 4,
    schema: z.uuid().nullable().optional(),
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("@/payment/payment-terms/list/definition")).default.GET,
    labelField: "name",
  }),
  iban: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.iban.label" as const,
    description: "fields.iban.description" as const,
    placeholder: "fields.iban.placeholder" as const,
    columns: 8,
    schema: z.string().trim().max(42).optional(),
  }),
  bic: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.bic.label" as const,
    description: "fields.bic.description" as const,
    placeholder: "fields.bic.placeholder" as const,
    columns: 4,
    schema: z.string().trim().max(11).optional(),
  }),
  tags: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TAGS,
    label: "fields.tags.label" as const,
    description: "fields.tags.description" as const,
    placeholder: "fields.tags.placeholder" as const,
    columns: 12,
    allowCustom: true,
    maxTags: 20,
    schema: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  }),
  notes: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXTAREA,
    label: "fields.notes.label" as const,
    description: "fields.notes.description" as const,
    placeholder: "fields.notes.placeholder" as const,
    columns: 12,
    schema: z.string().max(4000).optional(),
  }),
};

/**
 * The separate invoice address of a contact. It is stored as the contact's own
 * INVOICE address record; an empty address removes it.
 */
export const partnerInvoiceAddressFields = {
  invoiceName: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.invoiceName.label" as const,
    description: "fields.invoiceName.description" as const,
    placeholder: "fields.invoiceName.placeholder" as const,
    columns: 12,
    schema: z.string().trim().max(255).optional(),
  }),
  invoiceEmail: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.EMAIL,
    label: "fields.invoiceEmail.label" as const,
    description: "fields.invoiceEmail.description" as const,
    placeholder: "fields.email.placeholder" as const,
    columns: 6,
    schema: partnerEditableFields.email.schema,
  }),
  invoiceAddressLine1: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.addressLine1.label" as const,
    description: "fields.invoiceAddress.description" as const,
    placeholder: "fields.addressLine1.placeholder" as const,
    columns: 12,
    schema: partnerEditableFields.addressLine1.schema,
  }),
  invoiceAddressLine2: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.addressLine2.label" as const,
    description: "fields.addressLine2.description" as const,
    placeholder: "fields.addressLine2.placeholder" as const,
    columns: 12,
    schema: partnerEditableFields.addressLine2.schema,
  }),
  invoicePostalCode: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.postalCode.label" as const,
    description: "fields.postalCode.description" as const,
    placeholder: "fields.postalCode.placeholder" as const,
    columns: 4,
    schema: partnerEditableFields.postalCode.schema,
  }),
  invoiceCity: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.city.label" as const,
    description: "fields.city.description" as const,
    placeholder: "fields.city.placeholder" as const,
    columns: 4,
    schema: partnerEditableFields.city.schema,
  }),
  invoiceCountry: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.COUNTRY_SELECT,
    label: "fields.country.label" as const,
    description: "fields.country.description" as const,
    placeholder: "fields.country.placeholder" as const,
    columns: 4,
    schema: partnerEditableFields.country.schema,
  }),
};

/** Saved partner summary returned by create, update and archive. */
export const partnerSummaryResponse = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  title: "response.partner" as const,
  layoutType: LayoutType.GRID,
  columns: 12,
  usage: { response: true },
  children: {
    id: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.id" as const,
      schema: z.uuid(),
    }),
    companyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId.label" as const,
      schema: z.uuid(),
    }),
    name: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.name.label" as const,
      schema: z.string(),
    }),
    kind: responseField(scopedTranslation, {
      type: WidgetType.BADGE,
      text: "fields.kind.label" as const,
      options: PartnerKindOptions,
      schema: z.enum(PartnerKindDB),
    }),
    parentId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.parentId.label" as const,
      schema: z.uuid().nullable(),
    }),
    code: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.code.label" as const,
      schema: z.string().nullable(),
    }),
    email: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.email.label" as const,
      schema: z.string().nullable(),
    }),
    isCustomer: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.isCustomer.label" as const,
      schema: z.boolean(),
    }),
    isVendor: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.isVendor.label" as const,
      schema: z.boolean(),
    }),
    isActive: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.isActive.label" as const,
      schema: z.boolean(),
    }),
    updatedAt: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.updatedAt" as const,
      schema: dateSchema,
    }),
  },
});
