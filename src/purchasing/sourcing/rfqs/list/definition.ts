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
  EXAMPLE_RFQ_ID,
  sourcingErrorTypes,
  sourcingRoles,
} from "../../definition-shared";
import { RfqStatus, RfqStatusDB, RfqStatusOptions } from "../../enum";
import { rfqHeaderSchema } from "../../fields";
import { scopedTranslation } from "../../i18n";
import rfqDetail from "../[rfqId]/definition";

const RfqsWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RfqsWidget })),
);

const RfqsControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RfqsControls })),
);

export const PURCHASING_RFQS_ALIAS = "purchasing-rfqs" as const;

const fields = customWidgetObject({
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
    openCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "enums.rfqStatus.open" as const,
      schema: z.number().int().nonnegative(),
    }),
    rfqs: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.rfqNumber" as const,
            hidden: true,
            schema: rfqHeaderSchema.shape.id,
          }),
          title: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.title" as const,
            schema: rfqHeaderSchema.shape.title,
          }),
          rfqNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.rfqNumber" as const,
            schema: rfqHeaderSchema.shape.rfqNumber,
          }),
          requisitionNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.requisitionNumber" as const,
            schema: rfqHeaderSchema.shape.requisitionNumber,
          }),
          responseDue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.responseDue" as const,
            schema: rfqHeaderSchema.shape.responseDue,
          }),
          invited: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.invited" as const,
            schema: rfqHeaderSchema.shape.invited,
          }),
          quoted: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.answers" as const,
            schema: rfqHeaderSchema.shape.quoted,
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency" as const,
            schema: rfqHeaderSchema.shape.currency,
          }),
          awardedVendorName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.awardedVendor" as const,
            schema: rfqHeaderSchema.shape.awardedVendorName,
          }),
          purchaseOrderNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "enums.convertTarget.order" as const,
            schema: rfqHeaderSchema.shape.purchaseOrderNumber,
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status" as const,
            options: [...RfqStatusOptions],
            schema: rfqHeaderSchema.shape.status,
          }),
        },
      }),
    }),
  },
});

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
  ui: {
    kind: "collection",
    recordOf: "purchase-rfq",
    scope: "company",
    view: {
      rows: "rfqs",
      identity: "id",
      title: "title",
      presentation: {
        reference: "rfqNumber",
        priority: ["responseDue", "awardedVendorName", "status", "quoted"],
      },
      columns: [
        "title",
        "rfqNumber",
        "requisitionNumber",
        "responseDue",
        "invited",
        "quoted",
        "awardedVendorName",
        "purchaseOrderNumber",
        "status",
      ],
      filters: ["status"],
      paging: { kind: "complete", max: 5000 },
      company: { request: "companyId" },
      savable: ["status"],
      presets: [
        {
          id: "open",
          title: "enums.rfqStatus.open",
          request: { status: RfqStatus.OPEN },
          count: "openCount",
        },
      ],
      empty: { title: "rfqs.list.empty", hint: "rfqs.list.emptyMessage" },
      controls: RfqsControls,
      open: resourceViewRef(fields, "rfqs", rfqDetail.GET, {
        urlPathParams: { rfqId: "id" },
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
    title: "rfqs.list.success" as const,
    description: "rfqs.list.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        canBuy: true,
        openCount: 1,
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
