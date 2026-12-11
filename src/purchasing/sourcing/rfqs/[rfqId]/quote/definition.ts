import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  EXAMPLE_LINE_ID,
  EXAMPLE_RFQ_ID,
  EXAMPLE_VENDOR_ID,
  priceSchema,
  sourcingDateSchema,
  sourcingErrorTypes,
  sourcingRoles,
  vendorPickerEndpoint,
} from "../../../definition-shared";
import { RfqVendorStatus, RfqVendorStatusDB } from "../../../enum";
import { scopedTranslation } from "../../../i18n";

const RfqQuoteWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RfqQuoteWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["purchasing", "sourcing", "rfqs", "[rfqId]", "quote"],
  aliases: ["purchasing-rfq-quote"],
  allowedRoles: sourcingRoles,
  title: "rfqs.quote.title" as const,
  titleShort: "rfqs.quote.titleShort" as const,
  description: "rfqs.quote.description" as const,
  category: "purchasing",
  icon: "receipt" as const,
  tags: ["tags.purchasing" as const, "tags.rfqs" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refetchRfqViews } = await import("../refetch");
        await refetchRfqViews(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: RfqQuoteWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      rfqId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.rfqNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      vendorId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.vendor" as const,
        description: "fields.quoteVendorHint" as const,
        schema: z.uuid(),
        listEndpoint: vendorPickerEndpoint,
        labelField: "name",
      }),
      declined: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.declined" as const,
        description: "fields.declinedHint" as const,
        schema: z.boolean().optional(),
      }),
      validUntil: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.validUntil" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: sourcingDateSchema.optional(),
      }),
      leadTimeDays: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.leadTimeDays" as const,
        description: "fields.leadTimeHint" as const,
        schema: z.number().int().min(0).max(3650).optional(),
      }),
      prices: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "fields.prices" as const,
        description: "fields.pricesHint" as const,
        schema: z
          .array(
            z.object({
              rfqLineId: z.uuid(),
              unitPrice: priceSchema.optional(),
            }),
          )
          .max(500)
          .optional(),
      }),
      notes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.quoteNotes" as const,
        schema: z.string().trim().max(2000).optional(),
      }),

      vendorName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vendor" as const,
        schema: z.string(),
      }),
      statusOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(RfqVendorStatusDB),
      }),
      quoteTotal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.quoteTotal" as const,
        schema: z.string().nullable(),
      }),
      quotedLines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.quotedLines" as const,
        schema: z.number().int().nonnegative(),
      }),
      totalLines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.number().int().nonnegative(),
      }),
      revision: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.revision" as const,
        schema: z.number().int(),
      }),
    },
  }),
  errorTypes: sourcingErrorTypes,
  successTypes: {
    title: "rfqs.quote.success" as const,
    description: "rfqs.quote.description" as const,
  },
  examples: {
    urlPathParams: { default: { rfqId: EXAMPLE_RFQ_ID } },
    requests: {
      default: {
        vendorId: EXAMPLE_VENDOR_ID,
        validUntil: "2027-01-31",
        leadTimeDays: 7,
        prices: [{ rfqLineId: EXAMPLE_LINE_ID, unitPrice: 1150 }],
      },
    },
    responses: {
      default: {
        vendorName: "Office Supply s.r.o.",
        statusOut: RfqVendorStatus.QUOTED,
        quoteTotal: "3450.00",
        quotedLines: 1,
        totalLines: 1,
        revision: 1,
      },
    },
  },
});

export type RfqQuoteRequest = typeof POST.types.RequestOutput;
export type RfqQuoteResponse = typeof POST.types.ResponseOutput;

export default { POST };
