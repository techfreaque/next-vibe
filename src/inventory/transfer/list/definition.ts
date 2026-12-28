/**
 * Inventory Transfer List API Route Definition
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { inventoryAllowedRoles } from "@/inventory/allowed-roles";

import {
  TransferStatus,
  TransferStatusDB,
  TransferStatusOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import transferCancel from "../[transferId]/cancel/definition";
import transferDispatch from "../[transferId]/dispatch/definition";
import transferGet from "../[transferId]/get/definition";
import transferReceive from "../[transferId]/receive/definition";
import { INVENTORY_TRANSFERS_ALIAS } from "./constants";

const InventoryTransferListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InventoryTransferListWidget })),
);

const fields = customWidgetObject({
  usage: { request: "data", response: true } as const,
  render: InventoryTransferListWidget,
  children: {
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "transferList.get.companyId.label" as const,
      description: "transferList.get.companyId.description" as const,
      includeInCacheKey: true,
      schema: z.uuid().optional(),
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "shared.search" as const,
      placeholder: "transferList.get.search.placeholder" as const,
      schema: z.string().trim().max(100).optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "transferList.get.response.status" as const,
      options: TransferStatusOptions,
      schema: z.enum(TransferStatusDB).optional(),
    }),

    eligibleStatuses: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT_ARRAY,
      label: "transferList.get.response.status" as const,
      hidden: true,
      includeInCacheKey: true,
      schema: z.array(z.enum(TransferStatusDB)).min(1).optional(),
    }),

    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "transferList.get.companyId.label" as const,
      hidden: true,
      schema: z.uuid().nullable().optional(),
    }),
    statusCounts: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "transferList.get.response.status" as const,
      hidden: true,
      schema: z.record(z.string(), z.number()).optional(),
    }),

    transfers: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID_2_COLUMNS,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "transferList.get.response.id" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          fromWarehouseId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "transferList.get.response.fromWarehouseId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          fromWarehouseName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "transferList.get.response.fromWarehouseName" as const,
            schema: z.string(),
          }),
          toWarehouseId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "transferList.get.response.toWarehouseId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          toWarehouseName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "transferList.get.response.toWarehouseName" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "transferList.get.response.status" as const,
            options: TransferStatusOptions,
            schema: z.enum(TransferStatusDB),
          }),
          reference: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "transferList.get.response.reference" as const,
            schema: z.string().nullable(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "transferList.get.response.createdAt" as const,
            fieldType: FieldDataType.DATETIME,
            schema: z.coerce.date(),
          }),
          completedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "transferList.get.response.completedAt" as const,
            fieldType: FieldDataType.DATETIME,
            schema: z.coerce.date().nullable(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["inventory", "transfer", "list"],
  aliases: [INVENTORY_TRANSFERS_ALIAS] as const,
  title: "transferList.get.title" as const,
  titleShort: "transferList.get.titleShort" as const,
  description: "transferList.get.description" as const,
  category: "inventory" as const,
  subCategory: "Inventory: Transfers" as const,
  tags: [
    "tags.inventory" as const,
    "tags.transfer" as const,
    "tags.list" as const,
  ],
  allowedRoles: inventoryAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,
  icon: "refresh-cw" as const,

  options: { formOptions: { autoSubmit: true, debounceMs: 250 } },
  fields,
  ui: {
    kind: "collection",
    job: "operations",
    recordOf: "inventory-transfer",
    scope: "company",
    view: {
      rows: "transfers",
      identity: "id",
      title: "reference",
      presentation: {
        priority: [
          "status",
          "fromWarehouseName",
          "toWarehouseName",
          "createdAt",
        ],
      },
      columns: [
        "reference",
        "fromWarehouseName",
        "toWarehouseName",
        "createdAt",
        "completedAt",
        "status",
      ],
      filters: ["search", "status"],
      paging: { kind: "complete", max: 2000 },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: { field: "status", filter: "status", counts: "statusCounts" },
      savable: ["status"],
      presets: [
        {
          id: "draft",
          title: "enums.transferStatus.draft",
          request: { status: TransferStatus.DRAFT },
        },
        {
          id: "in-transit",
          title: "enums.transferStatus.inTransit",
          request: { status: TransferStatus.IN_TRANSIT },
        },
      ],
      empty: {
        title: "transferList.get.widget.empty",
        hint: "transferList.get.widget.emptyHint",
      },
      open: resourceViewRef(fields, "transfers", transferGet.GET, {
        urlPathParams: { transferId: "id" },
      }),
      actions: [
        resourceViewRef(
          fields,
          "transfers",
          transferDispatch.POST,
          { urlPathParams: { transferId: "id" } },
          {
            placement: "button",
            when: { field: "status", in: [TransferStatus.DRAFT] },
          },
        ),
        resourceViewRef(
          fields,
          "transfers",
          transferReceive.POST,
          { urlPathParams: { transferId: "id" } },
          {
            placement: "button",
            when: { field: "status", in: [TransferStatus.IN_TRANSIT] },
          },
        ),
        resourceViewRef(
          fields,
          "transfers",
          transferCancel.POST,
          { urlPathParams: { transferId: "id" } },
          {
            when: {
              field: "status",
              in: [TransferStatus.DRAFT, TransferStatus.IN_TRANSIT],
            },
          },
        ),
      ],
    },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "transferList.get.errors.validation.title" as const,
      description: "transferList.get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "transferList.get.errors.unauthorized.title" as const,
      description: "transferList.get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "transferList.get.errors.forbidden.title" as const,
      description: "transferList.get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "transferList.get.errors.conflict.title" as const,
      description: "transferList.get.errors.conflict.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "transferList.get.errors.server.title" as const,
      description: "transferList.get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "transferList.get.errors.unknown.title" as const,
      description: "transferList.get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "transferList.get.errors.network.title" as const,
      description: "transferList.get.errors.network.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "transferList.get.errors.notFound.title" as const,
      description: "transferList.get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "transferList.get.errors.unsavedChanges.title" as const,
      description:
        "transferList.get.errors.unsavedChanges.description" as const,
    },
  },

  successTypes: {
    title: "transferList.get.success.title" as const,
    description: "transferList.get.success.description" as const,
  },

  examples: {
    requests: {
      default: {},
    },
    responses: {
      default: {
        transfers: [
          {
            id: "ddee1122-e89b-12d3-a456-426614174001",
            fromWarehouseId: "aabbccdd-e89b-12d3-a456-426614174001",
            fromWarehouseName: "Main Warehouse",
            toWarehouseId: "aabbccdd-e89b-12d3-a456-426614174002",
            toWarehouseName: "Secondary Warehouse",
            status: TransferStatus.DRAFT,
            reference: "TR-2024-001",
            createdAt: new Date("2024-01-01T00:00:00.000Z"),
            completedAt: null,
          },
        ],
      },
    },
  },
});

export type InventoryTransferListGetRequestOutput =
  typeof GET.types.RequestOutput;
export type InventoryTransferListGetResponseOutput =
  typeof GET.types.ResponseOutput;

const definitions = {
  GET,
} as const;
export default definitions;
