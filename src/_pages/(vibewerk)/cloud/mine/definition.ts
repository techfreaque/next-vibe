/** GET: the caller's own instances. POST: open the payment page for one. */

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
  CloudPaymentMethod,
  CloudPaymentMethodDB,
  CloudPaymentMethodOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { CLOUD_EXAMPLE_IDS, cloudErrorTypes } from "../shared/endpoint-basics";

const CloudMineWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CloudMineWidget })),
);
const CloudPayWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CloudPayWidget })),
);

const instanceSchema = z.object({
  id: z.uuid(),
  companyName: z.string(),
  status: z.enum(CloudOrderStatusDB),
  paymentMethod: z.enum(CloudPaymentMethodDB),
  /** The wanted address until the instance is ready, then the stored one. */
  address: z.string(),
  /** Only while the instance is ready. */
  url: z.string().nullable(),
  /** What is open now, with the ways to pay it. Only for who ordered. */
  due: z
    .object({
      amount: z.number(),
      currency: z.string(),
      methods: z.array(z.enum(CloudPaymentMethodDB)),
      invoiceUrl: z.string().nullable(),
    })
    .nullable(),
  /** Every issued invoice, the newest first. Only for who ordered. */
  invoices: z.array(
    z.object({
      id: z.uuid(),
      number: z.string().nullable(),
      date: z.string(),
      amount: z.number(),
      currency: z.string(),
      paid: z.boolean(),
      url: z.string(),
    }),
  ),
});
export type CloudInstance = z.infer<typeof instanceSchema>;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibewerk", "cloud", "mine"],
  aliases: ["vibewerk-cloud-mine"],
  title: "mine.title" as const,
  titleShort: "mine.title" as const,
  description: "mine.description" as const,
  category: "companies",
  subCategory: "Company Management",
  icon: "cloud" as const,
  tags: ["tags.cloud" as const],
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN],
  fields: customWidgetObject({
    render: CloudMineWidget,
    usage: { response: true },
    children: {
      instances: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "mine.title" as const,
        schema: z.array(instanceSchema),
      }),
    },
  }),
  errorTypes: cloudErrorTypes,
  successTypes: {
    title: "mine.title" as const,
    description: "mine.description" as const,
  },
  examples: {
    responses: {
      default: {
        instances: [
          {
            id: CLOUD_EXAMPLE_IDS.order,
            companyName: "Muster GmbH",
            status: CloudOrderStatus.READY,
            paymentMethod: CloudPaymentMethod.TRANSFER,
            address: "ki.example.com",
            url: "https://ki.example.com/",
            due: null,
            invoices: [],
          },
        ],
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibewerk", "cloud", "mine"],
  aliases: ["vibewerk-cloud-pay"],
  title: "mine.success.title" as const,
  titleShort: "mine.success.title" as const,
  description: "mine.success.description" as const,
  category: "companies",
  subCategory: "Company Management",
  icon: "credit-card" as const,
  tags: ["tags.cloud" as const],
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN],
  fields: customWidgetObject({
    render: CloudPayWidget,
    usage: { request: "data", response: true },
    children: {
      orderId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.orderId.label" as const,
        schema: z.uuid(),
      }),
      paymentMethod: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.paymentMethod.label" as const,
        options: CloudPaymentMethodOptions.filter(
          ({ value }) => value !== CloudPaymentMethod.TRANSFER,
        ),
        schema: z.enum([CloudPaymentMethod.CARD, CloudPaymentMethod.CRYPTO]),
      }),
      paymentUrl: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.paymentUrl" as const,
        schema: z.string(),
      }),
    },
  }),
  errorTypes: cloudErrorTypes,
  successTypes: {
    title: "mine.success.title" as const,
    description: "mine.success.description" as const,
  },
  examples: {
    requests: {
      default: {
        orderId: CLOUD_EXAMPLE_IDS.order,
        paymentMethod: CloudPaymentMethod.CARD,
      },
    },
    responses: { default: { paymentUrl: "https://example.com/pay" } },
  },
});

export type CloudMineResponse = typeof GET.types.ResponseOutput;
export type CloudPayRequest = typeof POST.types.RequestOutput;
export type CloudPayResponse = typeof POST.types.ResponseOutput;

const definitions = { GET, POST } as const;
export default definitions;
