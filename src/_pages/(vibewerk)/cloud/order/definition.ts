/** POST: order an own instance on our server. */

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
  CloudPaymentMethod,
  CloudPaymentMethodDB,
  CloudPaymentMethodOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { CLOUD_EXAMPLE_IDS, cloudErrorTypes } from "../shared/endpoint-basics";

const CloudOrderWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CloudOrderWidget })),
);

const line = z.string().trim().min(1).max(255);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibewerk", "cloud", "order"],
  aliases: ["vibewerk-cloud-buy"],
  title: "order.toolTitle" as const,
  titleShort: "order.toolTitle" as const,
  description: "order.description" as const,
  category: "companies",
  subCategory: "Company Management",
  icon: "cloud" as const,
  tags: ["tags.cloud" as const],
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN],
  requiresConfirmation: true,
  options: {
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshCloudOrders } = await import("../shared/refresh");
        await refreshCloudOrders(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: CloudOrderWidget,
    usage: { request: "data", response: true },
    children: {
      instanceName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.instanceName.label" as const,
        placeholder: "fields.instanceName.placeholder" as const,
        schema: z.string().trim().min(3).max(40),
      }),
      companyName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.companyName.label" as const,
        schema: line,
      }),
      addressLine1: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.addressLine1.label" as const,
        schema: line,
      }),
      postalCode: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.postalCode.label" as const,
        schema: z.string().trim().min(1).max(20),
      }),
      city: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.city.label" as const,
        schema: line,
      }),
      country: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.COUNTRY_SELECT,
        label: "fields.country.label" as const,
        schema: z
          .string()
          .trim()
          .toUpperCase()
          .regex(/^[A-Z]{2}$/),
      }),
      vatNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.vatNumber.label" as const,
        description: "fields.vatNumber.description" as const,
        schema: z.string().trim().max(50).optional(),
      }),
      email: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.EMAIL,
        label: "fields.email.label" as const,
        schema: z.email(),
      }),
      paymentMethod: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.paymentMethod.label" as const,
        options: CloudPaymentMethodOptions,
        schema: z
          .enum(CloudPaymentMethodDB)
          .default(CloudPaymentMethod.TRANSFER),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.id" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      paymentUrl: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.paymentUrl" as const,
        schema: z.string().nullable(),
      }),
      message: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.message" as const,
        schema: z.string().nullable(),
      }),
    },
  }),
  errorTypes: cloudErrorTypes,
  successTypes: {
    title: "order.success.title" as const,
    description: "order.success.description" as const,
  },
  examples: {
    requests: {
      default: {
        instanceName: "muster",
        companyName: "Muster GmbH",
        addressLine1: "Hauptstraße 1",
        postalCode: "10115",
        city: "Berlin",
        country: "DE",
        email: "rechnung@example.com",
        paymentMethod: CloudPaymentMethod.TRANSFER,
      },
    },
    responses: {
      default: { id: CLOUD_EXAMPLE_IDS.order, paymentUrl: null, message: null },
    },
  },
});

export type CloudOrderRequest = typeof POST.types.RequestOutput;
export type CloudOrderResponse = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
