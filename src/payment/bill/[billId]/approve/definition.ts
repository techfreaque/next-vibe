/**
 * AP Bill Approve Endpoint Definition
 * POST — advance bill status DRAFT→RECEIVED→APPROVED and post journal entry on APPROVED
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { BillStatus, BillStatusDB, BillStatusOptions } from "../../../enum";
import {
  BillSettlement,
  BillSettlementDB,
  BillSettlementOptions,
} from "./enum";
import { scopedTranslation } from "./i18n";

const BillApproveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.BillApproveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "bill", "[billId]", "approve"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "check-circle" as const,
  tags: ["tags.payment" as const, "tags.bill" as const, "tags.ap" as const],
  allowedRoles: [UserRole.ADMIN, UserRole.CUSTOMER] as const,
  ui: { kind: "action", job: "pay-bills", scope: "company" },

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshBillDocuments } =
          await import("@/finance/document-cache");
        await refreshBillDocuments(data.logger, data.pathParams.billId);
      },
    },
  },

  fields: customWidgetObject({
    render: BillApproveWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      // URL PATH PARAMS
      billId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "post.billId.label" as const,
        description: "post.billId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "billNumber",
      }),

      expectedStatus: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "approvalIntent",
        options: [
          { value: BillStatus.DRAFT, label: "receiveBill" },
          { value: BillStatus.RECEIVED, label: "post.widget.submit" },
          { value: BillStatus.PAID, label: "vatReview.action" },
        ],
        schema: z.enum([
          BillStatus.DRAFT,
          BillStatus.RECEIVED,
          BillStatus.PAID,
        ]),
        hidden: true,
      }),
      approveNow: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "approveNow",
        description: "approveNowHelp",
        hidden: true,
        schema: z.boolean().optional(),
      }),
      useSupplierVat: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "vatReview.useSupplierVat",
        description: "vatReview.help",
        schema: z.boolean().optional(),
      }),
      vatReviewReason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "vatReview.reason",
        schema: z.string().trim().min(3).max(500).optional(),
      }),
      reverseChargeBase: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "reverseCharge.base",
        schema: z.number().positive().optional(),
      }),
      reverseChargeRatePercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "reverseCharge.rate",
        schema: z.number().positive().max(100).optional(),
      }),
      reverseChargeEurBase: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "reverseCharge.eurBase",
        schema: z.number().positive().optional(),
      }),
      reverseChargeTaxDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "reverseCharge.taxDate",
        schema: dateSchema.optional(),
      }),
      confirmNoSupplierDocument: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "supplierDocument.confirmMissing",
        schema: z.boolean().optional(),
      }),
      confirmSeparateBankBill: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "supplierDocument.confirmSeparate",
        schema: z.boolean().optional(),
      }),
      acceptPriceDifference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "threeWayMatch.accept",
        description: "threeWayMatch.acceptHelp",
        schema: z.boolean().optional(),
      }),
      existingBankLineId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "existingBooking.choice",
        description: "existingBooking.choiceHelp",
        hidden: true,
        schema: z.uuid().optional(),
      }),
      // RESPONSE FIELDS
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        enumOptions: BillStatusOptions,
        schema: z.enum(BillStatusDB),
      }),

      journalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.journalEntryId" as const,
        schema: z.uuid().nullable(),
      }),
      settlement: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        enumOptions: BillSettlementOptions,
        schema: z.enum(BillSettlementDB).optional(),
      }),
      usesSupplierVat: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "vatReview.useSupplierVat",
        schema: z.boolean().optional(),
      }),
      existingBooking: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "existingBooking.title",
        schema: z
          .object({
            bankStatementLineId: z.uuid(),
            bookedDate: z.string(),
            amount: z.string(),
            currency: z.string(),
            journalNumbers: z.array(z.string()),
          })
          .nullable()
          .optional(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation.title" as const,
      description: "post.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.network.title" as const,
      description: "post.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.unauthorized.title" as const,
      description: "post.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title" as const,
      description: "post.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.notFound.title" as const,
      description: "post.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title" as const,
      description: "post.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown.title" as const,
      description: "post.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unsavedChanges.title" as const,
      description: "post.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.conflict.title" as const,
      description: "post.errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

  examples: {
    requests: { default: { expectedStatus: BillStatus.RECEIVED } },
    urlPathParams: {
      default: { billId: "456e7890-e89b-12d3-a456-426614174000" },
    },
    responses: {
      default: {
        status: BillStatus.APPROVED,
        journalEntryId: "789e0123-e89b-12d3-a456-426614174000",
        settlement: BillSettlement.LEDGER,
        existingBooking: null,
      },
    },
  },
});

// Direct approval-only callers can omit the expected status. Marking received
// always requires an explicit DRAFT intent.
export type BillApprovalTaxInputs = Omit<
  typeof POST.types.RequestOutput,
  "expectedStatus"
> &
  Partial<Pick<typeof POST.types.RequestOutput, "expectedStatus">>;
export type BillApproveUrlPathParams = typeof POST.types.UrlVariablesOutput;
export type BillApproveResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { POST };
export default endpoints;
