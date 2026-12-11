/**
 * Landed costs: freight and duty added onto received lots, and the lots that
 * can still take a cost.
 */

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
  EXAMPLE_COMPANY_ID,
  EXAMPLE_ENTRY_ID,
  EXAMPLE_LANDED_ID,
  EXAMPLE_LOT_ID,
  landedCostErrorTypes,
  landedCostRoles,
  landedCostRowSchema,
  openLotSchema,
} from "./definition-shared";
import { LandedCostMethod } from "./enum";
import { scopedTranslation } from "./i18n";

const LandedCostsWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LandedCostsWidget })),
);

export const LANDED_COSTS_ALIAS = "inventory-landed-costs" as const;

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
  ui: { kind: "collection", job: "operations", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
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
      rows: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.allocations" as const,
        schema: z.array(landedCostRowSchema),
      }),
      lots: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lots" as const,
        schema: z.array(openLotSchema),
      }),
    },
  }),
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
        rows: [
          {
            id: EXAMPLE_LANDED_ID,
            reference: "FR-2026-044",
            billNumber: "FR-2026-044",
            supplierName: "Fast Freight s.r.o.",
            method: LandedCostMethod.VALUE,
            allocationDate: "2026-12-11",
            currency: "EUR",
            amount: "120.00",
            inventoryAmount: "90.00",
            cogsAmount: "30.00",
            lots: 2,
            journalEntryId: EXAMPLE_ENTRY_ID,
            skipReason: null,
          },
        ],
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
