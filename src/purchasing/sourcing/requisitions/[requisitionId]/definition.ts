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
  EXAMPLE_REQUISITION_ID,
  EXAMPLE_VENDOR_ID,
  sourcingErrorTypes,
  sourcingRoles,
} from "../../definition-shared";
import { RequisitionStatus } from "../../enum";
import { requisitionHeaderSchema, requisitionLineSchema } from "../../fields";
import { scopedTranslation } from "../../i18n";

const RequisitionDetailWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RequisitionDetailWidget })),
);

const requisitionDetailSchema = requisitionHeaderSchema.extend({
  companyId: z.uuid(),
  justification: z.string().nullable(),
  suggestedVendorId: z.uuid().nullable(),
  decidedBy: z.string().nullable(),
  decidedAt: z.string().nullable(),
  decisionNote: z.string().nullable(),
  purchaseOrderId: z.uuid().nullable(),
  rfqId: z.uuid().nullable(),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["purchasing", "sourcing", "requisitions", "[requisitionId]"],
  aliases: ["purchasing-requisition"],
  allowedRoles: sourcingRoles,
  title: "requisitions.detail.title" as const,
  titleShort: "requisitions.detail.titleShort" as const,
  description: "requisitions.detail.description" as const,
  category: "purchasing",
  icon: "file-text" as const,
  tags: ["tags.purchasing" as const, "tags.requisitions" as const],
  ui: {
    kind: "record",
    recordOf: "purchase-requisition",
    scope: "company",
  },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: RequisitionDetailWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      requisitionId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.requisitionNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),

      requisition: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.requisitionNumber" as const,
        schema: requisitionDetailSchema,
      }),
      lines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lines" as const,
        schema: z.array(requisitionLineSchema),
      }),
      canDecide: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      canCancel: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      canConvert: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: sourcingErrorTypes,
  successTypes: {
    title: "requisitions.detail.success" as const,
    description: "requisitions.detail.description" as const,
  },
  examples: {
    urlPathParams: { default: { requisitionId: EXAMPLE_REQUISITION_ID } },
    responses: {
      default: {
        requisition: {
          id: EXAMPLE_REQUISITION_ID,
          requisitionNumber: "PR-2026-0001",
          title: "Laptops for the new support team",
          status: RequisitionStatus.SUBMITTED,
          requestedBy: "Eva Novak",
          neededBy: "2027-01-15",
          currency: "EUR",
          estimatedTotal: "3600.00",
          suggestedVendorName: "Office Supply s.r.o.",
          purchaseOrderNumber: null,
          rfqNumber: null,
          createdAt: "2026-12-11T09:00:00.000Z",
          companyId: EXAMPLE_COMPANY_ID,
          justification: "Three new hires start on 15 January.",
          suggestedVendorId: EXAMPLE_VENDOR_ID,
          decidedBy: null,
          decidedAt: null,
          decisionNote: null,
          purchaseOrderId: null,
          rfqId: null,
        },
        lines: [
          {
            id: EXAMPLE_LINE_ID,
            productId: null,
            description: "Laptop 14 inch, 16 GB",
            quantity: "3.0000",
            unit: "pc",
            estimatedUnitPrice: "1200.0000",
          },
        ],
        canDecide: true,
        canCancel: true,
        canConvert: false,
      },
    },
  },
});

export type RequisitionDetailResponse = typeof GET.types.ResponseOutput;

export default { GET };
