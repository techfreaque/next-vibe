/** GET: one order. PATCH: next step, person, checklist, domain and note. */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  CloudOrderAction,
  CloudOrderActionDB,
  CloudOrderActionOptions,
  CloudOrderStatus,
  CloudOrderStatusDB,
  CloudPaymentMethod,
  CloudPaymentMethodDB,
  CloudSetupTask,
  CloudSetupTaskDB,
  CloudSetupTaskOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  CLOUD_EXAMPLE_IDS,
  cloudErrorTypes,
} from "../../shared/endpoint-basics";
import { CLOUD_ORDER_ALIAS } from "../constants";

const CloudOrderDetailWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CloudOrderDetailWidget })),
);
const CloudOrderUpdateWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CloudOrderUpdateWidget })),
);

const path = ["vibewerk", "cloud", "orders", "[orderId]"] as const;

const orderSchema = z.object({
  id: z.uuid(),
  status: z.enum(CloudOrderStatusDB),
  paymentMethod: z.enum(CloudPaymentMethodDB),
  /** The wanted address. */
  address: z.string(),
  /** The stored domain of the running instance. */
  instanceDomain: z.string().nullable(),
  assigneeUserId: z.uuid().nullable(),
  assigneeName: z.string().nullable(),
  checklist: z.array(z.enum(CloudSetupTaskDB)),
  note: z.string().nullable(),
  companyId: z.uuid(),
  invoiceId: z.uuid().nullable(),
  invoiceNumber: z.string().nullable(),
  total: z.number(),
  currency: z.string(),
  customer: z.object({
    name: z.string(),
    street: z.string().nullable(),
    place: z.string(),
    country: z.string().nullable(),
    vatNumber: z.string().nullable(),
    email: z.string().nullable(),
  }),
  createdAt: z.iso.datetime(),
  paidAt: z.iso.datetime().nullable(),
  readyAt: z.iso.datetime().nullable(),
  actions: z.array(z.enum(CloudOrderActionDB)),
});
export type CloudOrderDetail = z.infer<typeof orderSchema>;

const exampleOrder: CloudOrderDetail = {
  id: CLOUD_EXAMPLE_IDS.order,
  status: CloudOrderStatus.SETTING_UP,
  paymentMethod: CloudPaymentMethod.TRANSFER,
  address: "muster.example.com",
  instanceDomain: null,
  assigneeUserId: null,
  assigneeName: null,
  checklist: [CloudSetupTask.SERVER],
  note: null,
  companyId: CLOUD_EXAMPLE_IDS.company,
  invoiceId: CLOUD_EXAMPLE_IDS.invoice,
  invoiceNumber: "2026-0001",
  total: 1690,
  currency: "EUR",
  customer: {
    name: "Muster GmbH",
    street: "Hauptstraße 1",
    place: "10115 Berlin",
    country: "DE",
    vatNumber: null,
    email: "rechnung@example.com",
  },
  createdAt: "2026-12-31T09:00:00.000Z",
  paidAt: "2027-01-04T09:00:00.000Z",
  readyAt: null,
  actions: [CloudOrderAction.READY, CloudOrderAction.END],
};

const orderIdField = requestUrlPathParamsField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.UUID,
  label: "fields.orderId.label" as const,
  hidden: true,
  schema: z.uuid(),
});
const orderField = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "response.id" as const,
  schema: orderSchema,
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path,
  aliases: [CLOUD_ORDER_ALIAS],
  title: "detail.title" as const,
  titleShort: "detail.title" as const,
  description: "detail.description" as const,
  category: "companies",
  subCategory: "Company Management",
  icon: "cloud" as const,
  tags: ["tags.cloud" as const],
  allowedRoles: [UserRole.ADMIN],
  fields: customWidgetObject({
    render: CloudOrderDetailWidget,
    usage: { request: "urlPathParams", response: true },
    children: { orderId: orderIdField, order: orderField },
  }),
  errorTypes: cloudErrorTypes,
  successTypes: {
    title: "detail.title" as const,
    description: "detail.description" as const,
  },
  examples: {
    urlPathParams: { default: { orderId: CLOUD_EXAMPLE_IDS.order } },
    responses: { default: { order: exampleOrder } },
  },
});

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path,
  aliases: ["vibewerk-cloud-order-update"],
  title: "detail.updateTitle" as const,
  titleShort: "detail.updateTitle" as const,
  description: "detail.description" as const,
  category: "companies",
  subCategory: "Company Management",
  icon: "cloud" as const,
  tags: ["tags.cloud" as const],
  allowedRoles: [UserRole.ADMIN],
  requiresConfirmation: true,
  options: {
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshCloudOrders } = await import("../../shared/refresh");
        await refreshCloudOrders(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: CloudOrderUpdateWidget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      orderId: orderIdField,
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.action.label" as const,
        options: CloudOrderActionOptions,
        schema: z.enum(CloudOrderActionDB).optional(),
      }),
      assigneeUserId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.assigneeUserId.label" as const,
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/users/list/definition")).default.GET,
        labelField: "email",
      }),
      checklist: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.MULTISELECT,
        label: "fields.checklist.label" as const,
        options: CloudSetupTaskOptions,
        schema: z.array(z.enum(CloudSetupTaskDB)).optional(),
      }),
      instanceDomain: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.instanceDomain.label" as const,
        description: "fields.instanceDomain.description" as const,
        schema: z.string().trim().max(260).optional(),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.note.label" as const,
        description: "fields.note.description" as const,
        schema: z.string().trim().max(5000).optional(),
      }),
      order: orderField,
      message: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.message" as const,
        schema: z.string().nullable(),
      }),
    },
  }),
  errorTypes: cloudErrorTypes,
  successTypes: {
    title: "detail.success.title" as const,
    description: "detail.success.description" as const,
  },
  examples: {
    urlPathParams: { default: { orderId: CLOUD_EXAMPLE_IDS.order } },
    requests: { default: { checklist: [CloudSetupTask.SERVER] } },
    responses: { default: { order: exampleOrder, message: null } },
  },
});

export type CloudOrderGetResponse = typeof GET.types.ResponseOutput;
export type CloudOrderPatchRequest = typeof PATCH.types.RequestOutput;
export type CloudOrderPatchResponse = typeof PATCH.types.ResponseOutput;

const definitions = { GET, PATCH } as const;
export default definitions;
