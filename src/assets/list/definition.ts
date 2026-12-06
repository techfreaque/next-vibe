import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  assetCompanyField,
  assetErrorTypes,
  assetRoles,
  assetStatusField,
  assetTextInput,
  assetTextOutput,
  exampleCompanyId,
} from "../endpoint-fields";
import { AssetStatusDB, AssetStatusOptions } from "../enum";
import { scopedTranslation } from "../i18n";
import { assetDateSchema, assetIdSchema } from "../schema";

const widget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetListWidget })),
);

const fields = customWidgetObject({
  render: widget,
  usage: { request: "data", response: true },
  children: {
    companyId: assetCompanyField(assetIdSchema.optional()),
    search: {
      ...assetTextInput("fields.search", z.string().trim().max(120).optional()),
      includeInCacheKey: true,
    },
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status",
      options: AssetStatusOptions,
      includeInCacheKey: true,
      schema: z.enum(AssetStatusDB).optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.page",
      includeInCacheKey: true,
      schema: z.coerce.number().int().min(1).max(10_000_000).default(1),
      hidden: true,
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.pageSize",
      includeInCacheKey: true,
      schema: z.coerce.number().int().min(1).max(100).default(20),
      hidden: true,
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.total",
      schema: z.number().int(),
    }),
    assets: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        usage: { response: true },
        children: {
          id: assetTextOutput("fields.id", assetIdSchema),
          companyId: assetTextOutput("fields.companyId", assetIdSchema),
          inventoryNumber: assetTextOutput(
            "fields.inventoryNumber",
            z.string(),
          ),
          name: assetTextOutput("fields.name", z.string()),
          acquisitionCost: assetTextOutput(
            "fields.acquisitionCost",
            z.string(),
          ),
          currency: assetTextOutput("fields.currency", z.string()),
          acquiredOn: assetTextOutput("fields.acquiredOn", assetDateSchema),
          location: assetTextOutput("fields.location", z.string()),
          responsiblePerson: assetTextOutput(
            "fields.responsiblePerson",
            z.string(),
          ),
          status: assetStatusField,
        },
      }),
    }),
    selectedCompanyId: {
      ...assetTextOutput("fields.companyId", assetIdSchema.nullable()),
      hidden: true,
    },
    canManage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["assets", "list"],
  aliases: ["assets-list"],
  allowedRoles: assetRoles,
  title: "list.title",
  titleShort: "list.title",
  description: "list.description",
  icon: "list",
  category: "assets",
  tags: ["list.title"],
  fields,
  ui: {
    kind: "collection",
    recordOf: "fixed-asset",
    scope: "company",
  },
  options: {
    formOptions: { autoSubmit: true, debounceMs: 250, persistForm: false },
  },
  errorTypes: assetErrorTypes,
  successTypes: { title: "feedback.loaded", description: "list.description" },
  examples: {
    requests: { default: { companyId: exampleCompanyId } },
    responses: {
      default: {
        total: 0,
        assets: [],
        canManage: false,
        selectedCompanyId: exampleCompanyId,
      },
    },
  },
});

export type AssetListRequest = typeof GET.types.RequestOutput;
export type AssetListResponse = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
