/**
 * Definition pieces shared by the pricelist endpoints: error types, the
 * pricelist and price rule summaries in responses and example ids.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  objectField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";

export { salesAllowedRoles as pricelistAllowedRoles } from "../../order/shared/endpoint-basics";

export const pricelistErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title",
    description: "errors.validation.description",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title",
    description: "errors.network.description",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title",
    description: "errors.unauthorized.description",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title",
    description: "errors.forbidden.description",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title",
    description: "errors.notFound.description",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title",
    description: "errors.server.description",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title",
    description: "errors.unknown.description",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title",
    description: "errors.unsavedChanges.description",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title",
    description: "errors.conflict.description",
  },
} as const;

export const pricelistSummaryChildren = {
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
  name: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.name" as const,
    schema: z.string(),
  }),
  currency: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.currency" as const,
    schema: z.string(),
  }),
  isDefault: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.isDefault" as const,
    schema: z.boolean(),
  }),
  isActive: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.isActive" as const,
    hidden: true,
    schema: z.boolean(),
  }),
} as const;

export const pricelistSummaryResponse = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.STACKED,
  usage: { response: true },
  children: pricelistSummaryChildren,
});

export const pricelistItemChildren = {
  id: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.id" as const,
    hidden: true,
    schema: z.uuid(),
  }),
  productId: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.product" as const,
    hidden: true,
    schema: z.uuid().nullable(),
  }),
  productName: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.product" as const,
    schema: z.string().nullable(),
  }),
  minQuantity: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    fieldType: FieldDataType.NUMBER,
    label: "response.minQuantity" as const,
    schema: z.number(),
  }),
  fixedPrice: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    fieldType: FieldDataType.NUMBER,
    label: "fields.fixedPrice.label" as const,
    schema: z.number().nullable(),
  }),
  discountPercent: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    fieldType: FieldDataType.NUMBER,
    label: "fields.discountPercent.label" as const,
    schema: z.number().nullable(),
  }),
  validFrom: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    fieldType: FieldDataType.DATE,
    label: "fields.validFrom.label" as const,
    schema: dateSchema.nullable(),
  }),
  validTo: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    fieldType: FieldDataType.DATE,
    label: "fields.validTo.label" as const,
    schema: dateSchema.nullable(),
  }),
  sortOrder: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    fieldType: FieldDataType.NUMBER,
    label: "fields.sortOrder.label" as const,
    hidden: true,
    schema: z.number().int(),
  }),
} as const;

export const PRICELIST_EXAMPLE_IDS = {
  company: "123e4567-e89b-12d3-a456-426614174000",
  pricelist: "a23e4567-e89b-12d3-a456-426614174000",
  item: "b23e4567-e89b-12d3-a456-426614174000",
  product: "823e4567-e89b-12d3-a456-426614174000",
} as const;

export const examplePricelist = {
  id: PRICELIST_EXAMPLE_IDS.pricelist,
  companyId: PRICELIST_EXAMPLE_IDS.company,
  name: "VIP customers",
  currency: "EUR",
  isDefault: false,
  isActive: true,
};

export const examplePricelistItem = {
  id: PRICELIST_EXAMPLE_IDS.item,
  productId: PRICELIST_EXAMPLE_IDS.product,
  productName: "Oak table 180 cm",
  minQuantity: 10,
  fixedPrice: 70,
  discountPercent: null,
  validFrom: null,
  validTo: null,
  sortOrder: 0,
};
