import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  assetPickerEndpoint,
  departmentPickerEndpoint,
  EXAMPLE_ASSET_ID,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_TRANSFER_ID,
  registerErrorTypes,
  registerRoles,
} from "../../definition-shared";
import { AssetTransferSource, AssetTransferSourceDB } from "../../enum";
import { scopedTranslation } from "../../i18n";

const AssetTransfersWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetTransfersWidget })),
);

export const ASSET_TRANSFERS_ALIAS = "assets-transfers" as const;

const transferViewSchema = z.object({
  id: z.uuid(),
  assetId: z.uuid(),
  inventoryNumber: z.string(),
  assetName: z.string(),
  transferDate: z.string(),
  source: z.enum(AssetTransferSourceDB),
  fromLocation: z.string(),
  toLocation: z.string(),
  fromResponsible: z.string(),
  toResponsible: z.string(),
  fromDepartment: z.string().nullable(),
  toDepartment: z.string().nullable(),
  fromEmployee: z.string().nullable(),
  toEmployee: z.string().nullable(),
  reason: z.string(),
  createdAt: z.string(),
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
  ui: { kind: "collection", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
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
      transfers: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.transfers" as const,
        schema: z.array(transferViewSchema),
      }),
    },
  }),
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
