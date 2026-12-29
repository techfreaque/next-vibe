import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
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
import requisitionDetail from "../[requisitionId]/definition";

const RequisitionsWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RequisitionsWidget })),
);

const RequisitionsControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RequisitionsControls })),
);

export const PURCHASING_REQUISITIONS_ALIAS = "purchasing-requisitions" as const;

const fields = customWidgetObject({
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
    waitingCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "enums.requisitionStatus.submitted" as const,
      schema: z.number().int().nonnegative(),
    }),
    approvedCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "requisitions.list.toOrder" as const,
      schema: z.number().int().nonnegative(),
    }),
    requisitions: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.requisitionNumber" as const,
            hidden: true,
            schema: requisitionHeaderSchema.shape.id,
          }),
          title: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.title" as const,
            schema: requisitionHeaderSchema.shape.title,
          }),
          requisitionNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.requisitionNumber" as const,
            schema: requisitionHeaderSchema.shape.requisitionNumber,
          }),
          requestedBy: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.requestedBy" as const,
            schema: requisitionHeaderSchema.shape.requestedBy,
          }),
          neededBy: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.neededBy" as const,
            schema: requisitionHeaderSchema.shape.neededBy,
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency" as const,
            schema: requisitionHeaderSchema.shape.currency,
          }),
          estimatedTotal: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.estimatedTotal" as const,
            schema: requisitionHeaderSchema.shape.estimatedTotal,
          }),
          suggestedVendorName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.suggestedVendor" as const,
            schema: requisitionHeaderSchema.shape.suggestedVendorName,
          }),
          purchaseOrderNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "enums.convertTarget.order" as const,
            schema: requisitionHeaderSchema.shape.purchaseOrderNumber,
          }),
          rfqNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.rfqNumber" as const,
            schema: requisitionHeaderSchema.shape.rfqNumber,
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status" as const,
            options: [...RequisitionStatusOptions],
            schema: requisitionHeaderSchema.shape.status,
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.requisitionNumber" as const,
            hidden: true,
            schema: requisitionHeaderSchema.shape.createdAt,
          }),
        },
      }),
    }),
  },
});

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
  ui: {
    kind: "collection",
    recordOf: "purchase-requisition",
    scope: "company",
    view: {
      rows: "requisitions",
      identity: "id",
      title: "title",
      presentation: {
        reference: "requisitionNumber",
        priority: ["requestedBy", "neededBy", "status", "estimatedTotal"],
      },
      columns: [
        "title",
        "requisitionNumber",
        "requestedBy",
        "neededBy",
        "suggestedVendorName",
        "rfqNumber",
        "purchaseOrderNumber",
        "estimatedTotal",
        "status",
      ],
      money: [{ field: "estimatedTotal", currency: "currency" }],
      filters: ["status", "mine"],
      paging: { kind: "complete", max: 5000 },
      company: { request: "companyId" },
      savable: ["status", "mine"],
      presets: [
        {
          id: "waiting",
          title: "enums.requisitionStatus.submitted",
          request: { status: RequisitionStatus.SUBMITTED },
          count: "waitingCount",
        },
        {
          id: "to-order",
          title: "requisitions.list.toOrder",
          request: { status: RequisitionStatus.APPROVED },
          count: "approvedCount",
        },
      ],
      empty: {
        title: "requisitions.list.empty",
        hint: "requisitions.list.emptyMessage",
      },
      controls: RequisitionsControls,
      open: resourceViewRef(fields, "requisitions", requisitionDetail.GET, {
        urlPathParams: { requisitionId: "id" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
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
        waitingCount: 1,
        approvedCount: 0,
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
