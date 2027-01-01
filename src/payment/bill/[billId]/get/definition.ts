/**
 * AP Bill Get Endpoint Definition
 * GET — retrieve a single bill with all line items
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { LINE_SETTLEMENT_V1 } from "@/tax/line-settlement";

import { BillStatus, BillStatusDB, BillStatusOptions } from "../../../enum";
import { DISCOUNT_MISS_REASONS } from "../../../payment-terms/early-discount";
import { payingRunSchema } from "../../payment-batch/problems";
import { billDuplicatePairSchema } from "../../shared/duplicate-types";
import { ExistingBookingStateDB } from "./enum";
import { scopedTranslation } from "./i18n";

const BillGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.BillGetWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "bill", "[billId]", "get"],
  aliases: ["payment-bill-get"],
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "file-text" as const,
  tags: ["tags.payment" as const, "tags.bill" as const, "tags.ap" as const],
  allowedRoles: [UserRole.ADMIN, UserRole.CUSTOMER],
  ui: {
    kind: "record",
    job: "pay-bills",
    recordOf: "bill",
    scope: "company",
    // Approve and pay move the bill; a dispute shows only while it lasts.
    status: {
      field: "status",
      stages: [
        BillStatus.DRAFT,
        BillStatus.RECEIVED,
        BillStatus.APPROVED,
        BillStatus.PAID,
      ],
    },
  },

  fields: customWidgetObject({
    render: BillGetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      // URL PATH PARAMS
      billId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "get.billId.label" as const,
        description: "get.billId.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "billNumber",
      }),

      // RESPONSE FIELDS
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.id" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.companyId",
        schema: z.string().nullable(),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      original: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.titleShort",
        hidden: true,
        schema: z
          .object({ id: z.uuid(), filename: z.string(), mimeType: z.string() })
          .optional(),
      }),
      automaticReverseCharge: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.reverseCharge",
        schema: z.boolean().optional(),
      }),
      canRecordReverseCharge: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean().optional(),
      }),
      duplicateCandidates: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.titleShort",
        schema: billDuplicatePairSchema.array().optional(),
        hidden: true,
      }),
      hasMoreDuplicates: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.titleShort",
        schema: z.boolean().optional(),
        hidden: true,
      }),
      purchaseOrderId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid().nullable().optional(),
      }),
      possibleBankDuplicate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean().optional(),
      }),
      bankBookedDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.iso.date().optional(),
      }),
      bankSupplierDocument: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.enum(["missing", "linkedAfterPosting"]).optional(),
      }),
      bankVendorId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid().optional(),
      }),
      bankExpenseAccountId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid().optional(),
      }),
      inputVatDeductible: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.inputVat",
        schema: z.boolean().nullish(),
      }),
      reverseCharge: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.reverseCharge",
        schema: z
          .object({
            base: z.number(),
            ratePercent: z.number(),
            amount: z.number(),
            eurBase: z.number().optional(),
            eurAmount: z.number().optional(),
          })
          .nullish(),
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.companyId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      supplierName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.supplierName" as const,
        schema: z.string(),
      }),
      supplierVatNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.supplierVatNumber" as const,
        schema: z.string().nullable(),
      }),
      billNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.billNumber" as const,
        schema: z.string().nullable(),
      }),
      billDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.billDate" as const,
        fieldType: FieldDataType.DATETIME,
        schema: z.coerce.date(),
      }),
      dueDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.dueDate" as const,
        fieldType: FieldDataType.DATETIME,
        schema: z.coerce.date().nullable(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.currency" as const,
        schema: z.string(),
      }),
      lineSettlement: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.literal(LINE_SETTLEMENT_V1).optional(),
      }),
      canEditLines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean().optional(),
      }),
      lineReviewRequired: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean().optional(),
      }),
      taxPending: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean().optional(),
      }),
      /** A bank payment of this bill that is already booked straight to cost. */
      existingBooking: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z
          .object({
            state: z.enum(ExistingBookingStateDB),
            bookedDate: z.string(),
            amount: z.string(),
            currency: z.string(),
            journalNumbers: z.array(z.string()),
            usesSupplierVat: z.boolean().optional(),
            candidates: z.array(
              z.object({
                lineId: z.uuid(),
                bookedDate: z.string(),
                amount: z.string(),
                currency: z.string(),
                counterparty: z.string().nullable(),
              }),
            ),
          })
          .nullable()
          .optional(),
      }),
      taxReviewId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid().optional(),
      }),
      subtotal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.subtotal" as const,
        schema: z.number().nullable(),
      }),
      taxAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.taxAmount" as const,
        schema: z.number().nullable(),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.total" as const,
        schema: z.number(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        enumOptions: BillStatusOptions,
        schema: z.enum(BillStatusDB),
      }),
      awaitingBank: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean().optional(),
      }),
      notes: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.notes" as const,
        schema: z.string().nullable(),
      }),
      journalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.journalEntryId" as const,
        schema: z.uuid().nullable(),
      }),
      approvalJournal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.approvalJournal",
        schema: z.object({ id: z.uuid(), number: z.string() }).optional(),
      }),
      settlementJournal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.settlementJournal",
        schema: z.object({ id: z.uuid(), number: z.string() }).optional(),
      }),
      paymentJournals: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.payments",
        schema: z
          .array(
            z.object({
              id: z.uuid(),
              number: z.string(),
              date: z.coerce.date(),
              reversed: z.boolean(),
              amount: z.number().optional(),
              accounts: z.array(z.string()).optional(),
            }),
          )
          .optional(),
      }),
      paidAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.paidAt" as const,
        fieldType: FieldDataType.DATETIME,
        schema: z.coerce.date().nullable(),
      }),
      amountPaid: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.amountPaid" as const,
        schema: z.number(),
      }),
      openAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.openAmount" as const,
        schema: z.number().nullable(),
      }),
      /** The supplier's early-payment discount: taken, or why it was not. */
      discount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.discount" as const,
        hidden: true,
        schema: z.object({
          taken: z.number(),
          missed: z.enum(DISCOUNT_MISS_REASONS).optional(),
          until: z.string().optional(),
          /** What settles the bill until that day, while the discount is open. */
          offer: z
            .object({
              amount: z.number(),
              discount: z.number(),
              until: z.iso.date(),
            })
            .nullish(),
        }),
      }),
      /** VAT the discount or write-off takes back, where that waits for a document. */
      vatCorrection: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.discount" as const,
        hidden: true,
        schema: z
          .object({
            state: z.enum(["waiting", "booked"]),
            amount: z.number(),
            /** Waiting: the last day. Booked: the day of the entry. */
            day: z.iso.date(),
            documentNumber: z.string().optional(),
          })
          .optional(),
      }),
      /** Still to pay to this supplier over all bills, this one included. */
      supplierOpen: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.supplierOpen" as const,
        hidden: true,
        schema: z.number().optional(),
      }),
      /** The payment run that pays this bill, until it is paid. */
      paymentRun: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.paymentRun" as const,
        hidden: true,
        schema: payingRunSchema.optional(),
      }),
      /** Supplier credit set against this bill (live allocations). */
      amountCredited: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.amountCredited",
        hidden: true,
        schema: z.number(),
      }),
      costSummary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.costSummary",
        hidden: true,
        schema: z
          .object({
            paid: z.number(),
            refunded: z.number(),
            realCost: z.number(),
          })
          .optional(),
      }),
      creditableAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.amountCredited",
        hidden: true,
        schema: z.number().optional(),
      }),
      creditNotes: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.creditNotes",
        hidden: true,
        schema: z.array(
          z.object({
            id: z.uuid(),
            creditNoteNumber: z.string(),
            status: z.string(),
            total: z.number(),
            allocated: z.number(),
            refunded: z.number().optional(),
            remaining: z.number().optional(),
            originalBillId: z.uuid().nullable().optional(),
            currency: z.string().optional(),
          }),
        ),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.createdAt" as const,
        fieldType: FieldDataType.DATETIME,
        schema: z.coerce.date(),
      }),
      updatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.updatedAt" as const,
        fieldType: FieldDataType.DATETIME,
        schema: z.coerce.date(),
      }),
      lines: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID_2_COLUMNS,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.lineId" as const,
              hidden: true,
              schema: z.uuid(),
            }),
            description: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.lineDescription" as const,
              schema: z.string(),
            }),
            expenseCategory: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.expenseCategory",
              schema: z.string().optional(),
            }),
            quantity: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.quantity" as const,
              schema: z.number(),
            }),
            unitPrice: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.unitPrice" as const,
              schema: z.number(),
            }),
            expectedVendorTierUnitPrice: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.expectedVendorTierUnitPrice",
              schema: z.number().optional(),
            }),
            taxRate: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.taxRate" as const,
              schema: z.number(),
            }),
            taxAmount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.lineTaxAmount" as const,
              schema: z.number(),
            }),
            lineTotal: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.lineTotal" as const,
              schema: z.number(),
            }),
          },
        }),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title" as const,
      description: "get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title" as const,
      description: "get.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title" as const,
      description: "get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title" as const,
      description: "get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title" as const,
      description: "get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title" as const,
      description: "get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title" as const,
      description: "get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title" as const,
      description: "get.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title" as const,
      description: "get.errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { billId: "456e7890-e89b-12d3-a456-426614174000" },
    },
    responses: {
      default: {
        id: "456e7890-e89b-12d3-a456-426614174000",
        companyName: "Harbour Ledger & Supply",
        canManage: true,
        companyId: "00000000-0000-4000-8000-000000000001",
        supplierName: "North Harbour Paper & Office Supplies",
        supplierVatNumber: "DE123456789",
        billNumber: "BILL-2042",
        billDate: new Date("2024-01-15T00:00:00.000Z"),
        dueDate: new Date("2024-02-15T00:00:00.000Z"),
        currency: "EUR",
        subtotal: 1000,
        taxAmount: 190,
        total: 1190,
        status: BillStatus.APPROVED,
        notes: null,
        journalEntryId: null,
        paidAt: null,
        amountPaid: 0,
        openAmount: null,
        amountCredited: 0,
        discount: { taken: 0 },
        creditNotes: [],
        createdAt: new Date("2024-01-15T00:00:00.000Z"),
        updatedAt: new Date("2024-01-15T00:00:00.000Z"),
        lines: [
          {
            id: "789e0123-e89b-12d3-a456-426614174000",
            description: "Software licenses Q1",
            quantity: 1,
            unitPrice: 1000,
            taxRate: 0.19,
            taxAmount: 190,
            lineTotal: 1190,
          },
        ],
      },
    },
  },
});

export type BillGetUrlPathParams = typeof GET.types.UrlVariablesOutput;
export type BillGetResponseOutput = typeof GET.types.ResponseOutput;

const endpoints = { GET };
export default endpoints;
