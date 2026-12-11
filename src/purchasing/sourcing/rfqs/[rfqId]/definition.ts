import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  EXAMPLE_COMPANY_ID,
  EXAMPLE_LINE_ID,
  EXAMPLE_RFQ_ID,
  EXAMPLE_VENDOR_ID,
  sourcingErrorTypes,
  sourcingRoles,
} from "../../definition-shared";
import { RfqStatus, RfqVendorStatus } from "../../enum";
import { rfqHeaderSchema, rfqLineSchema, rfqVendorSchema } from "../../fields";
import { scopedTranslation } from "../../i18n";

const RfqDetailWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RfqDetailWidget })),
);

const rfqDetailSchema = rfqHeaderSchema.extend({
  companyId: z.uuid(),
  notes: z.string().nullable(),
  requisitionId: z.uuid().nullable(),
  purchaseOrderId: z.uuid().nullable(),
  awardedVendorId: z.uuid().nullable(),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["purchasing", "sourcing", "rfqs", "[rfqId]"],
  aliases: ["purchasing-rfq"],
  allowedRoles: sourcingRoles,
  title: "rfqs.detail.title" as const,
  titleShort: "rfqs.detail.titleShort" as const,
  description: "rfqs.detail.description" as const,
  category: "purchasing",
  icon: "file-text" as const,
  tags: ["tags.purchasing" as const, "tags.rfqs" as const],
  ui: { kind: "record", recordOf: "purchase-rfq", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: RfqDetailWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      rfqId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.rfqNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),

      rfq: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.rfqNumber" as const,
        schema: rfqDetailSchema,
      }),
      lines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lines" as const,
        schema: z.array(rfqLineSchema),
      }),
      vendors: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vendors" as const,
        schema: z.array(rfqVendorSchema),
      }),
      canBuy: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: sourcingErrorTypes,
  successTypes: {
    title: "rfqs.detail.success" as const,
    description: "rfqs.detail.description" as const,
  },
  examples: {
    urlPathParams: { default: { rfqId: EXAMPLE_RFQ_ID } },
    responses: {
      default: {
        rfq: {
          id: EXAMPLE_RFQ_ID,
          rfqNumber: "RFQ-2026-0001",
          title: "Laptops for the new support team",
          status: RfqStatus.OPEN,
          currency: "EUR",
          responseDue: "2026-12-20",
          invited: 1,
          quoted: 1,
          awardedVendorName: null,
          purchaseOrderNumber: null,
          requisitionNumber: null,
          companyId: EXAMPLE_COMPANY_ID,
          notes: null,
          requisitionId: null,
          purchaseOrderId: null,
          awardedVendorId: null,
        },
        lines: [
          {
            id: EXAMPLE_LINE_ID,
            productId: null,
            description: "Laptop 14 inch, 16 GB",
            quantity: "3.0000",
            unit: "pc",
          },
        ],
        vendors: [
          {
            vendorId: EXAMPLE_VENDOR_ID,
            vendorName: "Office Supply s.r.o.",
            status: RfqVendorStatus.QUOTED,
            respondedAt: "2026-12-12T10:00:00.000Z",
            validUntil: "2027-01-31",
            leadTimeDays: 7,
            quoteTotal: "3450.00",
            revision: 1,
            notes: null,
            prices: [{ rfqLineId: EXAMPLE_LINE_ID, unitPrice: "1150.0000" }],
          },
        ],
        canBuy: true,
      },
    },
  },
});

export type RfqDetailResponse = typeof GET.types.ResponseOutput;

export default { GET };
