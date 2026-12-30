/**
 * Supplier Credit Note: refund
 * POST: book the supplier's cash refund of remaining credit (Dr bank / Cr payables).
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import {
  VENDOR_CREDIT_EXAMPLE_IDS,
  vendorCreditAllowedRoles,
  vendorCreditErrorTypes,
} from "../../definition-shared";
import { VendorCreditStatusDB, VendorCreditStatusOptions } from "../../enum";
import { scopedTranslation } from "../../i18n";

const WidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorCreditRefundWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "vendor-credit", "[creditNoteId]", "refund"],
  aliases: ["vendor-credit-refund"],
  title: "refund.title" as const,
  titleShort: "refund.titleShort" as const,
  description: "refund.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "banknote" as const,
  tags: ["tags.vendorCredit" as const, "tags.ap" as const],
  allowedRoles: vendorCreditAllowedRoles,
  ui: {
    kind: "action",
    job: "pay-bills",
    recordOf: "vendor-credit-note",
    scope: "company",
  },

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshVendorCredit } = await import("../../cache");
        await refreshVendorCredit(data.logger, data.responseData.note.id, {
          affectsBills: true,
        });
      },
    },
  },

  fields: customWidgetObject({
    render: WidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      creditNoteId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.creditNoteId.label" as const,
        description: "fields.creditNoteId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "creditNoteNumber",
      }),
      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.amount.label" as const,
        description: "fields.amount.description" as const,
        schema: z.number().positive().max(99_999_999).optional(),
      }),
      accountNodeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
        label: "fields.accountNodeId.label" as const,
        description: "fields.accountNodeId.description" as const,
        placeholder: "fields.accountNodeId.placeholder" as const,
        schema: z.uuid().optional(),
      }),
      refundDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.refundDate.label" as const,
        description: "fields.refundDate.description" as const,
        schema: accountingDateSchema.optional(),
      }),

      reference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "refund.widget.reference" as const,
        schema: z.string().trim().max(140).optional(),
      }),

      note: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.id" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "response.status" as const,
            enumOptions: VendorCreditStatusOptions,
            schema: z.enum(VendorCreditStatusDB),
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.total" as const,
            schema: z.number(),
          }),
          remaining: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.remaining" as const,
            schema: z.number(),
          }),
          journalEntryId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.journalEntryNumber" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
        },
      }),
    },
  }),

  errorTypes: vendorCreditErrorTypes,

  successTypes: {
    title: "refund.success.title" as const,
    description: "refund.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { creditNoteId: VENDOR_CREDIT_EXAMPLE_IDS.note },
    },
    requests: { default: { amount: 10 } },
    responses: {
      default: {
        note: {
          id: VENDOR_CREDIT_EXAMPLE_IDS.note,
          status: "enums.status.posted",
          total: 59.5,
          remaining: 0,
          journalEntryId: VENDOR_CREDIT_EXAMPLE_IDS.entry,
        },
      },
    },
  },
});

export type VendorCreditRefundResponseOutput = typeof POST.types.ResponseOutput;
export type VendorCreditRefundRequestOutput = typeof POST.types.RequestOutput;

const definitions = { POST } as const;
export default definitions;
