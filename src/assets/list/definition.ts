import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { collectionAmountSchema } from "next-vibe/unified-ui/templates/collection/model";
import { z } from "zod";

import assetCommission from "../[assetId]/commission/definition";
import assetDetail from "../[assetId]/definition";
import assetRetire from "../[assetId]/retire/definition";
import {
  assetCompanyField,
  assetErrorTypes,
  assetRoles,
  assetStatusField,
  assetTextInput,
  assetTextOutput,
  exampleCompanyId,
} from "../endpoint-fields";
import { AssetStatus, AssetStatusDB, AssetStatusOptions } from "../enum";
import { scopedTranslation } from "../i18n";
import { assetDateSchema, assetIdSchema } from "../schema";
import { ASSETS_LIST_ALIAS } from "./layout";

const widget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetListWidget })),
);

const AssetListControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetListControls })),
);

const dashboard = dashboardFields(scopedTranslation, {
  period: "fields.acquiredOn",
});

const fields = customWidgetObject({
  render: widget,
  usage: { request: "data", response: true },
  children: {
    ...dashboard,
    view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
    ...senseSourceRequestFields(scopedTranslation, {
      range: "fields.acquiredOn",
      figures: "fields.acquisitionCost",
    }),
    acquisitionCostByCurrency: senseFigureField(scopedTranslation, "records", {
      label: "figureNames.acquisitionCostByCurrency",
    }),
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
          revision: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.revision",
            hidden: true,
            schema: z.number().int(),
          }),
        },
      }),
    }),
    costWindow: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z
        .object({ from: z.coerce.date(), to: z.coerce.date() })
        .optional(),
    }),
    costTotals: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.acquisitionCost",
      hidden: true,
      schema: z.array(collectionAmountSchema),
    }),
    statusCounts: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.status",
      hidden: true,
      schema: z.record(z.string(), z.number()),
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
  aliases: [ASSETS_LIST_ALIAS],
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
    view: {
      controls: AssetListControls,
      rows: "assets",
      identity: "id",
      title: "name",
      presentation: {
        priority: ["acquisitionCost", "status", "inventoryNumber", "location"],
      },
      columns: [
        "inventoryNumber",
        "name",
        "acquiredOn",
        "location",
        "responsiblePerson",
        "acquisitionCost",
        "status",
      ],
      filters: ["search", "status"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: { field: "status", filter: "status", counts: "statusCounts" },
      sums: [
        { field: "acquisitionCost", currency: "currency", selectionOnly: true },
      ],
      calendar: { field: "acquiredOn", basis: "date" },
      savable: ["status"],
      presets: [
        {
          id: "in-service",
          title: "status.commissioned",
          request: { status: AssetStatus.COMMISSIONED },
        },
        {
          id: "not-in-service",
          title: "status.acquired",
          request: { status: AssetStatus.ACQUIRED },
        },
        {
          id: "retired",
          title: "status.retired",
          request: { status: AssetStatus.RETIRED },
        },
      ],
      empty: { title: "list.empty", hint: "list.emptyHint" },
      open: resourceViewRef(fields, "assets", assetDetail.GET, {
        data: { companyId: "companyId" },
        urlPathParams: { assetId: "id" },
      }),
      actions: [
        // Placing in service starts depreciation: dates and useful life asked.
        resourceViewRef(
          fields,
          "assets",
          assetCommission.POST,
          {
            data: { companyId: "companyId", revision: "revision" },
            urlPathParams: { assetId: "id" },
          },
          {
            ask: [
              "commissionedOn",
              "depreciationStartOn",
              "usefulLifeMonths",
              "residualValue",
            ],
            placement: "button",
            when: { field: "status", in: [AssetStatus.ACQUIRED] },
          },
        ),
        // Disposal ends depreciation: date and reason asked.
        resourceViewRef(
          fields,
          "assets",
          assetRetire.POST,
          {
            data: { companyId: "companyId", revision: "revision" },
            urlPathParams: { assetId: "id" },
          },
          {
            ask: ["retiredOn", "retirementReason"],
            when: {
              field: "status",
              in: [AssetStatus.ACQUIRED, AssetStatus.COMMISSIONED],
            },
          },
        ),
      ],
    },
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
        costTotals: [],
        statusCounts: {},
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
