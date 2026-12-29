/**
 * Supplier Credit Note: lineAdd
 * POST: add a line to a draft credit note (bill line or free line).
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

import {
  VENDOR_CREDIT_EXAMPLE_IDS,
  vendorCreditAllowedRoles,
  vendorCreditErrorTypes,
} from "../../../definition-shared";
import { VendorCreditStatusDB, VendorCreditStatusOptions } from "../../../enum";
import { scopedTranslation } from "../../../i18n";

const WidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorCreditLineAddWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "vendor-credit", "[creditNoteId]", "lines", "add"],
  aliases: ["vendor-credit-line-add"],
  title: "lineAdd.title" as const,
  titleShort: "lineAdd.titleShort" as const,
  description: "lineAdd.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "plus" as const,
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
        const { refreshVendorCredit } = await import("../../../cache");
        await refreshVendorCredit(data.logger, data.responseData.note.id);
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
          (await import("../../../list/definition")).default.GET,
        labelField: "creditNoteNumber",
      }),
      originalBillLineId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.originalBillLineId.label" as const,
        description: "fields.originalBillLineId.description" as const,
        schema: z.uuid().optional(),
      }),
      description: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.description.label" as const,
        description: "fields.description.description" as const,
        placeholder: "fields.description.placeholder" as const,
        schema: z.string().trim().min(1).max(500).optional(),
      }),
      accountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
        label: "fields.accountId.label" as const,
        description: "fields.accountId.description" as const,
        placeholder: "fields.accountId.placeholder" as const,
        schema: z.uuid().optional(),
      }),
      quantity: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.quantity.label" as const,
        description: "fields.quantity.description" as const,
        schema: z.number().min(0.0001).max(99_999_999),
      }),
      unitPrice: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.unitPrice.label" as const,
        description: "fields.unitPrice.description" as const,
        schema: z.number().nonnegative().max(99_999_999).optional(),
      }),
      taxRate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent",
        label: "fields.taxRate.label" as const,
        description: "fields.taxRate.description" as const,
        schema: z.number().min(0).max(1).optional(),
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
    title: "lineAdd.success.title" as const,
    description: "lineAdd.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { creditNoteId: VENDOR_CREDIT_EXAMPLE_IDS.note },
    },
    requests: {
      default: {
        description: "Volume rebate Q4",
        accountId: VENDOR_CREDIT_EXAMPLE_IDS.account,
        quantity: 1,
        unitPrice: 20,
        taxRate: 0.19,
      },
    },
    responses: {
      default: {
        note: {
          id: VENDOR_CREDIT_EXAMPLE_IDS.note,
          status: "enums.status.draft",
          total: 59.5,
          remaining: 0,
          journalEntryId: null,
        },
      },
    },
  },
});

export type VendorCreditLineAddResponseOutput =
  typeof POST.types.ResponseOutput;
export type VendorCreditLineAddRequestOutput = typeof POST.types.RequestOutput;

const definitions = { POST } as const;
export default definitions;
