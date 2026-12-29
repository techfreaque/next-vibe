/**
 * Supplier Credit Note: void
 * POST: void a credit note without live allocations; a posted note gets a reversing entry.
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  VENDOR_CREDIT_EXAMPLE_IDS,
  vendorCreditAllowedRoles,
  vendorCreditErrorTypes,
} from "../../definition-shared";
import { VendorCreditStatusDB, VendorCreditStatusOptions } from "../../enum";
import { scopedTranslation } from "../../i18n";

const WidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorCreditVoidWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "vendor-credit", "[creditNoteId]", "void"],
  aliases: ["vendor-credit-void"],
  title: "void.title" as const,
  titleShort: "void.titleShort" as const,
  description: "void.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "x-circle" as const,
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
    usage: { request: "urlPathParams", response: true },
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
    title: "void.success.title" as const,
    description: "void.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { creditNoteId: VENDOR_CREDIT_EXAMPLE_IDS.note },
    },
    responses: {
      default: {
        note: {
          id: VENDOR_CREDIT_EXAMPLE_IDS.note,
          status: "enums.status.voided",
          total: 59.5,
          remaining: 0,
          journalEntryId: VENDOR_CREDIT_EXAMPLE_IDS.entry,
        },
      },
    },
  },
});

export type VendorCreditVoidResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
