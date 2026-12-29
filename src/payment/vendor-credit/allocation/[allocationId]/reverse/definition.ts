/**
 * Supplier Credit Note: allocationReverse
 * POST: undo an allocation to a bill (bill reopens) or a refund (reversing entry).
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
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
  import("./widget").then((m) => ({
    default: m.VendorCreditAllocationReverseWidget,
  })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "vendor-credit", "allocation", "[allocationId]", "reverse"],
  aliases: ["vendor-credit-allocation-reverse"],
  title: "allocationReverse.title" as const,
  titleShort: "allocationReverse.titleShort" as const,
  description: "allocationReverse.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "rotate-ccw" as const,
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
        await refreshVendorCredit(data.logger, data.responseData.note.id, {
          affectsBills: true,
        });
      },
    },
  },

  fields: customWidgetObject({
    render: WidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      allocationId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.allocationId.label" as const,
        description: "fields.allocationId.description" as const,
        hidden: true,
        schema: z.uuid(),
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
    title: "allocationReverse.success.title" as const,
    description: "allocationReverse.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { allocationId: VENDOR_CREDIT_EXAMPLE_IDS.allocation },
    },
    responses: {
      default: {
        note: {
          id: VENDOR_CREDIT_EXAMPLE_IDS.note,
          status: "enums.status.posted",
          total: 59.5,
          remaining: 59.5,
          journalEntryId: null,
        },
      },
    },
  },
});

export type VendorCreditAllocationReverseResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
