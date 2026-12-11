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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  companyPickerEndpoint,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_RFQ_ID,
  sourcingErrorTypes,
  sourcingRoles,
} from "../../definition-shared";
import { RfqStatus, RfqStatusDB, RfqStatusOptions } from "../../enum";
import { rfqHeaderSchema } from "../../fields";
import { scopedTranslation } from "../../i18n";

const RfqsWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RfqsWidget })),
);

export const PURCHASING_RFQS_ALIAS = "purchasing-rfqs" as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["purchasing", "sourcing", "rfqs", "list"],
  aliases: [PURCHASING_RFQS_ALIAS],
  allowedRoles: sourcingRoles,
  title: "rfqs.list.title" as const,
  titleShort: "rfqs.list.titleShort" as const,
  description: "rfqs.list.description" as const,
  category: "purchasing",
  icon: "files" as const,
  tags: ["tags.purchasing" as const, "tags.rfqs" as const],
  ui: { kind: "collection", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: RfqsWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        includeInCacheKey: true,
        schema: z.uuid(),
        listEndpoint: companyPickerEndpoint,
        labelField: "name",
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status" as const,
        includeInCacheKey: true,
        options: RfqStatusOptions,
        schema: z.enum(RfqStatusDB).optional(),
      }),

      canBuy: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      rfqs: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.rfqs" as const,
        schema: z.array(rfqHeaderSchema),
      }),
    },
  }),
  errorTypes: sourcingErrorTypes,
  successTypes: {
    title: "rfqs.list.success" as const,
    description: "rfqs.list.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        canBuy: true,
        rfqs: [
          {
            id: EXAMPLE_RFQ_ID,
            rfqNumber: "RFQ-2026-0001",
            title: "Laptops for the new support team",
            status: RfqStatus.OPEN,
            currency: "EUR",
            responseDue: "2026-12-20",
            invited: 3,
            quoted: 2,
            awardedVendorName: null,
            purchaseOrderNumber: null,
            requisitionNumber: "PR-2026-0001",
          },
        ],
      },
    },
  },
});

export type RfqsRequest = typeof GET.types.RequestOutput;
export type RfqsResponse = typeof GET.types.ResponseOutput;

export default { GET };
