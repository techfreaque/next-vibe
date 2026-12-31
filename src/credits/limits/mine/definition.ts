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

import { MY_CREDIT_LIMITS_ALIAS } from "../constants";
import {
  LimitMode,
  LimitModeDB,
  LimitWindow,
  LimitWindowOptions,
} from "../enum";
import {
  limitAmountSchema,
  limitEndpointBase,
  limitExamples,
  limitRequestSchema,
  limitStateSchema,
} from "../fields";
import { scopedTranslation } from "../i18n";

const MyLimits = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MyLimits })),
);
const LimitRequestForm = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LimitRequestForm })),
);

const base = {
  ...limitEndpointBase,
  subCategory: "Credits",
  path: ["credits", "limits", "mine"],
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN],
} as const;

const { GET } = createEndpoint({
  ...base,
  method: Methods.GET,
  aliases: [MY_CREDIT_LIMITS_ALIAS],
  title: "mine.title",
  titleShort: "mine.title",
  description: "mine.description",
  fields: customWidgetObject({
    render: MyLimits,
    usage: { response: true },
    children: {
      mode: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.mode",
        schema: z.enum(LimitModeDB),
      }),
      exempt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.exempt",
        schema: z.boolean(),
      }),
      timeZone: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.timeZone",
        schema: z.string(),
      }),
      limits: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.limits",
        schema: z.array(limitStateSchema),
      }),
      request: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.request",
        schema: limitRequestSchema.nullable(),
      }),
    },
  }),
  examples: {
    responses: {
      default: {
        mode: LimitMode.ASK,
        exempt: false,
        timeZone: limitExamples.timeZone,
        limits: limitExamples.limits,
        request: limitExamples.request,
      },
    },
  },
});

const { POST } = createEndpoint({
  ...base,
  method: Methods.POST,
  aliases: ["credit-limit-request"],
  title: "mine.formTitle",
  titleShort: "mine.formTitle",
  description: "mine.postDescription",
  successTypes: {
    title: "success.sent",
    description: "success.sentHint",
  },
  fields: customWidgetObject({
    render: LimitRequestForm,
    usage: { request: "data", response: true },
    children: {
      window: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.window",
        options: LimitWindowOptions,
        schema: z.enum(LimitWindow),
      }),
      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.amount",
        schema: limitAmountSchema,
      }),
      reason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.reason",
        schema: z.string().trim().min(1).max(1000),
      }),
      request: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.request",
        schema: limitRequestSchema,
      }),
    },
  }),
  examples: {
    requests: {
      default: {
        window: LimitWindow.DAY,
        amount: 300,
        reason: limitExamples.request.reason,
      },
    },
    responses: { default: { request: limitExamples.request } },
  },
});

const endpoints = { GET, POST };
export default endpoints;
export type MyLimitsOutput = typeof GET.types.ResponseOutput;
export type LimitRequestInput = typeof POST.types.RequestOutput;
