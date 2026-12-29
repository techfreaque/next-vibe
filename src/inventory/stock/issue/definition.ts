/**
 * Inventory Stock Issue API Route Definition
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { inventoryAllowedRoles } from "@/inventory/allowed-roles";

import { scopedTranslation } from "../../i18n";
import {
  ValuationSkipReasonDB,
  ValuationSkipReasonOptions,
} from "../valuation-enum";

const InventoryStockIssueWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InventoryStockIssueWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["inventory", "stock", "issue"],
  title: "stockIssue.post.title" as const,
  titleShort: "stockIssue.post.titleShort" as const,
  description: "stockIssue.post.description" as const,
  category: "inventory" as const,
  subCategory: "Inventory: Stock" as const,
  tags: [
    "tags.inventory" as const,
    "tags.stock" as const,
    "tags.issue" as const,
  ],
  allowedRoles: inventoryAllowedRoles,
  icon: "minus" as const,

  fields: customWidgetObject({
    usage: { request: "data", response: true } as const,
    render: InventoryStockIssueWidget,
    children: {
      warehouseId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "stockIssue.post.warehouseId.label" as const,
        description: "stockIssue.post.warehouseId.description" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/inventory/warehouse/list/definition")).default.GET,
        labelField: "name",
      }),
      productId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "stockIssue.post.productId.label" as const,
        description: "stockIssue.post.productId.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/products/catalog/list/definition")).default.GET,
        labelField: "name",
      }),
      breakage: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "breakage.title",
        hidden: true,
        schema: z.boolean().optional(),
      }),
      quantity: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "stockIssue.post.quantity.label" as const,
        description: "stockIssue.post.quantity.description" as const,
        schema: z.number().positive(),
      }),
      reference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "stockIssue.post.reference.label" as const,
        description: "stockIssue.post.reference.description" as const,
        schema: z.string().max(100).optional(),
      }),
      unitCost: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "stockIssue.post.unitCost.label" as const,
        description: "stockIssue.post.unitCost.description" as const,
        schema: z.number().nonnegative().optional(),
      }),

      counterAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "valuation.fields.counterAccountId.label" as const,
        description: "valuation.fields.counterAccountId.description" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),

      result: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: {
          movementId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockIssue.post.response.movementId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          warehouseId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockIssue.post.response.warehouseId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          productId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockIssue.post.response.productId" as const,
            schema: z.uuid(),
          }),
          quantityOnHand: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockIssue.post.response.quantityOnHand" as const,
            schema: z.number(),
          }),
          quantityAvailable: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockIssue.post.response.quantityAvailable" as const,
            schema: z.number(),
          }),
          valuation: objectField(scopedTranslation, {
            type: WidgetType.CONTAINER,
            usage: { response: true },
            children: {
              posted: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                label: "valuation.fields.posted" as const,
                schema: z.boolean(),
              }),
              journalEntryId: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                label: "valuation.fields.journalEntryId" as const,
                schema: z.uuid().nullable(),
              }),
              reason: responseField(scopedTranslation, {
                type: WidgetType.BADGE,
                label: "valuation.fields.reason" as const,
                enumOptions: ValuationSkipReasonOptions,
                schema: z.enum(ValuationSkipReasonDB).nullable(),
              }),
            },
          }),
        },
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "stockIssue.post.errors.validation.title" as const,
      description: "stockIssue.post.errors.validation.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "stockIssue.post.errors.unauthorized.title" as const,
      description: "stockIssue.post.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "stockIssue.post.errors.forbidden.title" as const,
      description: "stockIssue.post.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "stockIssue.post.errors.conflict.title" as const,
      description: "stockIssue.post.errors.conflict.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "stockIssue.post.errors.server.title" as const,
      description: "stockIssue.post.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "stockIssue.post.errors.unknown.title" as const,
      description: "stockIssue.post.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "stockIssue.post.errors.network.title" as const,
      description: "stockIssue.post.errors.network.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "stockIssue.post.errors.notFound.title" as const,
      description: "stockIssue.post.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "stockIssue.post.errors.unsavedChanges.title" as const,
      description: "stockIssue.post.errors.unsavedChanges.description" as const,
    },
  },

  successTypes: {
    title: "stockIssue.post.success.title" as const,
    description: "stockIssue.post.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        warehouseId: "aabbccdd-e89b-12d3-a456-426614174001",
        productId: "11223344-e89b-12d3-a456-426614174001",
        quantity: 10,
        reference: "WO-2024-001",
      },
    },
    responses: {
      default: {
        result: {
          movementId: "ccddee11-e89b-12d3-a456-426614174001",
          warehouseId: "aabbccdd-e89b-12d3-a456-426614174001",
          productId: "11223344-e89b-12d3-a456-426614174001",
          quantityOnHand: 90,
          quantityAvailable: 80,
          valuation: {
            posted: true,
            journalEntryId: "ddeeff22-e89b-12d3-a456-426614174001",
            reason: null,
          },
        },
      },
    },
  },
});

export type InventoryStockIssueRequestOutput = typeof POST.types.RequestOutput;
export type InventoryStockIssueResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = {
  POST,
} as const;
export default definitions;
