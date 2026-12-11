/**
 * Add a freight, duty or other purchase cost onto received lots.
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
  landedCostLineSchema,
  landedCostRoles,
} from "../definition-shared";
import {
  LandedCostMethod,
  LandedCostMethodDB,
  LandedCostMethodOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";

const LandedCostAllocateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LandedCostAllocateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["inventory", "landed-costs", "allocate"],
  aliases: ["inventory-landed-cost-allocate", "landed-cost-allocate"],
  allowedRoles: landedCostRoles,
  title: "allocate.title" as const,
  titleShort: "allocate.titleShort" as const,
  description: "allocate.description" as const,
  category: "inventory",
  subCategory: "Inventory: Stock",
  icon: "package-plus" as const,
  tags: ["tags.inventory" as const, "tags.landedCost" as const],
  ui: { kind: "action", job: "operations", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../definition"),
        ]);
        await apiClient.refetchEndpointVariants(listDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: LandedCostAllocateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      billId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.billId" as const,
        description: "fields.billIdHint" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/payment/bill/list/definition")).default.GET,
        labelField: "billNumber",
      }),
      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.amount" as const,
        description: "fields.amountHint" as const,
        schema: z.number().positive().max(999_999_999_999).optional(),
      }),
      method: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.method" as const,
        description: "fields.methodHint" as const,
        options: LandedCostMethodOptions,
        schema: z.enum(LandedCostMethodDB).default(LandedCostMethod.VALUE),
      }),
      receipt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.receipt" as const,
        description: "fields.receiptHint" as const,
        schema: z.string().trim().max(120).optional(),
      }),
      lots: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.lotsInput" as const,
        description: "fields.lotsInputHint" as const,
        placeholder: "fields.lotsPlaceholder" as const,
        schema: z.string().trim().max(5000).optional(),
      }),
      counterAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.counterAccountId" as const,
        description: "fields.counterAccountIdHint" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
      reference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.reference" as const,
        description: "fields.referenceHint" as const,
        schema: z.string().trim().max(120).optional(),
      }),
      date: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.date" as const,
        description: "fields.dateHint" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: z.iso.date().optional(),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.note" as const,
        schema: z.string().trim().max(1000).optional(),
      }),
      preview: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.preview" as const,
        description: "fields.previewHint" as const,
        schema: z.boolean().default(true),
      }),

      landedCostId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      referenceOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.reference" as const,
        schema: z.string(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.amount" as const,
        schema: z.string(),
      }),
      inventoryAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.inventoryAmount" as const,
        schema: z.string(),
      }),
      cogsAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.cogsAmount" as const,
        schema: z.string(),
      }),
      counterAccountName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.counterAccountId" as const,
        schema: z.string(),
      }),
      journalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.journalEntry" as const,
        schema: z.uuid().nullable(),
      }),
      skipReason: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.skipReason" as const,
        schema: z.string().nullable(),
      }),
      lines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lots" as const,
        schema: z.array(landedCostLineSchema),
      }),
    },
  }),
  errorTypes: landedCostErrorTypes,
  successTypes: {
    title: "allocate.success" as const,
    description: "allocate.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        amount: 120,
        method: LandedCostMethod.VALUE,
        receipt: "GR-2026-0012",
        preview: false,
      },
    },
    responses: {
      default: {
        landedCostId: EXAMPLE_LANDED_ID,
        referenceOut: "FR-2026-044",
        currency: "EUR",
        total: "120.00",
        inventoryAmount: "90.00",
        cogsAmount: "30.00",
        counterAccountName: "504 Freight in",
        journalEntryId: EXAMPLE_ENTRY_ID,
        skipReason: null,
        lines: [
          {
            lotId: EXAMPLE_LOT_ID,
            lotNumber: "LOT-2026-001",
            productName: "Office chair",
            receivedQty: 40,
            onHandQty: 30,
            basis: 2000,
            amount: "120.00",
            inventoryAmount: "90.00",
            cogsAmount: "30.00",
            unitCostBefore: "50.0000",
            unitCostAfter: "53.0000",
          },
        ],
      },
    },
  },
});

export type LandedCostAllocateRequest = typeof POST.types.RequestOutput;
export type LandedCostAllocateResponse = typeof POST.types.ResponseOutput;

export default { POST };
