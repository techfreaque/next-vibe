/** GET: all orders of Vibewerk Cloud, for us. */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  CloudOrderStatus,
  CloudOrderStatusDB,
  CloudOrderStatusOptions,
  CloudPaymentMethod,
  CloudPaymentMethodDB,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { CLOUD_EXAMPLE_IDS, cloudErrorTypes } from "../shared/endpoint-basics";
import { CLOUD_ORDERS_ALIAS } from "./constants";

const CloudOrdersWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CloudOrdersWidget })),
);

const orderRowSchema = z.object({
  id: z.uuid(),
  companyName: z.string(),
  address: z.string(),
  status: z.enum(CloudOrderStatusDB),
  paymentMethod: z.enum(CloudPaymentMethodDB),
  assigneeName: z.string().nullable(),
  createdAt: z.iso.datetime(),
  /** Due date of the oldest unpaid invoice that is late. */
  overdueSince: z.iso.datetime().nullable(),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibewerk", "cloud", "orders"],
  aliases: [CLOUD_ORDERS_ALIAS],
  title: "list.title" as const,
  titleShort: "list.title" as const,
  description: "list.description" as const,
  category: "companies",
  subCategory: "Company Management",
  icon: "cloud" as const,
  tags: ["tags.cloud" as const],
  allowedRoles: [UserRole.ADMIN],
  options: { formOptions: { autoSubmit: true, debounceMs: 300 } },
  fields: customWidgetObject({
    render: CloudOrdersWidget,
    usage: { request: "data", response: true },
    children: {
      search: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.search.label" as const,
        placeholder: "fields.search.placeholder" as const,
        includeInCacheKey: true,
        schema: z.string().trim().max(160).optional(),
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status.label" as const,
        options: CloudOrderStatusOptions,
        includeInCacheKey: true,
        schema: z.enum(CloudOrderStatusDB).optional(),
      }),
      orders: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.orders" as const,
        schema: z.array(orderRowSchema),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.count" as const,
        schema: z.number().int(),
      }),
    },
  }),
  errorTypes: cloudErrorTypes,
  successTypes: {
    title: "list.success.title" as const,
    description: "list.success.description" as const,
  },
  examples: {
    requests: { default: {} },
    responses: {
      default: {
        orders: [
          {
            id: CLOUD_EXAMPLE_IDS.order,
            companyName: "Muster GmbH",
            address: "muster.example.com",
            status: CloudOrderStatus.PAID,
            paymentMethod: CloudPaymentMethod.TRANSFER,
            assigneeName: null,
            createdAt: "2026-12-31T09:00:00.000Z",
            overdueSince: null,
          },
        ],
        total: 1,
      },
    },
  },
});

export type CloudOrdersRequest = typeof GET.types.RequestOutput;
export type CloudOrdersResponse = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
