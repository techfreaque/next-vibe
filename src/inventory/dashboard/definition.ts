/**
 * Inventory Dashboard Endpoint Definition
 * GET — live KPI snapshot for stock health, transfers, and warehouses
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { inventoryAllowedRoles } from "@/inventory/allowed-roles";

import { scopedTranslation } from "../i18n";

const InventoryDashboardWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InventoryDashboardWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["inventory", "dashboard"],
  aliases: ["inventory-dashboard"],
  title: "dashboard.get.title" as const,
  titleShort: "dashboard.get.titleShort" as const,
  description: "dashboard.get.description" as const,
  category: "inventory",
  subCategory: "Inventory: Stock",
  icon: "box" as const,
  tags: ["tags.inventory" as const, "tags.list" as const],
  allowedRoles: inventoryAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields: customWidgetObject({
    render: InventoryDashboardWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "dashboard.get.companyId.label" as const,
        description: "dashboard.get.companyId.description" as const,
        schema: z.string().uuid().optional(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),

      attention: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dashboard.get.widget.attention",
        schema: z
          .array(
            z.object({
              id: z.uuid(),
              companyId: z.uuid(),
              warehouseId: z.uuid(),
              productId: z.uuid(),
              warehouseName: z.string(),
              productName: z.string().nullable(),
              available: z.number(),
            }),
          )
          .optional(),
      }),
      inStockCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dashboard.get.response.inStockCount" as const,
        schema: z.number(),
      }),
      outOfStockCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dashboard.get.response.outOfStockCount" as const,
        schema: z.number(),
      }),
      lowStockCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dashboard.get.response.lowStockCount" as const,
        schema: z.number(),
      }),
      pendingTransferCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dashboard.get.response.pendingTransferCount" as const,
        schema: z.number(),
      }),
      warehouseCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dashboard.get.response.warehouseCount" as const,
        schema: z.number(),
      }),
    },
  }),

  options: {
    formOptions: {
      autoSubmit: true,
      debounceMs: 0,
    },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "dashboard.get.errors.validation.title" as const,
      description: "dashboard.get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "dashboard.get.errors.unauthorized.title" as const,
      description: "dashboard.get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "dashboard.get.errors.forbidden.title" as const,
      description: "dashboard.get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "dashboard.get.errors.conflict.title" as const,
      description: "dashboard.get.errors.conflict.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "dashboard.get.errors.server.title" as const,
      description: "dashboard.get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "dashboard.get.errors.unknown.title" as const,
      description: "dashboard.get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "dashboard.get.errors.network.title" as const,
      description: "dashboard.get.errors.network.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "dashboard.get.errors.notFound.title" as const,
      description: "dashboard.get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "dashboard.get.errors.unsavedChanges.title" as const,
      description: "dashboard.get.errors.unsavedChanges.description" as const,
    },
  },

  successTypes: {
    title: "dashboard.get.success.title" as const,
    description: "dashboard.get.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: undefined,
      },
    },
    responses: {
      default: {
        attention: [
          {
            id: "00000000-0000-4000-8000-000000000001",
            companyId: "00000000-0000-4000-8000-000000000011",
            warehouseId: "00000000-0000-4000-8000-000000000021",
            productId: "00000000-0000-4000-8000-000000000031",
            warehouseName: "Main warehouse",
            productName: "A5 linen notebook",
            available: 0,
          },
          {
            id: "00000000-0000-4000-8000-000000000002",
            companyId: "00000000-0000-4000-8000-000000000011",
            warehouseId: "00000000-0000-4000-8000-000000000022",
            productId: "00000000-0000-4000-8000-000000000032",
            warehouseName: "Shop floor",
            productName: "Blue fountain pen",
            available: 2,
          },
        ],
        inStockCount: 42,
        outOfStockCount: 3,
        lowStockCount: 7,
        pendingTransferCount: 2,
        warehouseCount: 4,
      },
    },
  },
});

export type InventoryDashboardRequestOutput = typeof GET.types.RequestOutput;
export type InventoryDashboardResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
