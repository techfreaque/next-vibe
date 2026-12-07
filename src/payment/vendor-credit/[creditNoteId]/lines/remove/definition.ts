/**
 * Supplier Credit Note: lineRemove
 * POST: remove a line from a draft credit note.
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
  import("./widget").then((m) => ({ default: m.VendorCreditLineRemoveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "vendor-credit", "[creditNoteId]", "lines", "remove"],
  aliases: ["vendor-credit-line-remove"],
  title: "lineRemove.title" as const,
  titleShort: "lineRemove.titleShort" as const,
  description: "lineRemove.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "trash" as const,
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
      lineId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.lineId.label" as const,
        description: "fields.lineId.description" as const,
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
    title: "lineRemove.success.title" as const,
    description: "lineRemove.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { creditNoteId: VENDOR_CREDIT_EXAMPLE_IDS.note },
    },
    requests: { default: { lineId: VENDOR_CREDIT_EXAMPLE_IDS.line } },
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

export type VendorCreditLineRemoveResponseOutput =
  typeof POST.types.ResponseOutput;
export type VendorCreditLineRemoveRequestOutput =
  typeof POST.types.RequestOutput;

const definitions = { POST } as const;
export default definitions;
