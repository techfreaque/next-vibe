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
  EXAMPLE_REQUISITION_ID,
  sourcingErrorTypes,
  sourcingRoles,
} from "../../definition-shared";
import {
  RequisitionStatus,
  RequisitionStatusDB,
  RequisitionStatusOptions,
} from "../../enum";
import { requisitionHeaderSchema } from "../../fields";
import { scopedTranslation } from "../../i18n";

const RequisitionsWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RequisitionsWidget })),
);

export const PURCHASING_REQUISITIONS_ALIAS = "purchasing-requisitions" as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["purchasing", "sourcing", "requisitions", "list"],
  aliases: [PURCHASING_REQUISITIONS_ALIAS],
  allowedRoles: sourcingRoles,
  title: "requisitions.list.title" as const,
  titleShort: "requisitions.list.titleShort" as const,
  description: "requisitions.list.description" as const,
  category: "purchasing",
  icon: "list" as const,
  tags: ["tags.purchasing" as const, "tags.requisitions" as const],
  ui: { kind: "collection", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: RequisitionsWidgetLazy,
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
        options: RequisitionStatusOptions,
        schema: z.enum(RequisitionStatusDB).optional(),
      }),
      mine: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.mine" as const,
        includeInCacheKey: true,
        schema: z.boolean().optional(),
      }),

      canApprove: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      canBuy: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      requisitions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.requisitions" as const,
        schema: z.array(requisitionHeaderSchema),
      }),
    },
  }),
  errorTypes: sourcingErrorTypes,
  successTypes: {
    title: "requisitions.list.success" as const,
    description: "requisitions.list.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        canApprove: true,
        canBuy: true,
        requisitions: [
          {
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
          },
        ],
      },
    },
  },
});

export type RequisitionsRequest = typeof GET.types.RequestOutput;
export type RequisitionsResponse = typeof GET.types.ResponseOutput;

export default { GET };
