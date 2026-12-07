/**
 * Supplier Credit Note: update
 * PATCH: change number, date, VAT number or reason of a draft credit note.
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
  import("./widget").then((m) => ({ default: m.VendorCreditUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["payment", "vendor-credit", "[creditNoteId]", "update"],
  aliases: ["vendor-credit-update"],
  title: "update.title" as const,
  titleShort: "update.titleShort" as const,
  description: "update.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "pencil" as const,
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
          (await import("../../list/definition")).default.GET,
        labelField: "creditNoteNumber",
      }),
      creditNoteNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.creditNoteNumber.label" as const,
        description: "fields.creditNoteNumber.description" as const,
        placeholder: "fields.creditNoteNumber.placeholder" as const,
        schema: z.string().trim().min(1).max(80).optional(),
      }),
      issueDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.issueDate.label" as const,
        description: "fields.issueDate.description" as const,
        schema: accountingDateSchema.optional(),
      }),
      supplierVatNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.supplierVatNumber.label" as const,
        description: "fields.supplierVatNumber.description" as const,
        placeholder: "fields.supplierVatNumber.placeholder" as const,
        schema: z.string().trim().max(40).optional(),
      }),
      reason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.reason.label" as const,
        description: "fields.reason.description" as const,
        placeholder: "fields.reason.placeholder" as const,
        schema: z.string().trim().max(2000).optional(),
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
    title: "update.success.title" as const,
    description: "update.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { creditNoteId: VENDOR_CREDIT_EXAMPLE_IDS.note },
    },
    requests: {
      default: {
        creditNoteNumber: "CN-2026-014A",
        reason: "Corrected supplier number",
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

export type VendorCreditUpdateResponseOutput =
  typeof PATCH.types.ResponseOutput;
export type VendorCreditUpdateRequestOutput = typeof PATCH.types.RequestOutput;

const definitions = { PATCH } as const;
export default definitions;
