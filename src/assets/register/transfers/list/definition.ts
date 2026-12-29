import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import assetDetail from "@/assets/[assetId]/definition";

import {
  assetPickerEndpoint,
  departmentPickerEndpoint,
  EXAMPLE_ASSET_ID,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_TRANSFER_ID,
  registerErrorTypes,
  registerRoles,
} from "../../definition-shared";
import {
  AssetTransferSource,
  AssetTransferSourceDB,
  AssetTransferSourceOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";

const AssetTransfersWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetTransfersWidget })),
);

const AssetTransfersControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetTransfersControls })),
);

export const ASSET_TRANSFERS_ALIAS = "assets-transfers" as const;

const fields = customWidgetObject({
  render: AssetTransfersWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.companyId" as const,
      includeInCacheKey: true,
      schema: z.uuid(),
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),
    assetId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.assetId" as const,
      includeInCacheKey: true,
      schema: z.uuid().optional(),
      listEndpoint: assetPickerEndpoint,
      labelField: "name",
    }),
    departmentId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.department" as const,
      includeInCacheKey: true,
      schema: z.uuid().optional(),
      listEndpoint: departmentPickerEndpoint,
      labelField: "name",
    }),

    canManage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    transfers: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.assetId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          assetId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.assetId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          assetName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.name" as const,
            schema: z.string(),
          }),
          inventoryNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.inventoryNumber" as const,
            schema: z.string(),
          }),
          transferDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.transferDate" as const,
            schema: z.string(),
          }),
          fromLocation: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.from" as const,
            hidden: true,
            schema: z.string(),
          }),
          toLocation: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.location" as const,
            schema: z.string(),
          }),
          fromResponsible: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.from" as const,
            hidden: true,
            schema: z.string(),
          }),
          toResponsible: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.responsiblePerson" as const,
            schema: z.string(),
          }),
          fromDepartment: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.from" as const,
            hidden: true,
            schema: z.string().nullable(),
          }),
          toDepartment: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.department" as const,
            schema: z.string().nullable(),
          }),
          fromEmployee: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.from" as const,
            hidden: true,
            schema: z.string().nullable(),
          }),
          toEmployee: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.custodian" as const,
            schema: z.string().nullable(),
          }),
          reason: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.reason" as const,
            schema: z.string(),
          }),
          source: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.source" as const,
            options: [...AssetTransferSourceOptions],
            schema: z.enum(AssetTransferSourceDB),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.transferDate" as const,
            hidden: true,
            schema: z.string(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["assets", "register", "transfers", "list"],
  aliases: [ASSET_TRANSFERS_ALIAS],
  allowedRoles: registerRoles,
  title: "transfers.list.title" as const,
  titleShort: "transfers.list.titleShort" as const,
  description: "transfers.list.description" as const,
  category: "assets",
  icon: "history" as const,
  tags: ["tags.assets" as const, "tags.transfers" as const],
  ui: {
    kind: "collection",
    recordOf: "fixed-asset-transfer",
    scope: "company",
    view: {
      rows: "transfers",
      identity: "id",
      title: "assetName",
      presentation: {
        reference: "inventoryNumber",
        priority: ["toLocation", "transferDate"],
      },
      columns: [
        "assetName",
        "inventoryNumber",
        "transferDate",
        "toLocation",
        "toResponsible",
        "toDepartment",
        "reason",
        "source",
      ],
      filters: ["assetId", "departmentId"],
      paging: { kind: "complete", max: 500 },
      company: { request: "companyId" },
      savable: ["departmentId"],
      empty: {
        title: "transfers.list.empty",
        hint: "transfers.list.emptyMessage",
      },
      controls: AssetTransfersControls,
      open: resourceViewRef(fields, "transfers", assetDetail.GET, {
        data: { companyId: { request: "companyId" } },
        urlPathParams: { assetId: "assetId" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
  errorTypes: registerErrorTypes,
  successTypes: {
    title: "transfers.list.success" as const,
    description: "transfers.list.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        canManage: true,
        transfers: [
          {
            id: EXAMPLE_TRANSFER_ID,
            assetId: EXAMPLE_ASSET_ID,
            inventoryNumber: "FA-001",
            assetName: "Workshop drill",
            transferDate: "2026-04-01",
            source: AssetTransferSource.TRANSFER,
            fromLocation: "Workshop",
            toLocation: "Warehouse",
            fromResponsible: "Alex Novak",
            toResponsible: "Eva Horvath",
            fromDepartment: "Production",
            toDepartment: "Logistics",
            fromEmployee: "Alex Novak",
            toEmployee: "Eva Horvath",
            reason: "Moved to the logistics team",
            createdAt: "2026-04-01T08:00:00.000Z",
          },
        ],
      },
    },
  },
});

export type AssetTransfersRequest = typeof GET.types.RequestOutput;
export type AssetTransfersResponse = typeof GET.types.ResponseOutput;

export default { GET };
