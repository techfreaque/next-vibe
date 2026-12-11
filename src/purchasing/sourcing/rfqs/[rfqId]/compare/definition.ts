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
  sourcingErrorTypes,
  sourcingRoles,
} from "../../../definition-shared";
import { RfqStatus, RfqStatusDB } from "../../../enum";
import { rankingSchema } from "../../../fields";
import { scopedTranslation } from "../../../i18n";

const RfqCompareWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RfqCompareWidget })),
);

const weightSchema = z.number().int().min(0).max(100);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["purchasing", "sourcing", "rfqs", "[rfqId]", "compare"],
  aliases: ["purchasing-rfq-compare"],
  allowedRoles: sourcingRoles,
  title: "rfqs.compare.title" as const,
  titleShort: "rfqs.compare.titleShort" as const,
  description: "rfqs.compare.description" as const,
  category: "purchasing",
  icon: "scale" as const,
  tags: ["tags.purchasing" as const, "tags.rfqs" as const],
  ui: { kind: "record", recordOf: "purchase-rfq-comparison", scope: "company" },
  options: {
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: RfqCompareWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      rfqId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.rfqNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      priceWeight: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.priceWeight" as const,
        description: "fields.weightHint" as const,
        includeInCacheKey: true,
        schema: weightSchema.optional(),
      }),
      leadTimeWeight: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.leadTimeWeight" as const,
        includeInCacheKey: true,
        schema: weightSchema.optional(),
      }),
      performanceWeight: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.performanceWeight" as const,
        includeInCacheKey: true,
        schema: weightSchema.optional(),
      }),

      rfqNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.rfqNumber" as const,
        schema: z.string(),
      }),
      title: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.title" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(RfqStatusDB),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      weights: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.weights" as const,
        schema: z.object({
          price: z.number(),
          leadTime: z.number(),
          performance: z.number(),
        }),
      }),
      rankings: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.rankings" as const,
        schema: z.array(rankingSchema),
      }),
      lines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.bestPerLine" as const,
        schema: z.array(
          z.object({
            rfqLineId: z.uuid(),
            description: z.string(),
            quantity: z.string(),
            unit: z.string().nullable(),
            bestVendorName: z.string().nullable(),
            bestUnitPrice: z.string().nullable(),
            bestAmount: z.string().nullable(),
          }),
        ),
      }),
      recommendedVendorId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.recommended" as const,
        schema: z.uuid().nullable(),
      }),
      canAward: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: sourcingErrorTypes,
  successTypes: {
    title: "rfqs.compare.success" as const,
    description: "rfqs.compare.description" as const,
  },
  examples: {
    urlPathParams: { default: { rfqId: EXAMPLE_RFQ_ID } },
    requests: { default: {} },
    responses: {
      default: {
        rfqNumber: "RFQ-2026-0001",
        title: "Laptops for the new support team",
        status: RfqStatus.OPEN,
        currency: "EUR",
        weights: { price: 60, leadTime: 20, performance: 20 },
        rankings: [
          {
            vendorId: EXAMPLE_VENDOR_ID,
            vendorName: "Office Supply s.r.o.",
            total: "3450.00",
            quotedLines: 1,
            complete: true,
            expired: false,
            leadTimeDays: 7,
            priceScore: 1,
            leadTimeScore: 1,
            performanceScore: 0.92,
            weightedScore: 98.4,
            rank: 1,
          },
        ],
        lines: [
          {
            rfqLineId: EXAMPLE_LINE_ID,
            description: "Laptop 14 inch, 16 GB",
            quantity: "3.0000",
            unit: "pc",
            bestVendorName: "Office Supply s.r.o.",
            bestUnitPrice: "1150.0000",
            bestAmount: "3450.00",
          },
        ],
        recommendedVendorId: EXAMPLE_VENDOR_ID,
        canAward: true,
      },
    },
  },
});

export type RfqCompareRequest = typeof GET.types.RequestOutput;
export type RfqCompareResponse = typeof GET.types.ResponseOutput;

export default { GET };
