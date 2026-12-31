/** GET: is the name free, and what does the first invoice say for this customer. */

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
  CloudNameState,
  CloudNameStateDB,
  CloudPaymentMethod,
  CloudPaymentMethodDB,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { cloudErrorTypes } from "../shared/endpoint-basics";

const CloudCheckWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CloudCheckWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibewerk", "cloud", "check"],
  aliases: ["vibewerk-cloud-check"],
  title: "check.title" as const,
  titleShort: "check.title" as const,
  description: "check.description" as const,
  category: "companies",
  subCategory: "Company Management",
  icon: "cloud" as const,
  tags: ["tags.cloud" as const],
  // Only signed-in people: nobody else can ask which names are in use.
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN],
  fields: customWidgetObject({
    render: CloudCheckWidget,
    usage: { request: "data", response: true },
    children: {
      instanceName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        includeInCacheKey: true,
        fieldType: FieldDataType.TEXT,
        label: "fields.instanceName.label" as const,
        placeholder: "fields.instanceName.placeholder" as const,
        schema: z.string().trim().max(60).optional(),
      }),
      country: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        includeInCacheKey: true,
        fieldType: FieldDataType.COUNTRY_SELECT,
        label: "fields.country.label" as const,
        schema: z
          .string()
          .trim()
          .toUpperCase()
          .regex(/^([A-Z]{2})?$/)
          .optional(),
      }),
      vatNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        includeInCacheKey: true,
        fieldType: FieldDataType.TEXT,
        label: "fields.vatNumber.label" as const,
        description: "fields.vatNumber.description" as const,
        schema: z.string().trim().max(50).optional(),
      }),

      name: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.name" as const,
        schema: z.enum(CloudNameStateDB).nullable(),
      }),
      open: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.open" as const,
        schema: z.boolean(),
      }),
      methods: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.methods" as const,
        schema: z.array(z.enum(CloudPaymentMethodDB)),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.currency" as const,
        schema: z.string(),
      }),
      setup: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.setup" as const,
        schema: z.number(),
      }),
      monthly: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.monthly" as const,
        schema: z.number(),
      }),
      taxRate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.taxRate" as const,
        schema: z.number().nullable(),
      }),
      tax: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.tax" as const,
        schema: z.number().nullable(),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.total" as const,
        schema: z.number().nullable(),
      }),
      notice: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.notice" as const,
        schema: z.string().nullable(),
      }),
    },
  }),
  errorTypes: cloudErrorTypes,
  successTypes: {
    title: "check.success.title" as const,
    description: "check.success.description" as const,
  },
  examples: {
    requests: { default: { instanceName: "muster", country: "DE" } },
    responses: {
      default: {
        name: CloudNameState.FREE,
        open: true,
        methods: [CloudPaymentMethod.TRANSFER],
        currency: "EUR",
        setup: 1500,
        monthly: 190,
        taxRate: 0.19,
        tax: 321.1,
        total: 2011.1,
        notice: null,
      },
    },
  },
});

export type CloudCheckRequest = typeof GET.types.RequestOutput;
export type CloudCheckResponse = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
