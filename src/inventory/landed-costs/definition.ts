/**
 * Landed costs: freight and duty added onto received lots, and the lots that
 * can still take a cost.
 */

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

import record from "./[landedCostId]/definition";
import {
  EXAMPLE_COMPANY_ID,
  EXAMPLE_LOT_ID,
  landedCostErrorTypes,
  landedCostExample,
  landedCostRoles,
  landedCostRowFields,
  openLotSchema,
} from "./definition-shared";
import { scopedTranslation } from "./i18n";

const LandedCostsWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LandedCostsWidget })),
);

const LandedCostsControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LandedCostsControls })),
);

export const LANDED_COSTS_ALIAS = "inventory-landed-costs" as const;

const fields = customWidgetObject({
  render: LandedCostsWidgetLazy,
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

    currency: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.currency" as const,
      schema: z.string(),
    }),
    canManage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "list.search",
      includeInCacheKey: true,
      schema: z.string().trim().max(120).optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "list.page",
      includeInCacheKey: true,
      schema: z.coerce.number().int().min(1).max(10_000_000).optional(),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "list.pageSize",
      includeInCacheKey: true,
      schema: z.coerce.number().int().min(1).max(200).optional(),
    }),
    appliedPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number().int().positive(),
    }),
    appliedPageSize: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number().int().positive(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number().int().nonnegative(),
    }),
    rows: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: landedCostRowFields,
      }),
    }),
    lots: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.lots" as const,
      schema: z.array(openLotSchema),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["inventory", "landed-costs"],
  aliases: [LANDED_COSTS_ALIAS, "landed-costs"],
  allowedRoles: landedCostRoles,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "inventory",
  subCategory: "Inventory: Stock",
  icon: "package-plus" as const,
  tags: ["tags.inventory" as const, "tags.landedCost" as const],
  ui: {
    kind: "collection",
    job: "operations",
    scope: "company",
    recordOf: "inventory-landed-cost",
    view: {
      rows: "rows",
      identity: "id",
      title: "reference",
      presentation: {
        reference: "supplierName",
        priority: ["amount", "allocationDate", "journalEntryId"],
      },
      columns: [
        "reference",
        "allocationDate",
        "supplierName",
        "method",
        "lots",
        "amount",
        "inventoryAmount",
        "cogsAmount",
        "journalEntryId",
      ],
      money: [
        { field: "amount", currency: "currency" },
        { field: "inventoryAmount", currency: "currency" },
        { field: "cogsAmount", currency: "currency" },
      ],
      filters: ["search"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
        appliedPage: "appliedPage",
        appliedPageSize: "appliedPageSize",
      },
      company: { request: "companyId" },
      create: false,
      empty: { title: "list.empty", hint: "list.emptyMessage" },
      controls: LandedCostsControls,
      open: resourceViewRef(fields, "rows", record.GET, {
        urlPathParams: { landedCostId: "id" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
  errorTypes: landedCostErrorTypes,
  successTypes: {
    title: "list.success" as const,
    description: "list.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        currency: "EUR",
        canManage: true,
        total: 1,
        appliedPage: 1,
        appliedPageSize: 200,
        rows: [landedCostExample],
        lots: [
          {
            lotId: EXAMPLE_LOT_ID,
            lotNumber: "LOT-2026-001",
            productName: "Office chair",
            warehouseName: "Main warehouse",
            receivedAt: "2026-12-02",
            receivedQty: 40,
            onHandQty: 30,
            unitCost: "52.2500",
            sourceReference: "GR-2026-0012",
            landedSoFar: "90.00",
          },
        ],
      },
    },
  },
});

export type LandedCostsRequest = typeof GET.types.RequestOutput;
export type LandedCostsResponse = typeof GET.types.ResponseOutput;

export default { GET };
