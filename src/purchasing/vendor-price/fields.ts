/**
 * Vendor price fields shared by the create, update, archive and list
 * endpoints: the editable request fields and the price summary in responses.
 */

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

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import { scopedTranslation } from "./i18n";

const money = z.coerce.number().min(0).max(99_999_999);
const quantity = z.coerce.number().positive().max(99_999_999);
const leadTime = z.coerce.number().int().min(0).max(3650);
const currency = z
  .string()
  .trim()
  .length(3)
  .transform((value) => value.toUpperCase());
const text = z.string().trim().max(200);

export const vendorPriceVendorField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  listEndpoint: async (): Promise<CreateApiEndpointAny> =>
    (await import("@/purchasing/vendor/list/definition")).default.GET,
  labelField: "name",
  label: "fields.vendorId.label" as const,
  description: "fields.vendorId.description" as const,
  placeholder: "fields.vendorId.placeholder" as const,
  columns: 6,
  schema: z.uuid(),
});

export const vendorPriceProductField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  listEndpoint: async (): Promise<CreateApiEndpointAny> =>
    (await import("@/products/catalog/list/definition")).default.GET,
  labelField: "name",
  label: "fields.productId.label" as const,
  description: "fields.productId.description" as const,
  placeholder: "fields.productId.placeholder" as const,
  columns: 6,
  schema: z.uuid(),
});

export const vendorPriceCodeField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "fields.vendorProductCode.label" as const,
  description: "fields.vendorProductCode.description" as const,
  placeholder: "fields.vendorProductCode.placeholder" as const,
  columns: 6,
  schema: text.nullable().optional(),
});

export const vendorPriceNameField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "fields.vendorProductName.label" as const,
  description: "fields.vendorProductName.description" as const,
  placeholder: "fields.vendorProductName.placeholder" as const,
  columns: 6,
  schema: text.nullable().optional(),
});

export const vendorPriceCurrencyField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.CURRENCY_SELECT,
  label: "fields.currency.label" as const,
  description: "fields.currency.description" as const,
  placeholder: "fields.currency.placeholder" as const,
  columns: 4,
  schema: currency.optional(),
});

export const vendorPricePriceField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.NUMBER,
  label: "fields.price.label" as const,
  description: "fields.price.description" as const,
  placeholder: "fields.price.placeholder" as const,
  columns: 4,
  schema: money,
});

export const vendorPricePriceOptionalField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.NUMBER,
  label: "fields.price.label" as const,
  description: "fields.price.description" as const,
  placeholder: "fields.price.placeholder" as const,
  columns: 4,
  schema: money.optional(),
});

export const vendorPriceMinQuantityField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.NUMBER,
  label: "fields.minQuantity.label" as const,
  description: "fields.minQuantity.description" as const,
  placeholder: "fields.minQuantity.placeholder" as const,
  columns: 4,
  schema: quantity.optional(),
});

export const vendorPriceLeadTimeField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.NUMBER,
  label: "fields.leadTimeDays.label" as const,
  description: "fields.leadTimeDays.description" as const,
  placeholder: "fields.leadTimeDays.placeholder" as const,
  columns: 4,
  schema: leadTime.optional(),
});

export const vendorPricePreferredField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.BOOLEAN,
  label: "fields.isPreferred.label" as const,
  description: "fields.isPreferred.description" as const,
  columns: 4,
  schema: z.boolean().optional(),
});

export const vendorPriceValidFromField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.DATE,
  label: "fields.validFrom.label" as const,
  description: "fields.validFrom.description" as const,
  columns: 6,
  schema: accountingDateSchema.optional(),
});

export const vendorPriceValidToField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.DATE,
  label: "fields.validTo.label" as const,
  description: "fields.validTo.description" as const,
  columns: 6,
  schema: accountingDateSchema.optional(),
});

const DAY = /^\d{4}-\d{2}-\d{2}$/u;

export const vendorPriceSummaryResponse = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.STACKED,
  usage: { response: true },
  children: {
    id: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.id" as const,
      hidden: true,
      schema: z.uuid(),
    }),
    companyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId.label" as const,
      hidden: true,
      schema: z.uuid(),
    }),
    vendorId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.vendorId.label" as const,
      hidden: true,
      schema: z.uuid(),
    }),
    productId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.productId.label" as const,
      hidden: true,
      schema: z.uuid(),
    }),
    currency: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.currency.label" as const,
      schema: z.string(),
    }),
    price: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.NUMBER,
      label: "fields.price.label" as const,
      schema: z.number(),
    }),
    minQuantity: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.NUMBER,
      label: "fields.minQuantity.label" as const,
      schema: z.number(),
    }),
    leadTimeDays: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.NUMBER,
      label: "fields.leadTimeDays.label" as const,
      schema: z.number().int(),
    }),
    isPreferred: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.isPreferred.label" as const,
      schema: z.boolean(),
    }),
    isActive: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.isActive" as const,
      schema: z.boolean(),
    }),
    validFrom: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.DATE,
      label: "fields.validFrom.label" as const,
      schema: z.string().regex(DAY).nullable(),
    }),
    validTo: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.DATE,
      label: "fields.validTo.label" as const,
      schema: z.string().regex(DAY).nullable(),
    }),
  },
});
