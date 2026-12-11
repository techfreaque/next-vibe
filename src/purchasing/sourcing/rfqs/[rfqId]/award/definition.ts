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
  EXAMPLE_ORDER_ID,
  EXAMPLE_RFQ_ID,
  EXAMPLE_VENDOR_ID,
  sourcingErrorTypes,
  sourcingRoles,
} from "../../../definition-shared";
import { scopedTranslation } from "../../../i18n";

const RfqAwardWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RfqAwardWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["purchasing", "sourcing", "rfqs", "[rfqId]", "award"],
  aliases: ["purchasing-rfq-award"],
  allowedRoles: sourcingRoles,
  title: "rfqs.award.title" as const,
  titleShort: "rfqs.award.titleShort" as const,
  description: "rfqs.award.description" as const,
  category: "purchasing",
  icon: "award" as const,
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
    render: RfqAwardWidgetLazy,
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
        fieldType: FieldDataType.UUID,
        label: "fields.vendor" as const,
        description: "fields.awardVendorHint" as const,
        schema: z.uuid(),
      }),
      savePrices: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.savePrices" as const,
        description: "fields.savePricesHint" as const,
        schema: z.boolean().optional(),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.awardNote" as const,
        description: "fields.awardNoteHint" as const,
        schema: z.string().trim().max(1000).optional(),
      }),

      vendorName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vendor" as const,
        schema: z.string(),
      }),
      purchaseOrderId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      purchaseOrderNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.documentNumber" as const,
        schema: z.string(),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.quoteTotal" as const,
        schema: z.string(),
      }),
      currencyOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string(),
      }),
      pricesSaved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.pricesSaved" as const,
        schema: z.number().int().nonnegative(),
      }),
    },
  }),
  errorTypes: sourcingErrorTypes,
  successTypes: {
    title: "rfqs.award.success" as const,
    description: "rfqs.award.description" as const,
  },
  examples: {
    urlPathParams: { default: { rfqId: EXAMPLE_RFQ_ID } },
    requests: { default: { vendorId: EXAMPLE_VENDOR_ID, savePrices: true } },
    responses: {
      default: {
        vendorName: "Office Supply s.r.o.",
        purchaseOrderId: EXAMPLE_ORDER_ID,
        purchaseOrderNumber: "PO-2026-0012",
        total: "3450.00",
        currencyOut: "EUR",
        pricesSaved: 1,
      },
    },
  },
});

export type RfqAwardRequest = typeof POST.types.RequestOutput;
export type RfqAwardResponse = typeof POST.types.ResponseOutput;

export default { POST };
