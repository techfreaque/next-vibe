/**
 * Supplier Credit Note Get
 * GET: one credit note with its lines, allocations and journal links.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  VENDOR_CREDIT_EXAMPLE_IDS,
  vendorCreditAllowedRoles,
  vendorCreditErrorTypes,
} from "../../definition-shared";
import {
  VendorCreditAllocationKindDB,
  VendorCreditStatusDB,
  VendorCreditStatusOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";

const GetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorCreditGetWidget })),
);

const lineSchema = z.object({
  id: z.uuid(),
  originalBillLineId: z.uuid().nullable(),
  description: z.string(),
  accountId: z.uuid().nullable(),
  accountName: z.string().nullable(),
  productId: z.uuid().nullable(),
  quantity: z.number(),
  unitPrice: z.number(),
  taxRate: z.number(),
  taxAmount: z.number(),
  lineTotal: z.number(),
});

const allocationSchema = z.object({
  id: z.uuid(),
  kind: z.enum(VendorCreditAllocationKindDB),
  billId: z.uuid().nullable(),
  billNumber: z.string().nullable(),
  amount: z.number(),
  journalEntryId: z.uuid().nullable(),
  allocatedAt: dateSchema,
  reversedAt: dateSchema.nullable(),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "vendor-credit", "[creditNoteId]", "get"],
  aliases: ["vendor-credit-get"],
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "receipt" as const,
  tags: ["tags.vendorCredit" as const, "tags.ap" as const],
  allowedRoles: vendorCreditAllowedRoles,
  ui: {
    kind: "record",
    job: "pay-bills",
    recordOf: "vendor-credit-note",
    scope: "company",
  },

  fields: customWidgetObject({
    render: GetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      creditNoteId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.creditNoteId.label" as const,
        description: "fields.creditNoteId.description" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "creditNoteNumber",
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.id" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId.label" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      creditNoteNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.creditNoteNumber" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        label: "response.status" as const,
        enumOptions: VendorCreditStatusOptions,
        schema: z.enum(VendorCreditStatusDB),
      }),
      supplierName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.supplierName" as const,
        schema: z.string(),
      }),
      supplierVatNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.supplierVatNumber" as const,
        schema: z.string().nullable(),
      }),
      vendorId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vendorId.label" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      originalBillId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.originalBillId.label" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      originalBillOpen: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.originalBillOpen" as const,
        schema: z.number().nullable(),
      }),
      originalBillCost: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "get.widget.actualCost" as const,
        schema: z.number().optional(),
      }),
      originalBillNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.originalBillNumber" as const,
        schema: z.string().nullable(),
      }),
      issueDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.DATE,
        label: "response.issueDate" as const,
        schema: dateSchema,
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.currency" as const,
        schema: z.string(),
      }),
      subtotal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.subtotal" as const,
        schema: z.number(),
      }),
      taxAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.taxAmount" as const,
        schema: z.number(),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.total" as const,
        schema: z.number(),
      }),
      allocated: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.allocated" as const,
        schema: z.number(),
      }),
      remaining: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.remaining" as const,
        schema: z.number(),
      }),
      reason: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.reason" as const,
        schema: z.string().nullable(),
      }),
      journalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.journalEntryNumber" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      journalEntryNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.journalEntryNumber" as const,
        schema: z.string().nullable(),
      }),
      postedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.postedAt" as const,
        schema: dateSchema.nullable(),
      }),
      voidedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.voidedAt" as const,
        schema: dateSchema.nullable(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canWrite" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      hasStockedLines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.widget.stockHint" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      lines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.widget.tabLines" as const,
        schema: z.array(lineSchema),
      }),
      allocations: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.widget.tabAllocations" as const,
        schema: z.array(allocationSchema),
      }),
    },
  }),

  errorTypes: vendorCreditErrorTypes,

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { creditNoteId: VENDOR_CREDIT_EXAMPLE_IDS.note },
    },
    responses: {
      default: {
        id: VENDOR_CREDIT_EXAMPLE_IDS.note,
        companyId: VENDOR_CREDIT_EXAMPLE_IDS.company,
        creditNoteNumber: "CN-2026-014",
        status: "enums.status.posted",
        supplierName: "Office Supplies Ltd",
        supplierVatNumber: "DE123456789",
        vendorId: VENDOR_CREDIT_EXAMPLE_IDS.vendor,
        originalBillId: VENDOR_CREDIT_EXAMPLE_IDS.bill,
        originalBillNumber: "INV-7781",
        originalBillOpen: 59.5,
        issueDate: new Date("2026-12-07T00:00:00.000Z"),
        currency: "EUR",
        subtotal: 50,
        taxAmount: 9.5,
        total: 59.5,
        allocated: 59.5,
        remaining: 0,
        reason: "1 chair returned damaged",
        journalEntryId: VENDOR_CREDIT_EXAMPLE_IDS.entry,
        journalEntryNumber: "JE-2026-0142",
        postedAt: new Date("2026-12-07T10:00:00.000Z"),
        voidedAt: null,
        canWrite: true,
        hasStockedLines: false,
        lines: [
          {
            id: VENDOR_CREDIT_EXAMPLE_IDS.line,
            originalBillLineId: VENDOR_CREDIT_EXAMPLE_IDS.billLine,
            description: "Office chair",
            accountId: null,
            accountName: null,
            productId: null,
            quantity: 1,
            unitPrice: 50,
            taxRate: 0.19,
            taxAmount: 9.5,
            lineTotal: 59.5,
          },
        ],
        allocations: [
          {
            id: VENDOR_CREDIT_EXAMPLE_IDS.allocation,
            kind: "enums.allocationKind.bill",
            billId: VENDOR_CREDIT_EXAMPLE_IDS.bill,
            billNumber: "INV-7781",
            amount: 59.5,
            journalEntryId: null,
            allocatedAt: new Date("2026-12-07T10:00:00.000Z"),
            reversedAt: null,
          },
        ],
      },
    },
  },
});

export type VendorCreditGetResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
