/**
 * Apply Supplier Advance Endpoint
 * GET: open amount of the bill and the advance its supplier still holds.
 * POST: settle the bill (fully or in part) from that advance.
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

import { settlementRequestKeySchema } from "@/payment/settlement-key";

import { BillStatus, BillStatusDB, BillStatusOptions } from "../../../enum";
import { scopedTranslation } from "./i18n";

const BillAdvanceGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.BillAdvanceGetWidget })),
);

const BillApplyAdvanceWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.BillApplyAdvanceWidget })),
);

const errorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title" as const,
    description: "errors.validation.description" as const,
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title" as const,
    description: "errors.network.description" as const,
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title" as const,
    description: "errors.unauthorized.description" as const,
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title" as const,
    description: "errors.forbidden.description" as const,
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title" as const,
    description: "errors.notFound.description" as const,
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title" as const,
    description: "errors.server.description" as const,
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title" as const,
    description: "errors.unknown.description" as const,
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title" as const,
    description: "errors.unsavedChanges.description" as const,
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title" as const,
    description: "errors.conflict.description" as const,
  },
} as const;

const exampleBillId = "456e7890-e89b-12d3-a456-426614174001";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "bill", "[billId]", "apply-advance"],
  aliases: ["bill-advance"],
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "wallet" as const,
  tags: ["tags.payment" as const, "tags.bill" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  fields: customWidgetObject({
    render: BillAdvanceGetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      billId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "billId.label" as const,
        description: "billId.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "billNumber",
      }),

      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.currency" as const,
        schema: z.string(),
      }),
      openAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.openAmount" as const,
        schema: z.number(),
      }),
      availableAdvance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.availableAdvance" as const,
        schema: z.number(),
      }),
      hasSupplier: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.hasSupplier" as const,
        schema: z.boolean(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        enumOptions: BillStatusOptions,
        schema: z.enum(BillStatusDB),
      }),
    },
  }),

  errorTypes,

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { billId: exampleBillId } },
    responses: {
      default: {
        currency: "EUR",
        openAmount: 50,
        availableAdvance: 10,
        hasSupplier: true,
        status: BillStatus.APPROVED,
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "bill", "[billId]", "apply-advance"],
  aliases: ["bill-apply-advance"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "wallet" as const,
  tags: ["tags.payment" as const, "tags.bill" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshBillDocuments } =
          await import("@/finance/document-cache");
        await refreshBillDocuments(data.logger, data.pathParams.billId);
        const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
        await apiClient.refetchEndpoint(GET, data.logger, {
          urlPathParams: { billId: data.pathParams.billId },
        });
      },
    },
  },

  fields: customWidgetObject({
    render: BillApplyAdvanceWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      billId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "billId.label" as const,
        description: "billId.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "billNumber",
      }),

      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "amount.label" as const,
        description: "amount.description" as const,
        placeholder: "amount.placeholder" as const,
        columns: 6,
        schema: z.coerce.number().positive().optional(),
      }),

      appliedAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATETIME,
        label: "appliedAt.label" as const,
        description: "appliedAt.description" as const,
        columns: 6,
        schema: dateSchema.optional(),
      }),

      requestKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "requestKey.label" as const,
        description: "requestKey.description" as const,
        hidden: true,
        schema: settlementRequestKeySchema.optional(),
      }),

      appliedAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.appliedAmount" as const,
        schema: z.number(),
      }),
      openAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.openAmount" as const,
        schema: z.number(),
      }),
      availableAdvance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.availableAdvance" as const,
        schema: z.number(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        enumOptions: BillStatusOptions,
        schema: z.enum(BillStatusDB),
      }),
    },
  }),

  errorTypes,

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { billId: exampleBillId },
      partial: { billId: exampleBillId },
    },
    requests: {
      default: {},
      partial: { amount: 5 },
    },
    responses: {
      default: {
        appliedAmount: 10,
        openAmount: 40,
        availableAdvance: 0,
        status: BillStatus.APPROVED,
      },
      partial: {
        appliedAmount: 5,
        openAmount: 45,
        availableAdvance: 5,
        status: BillStatus.APPROVED,
      },
    },
  },
});

export type BillAdvanceGetUrlPathParams = typeof GET.types.UrlVariablesOutput;
export type BillAdvanceGetResponseOutput = typeof GET.types.ResponseOutput;
export type BillApplyAdvanceUrlPathParams =
  typeof POST.types.UrlVariablesOutput;
export type BillApplyAdvanceRequestOutput = typeof POST.types.RequestOutput;
export type BillApplyAdvanceResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { GET, POST };
export default endpoints;
