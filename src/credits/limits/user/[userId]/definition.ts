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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { USER_CREDIT_LIMITS_ALIAS } from "../../constants";
import {
  LimitRequestStatus,
  LimitRequestStatusOptions,
  LimitSource,
  LimitSourceOptions,
} from "../../enum";
import {
  limitAmountSchema,
  limitEndpointBase,
  limitExamples,
  limitRequestSchema,
  limitStateSchema,
} from "../../fields";
import { scopedTranslation } from "../../i18n";

const UserLimits = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.UserLimits })),
);
const UserLimitsChange = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.UserLimitsChange })),
);

const base = {
  ...limitEndpointBase,
  path: ["credits", "limits", "user", "[userId]"],
  allowedRoles: [UserRole.ADMIN],
} as const;

const userId = requestUrlPathParamsField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  listEndpoint: async () =>
    (await import("@/users/list/definition")).default.GET,
  labelField: "email",
  label: "fields.userId",
  description: "fields.userIdHint",
  schema: z.uuid(),
});

const source = z.enum(LimitSource).optional();
const amount = limitAmountSchema.optional();

const response = {
  name: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.user",
    schema: z.string(),
  }),
  exempt: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.exempt",
    schema: z.boolean(),
  }),
  locked: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.locked",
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
};

const example = {
  name: "Anna Example",
  exempt: false,
  locked: false,
  timeZone: limitExamples.timeZone,
  limits: limitExamples.limits,
  request: limitExamples.request,
};
const params = { userId: "8d6a3a52-6a3c-4c7e-a7c4-0f6b9a1c2d3e" };

const { GET } = createEndpoint({
  ...base,
  method: Methods.GET,
  aliases: [USER_CREDIT_LIMITS_ALIAS],
  title: "user.title",
  titleShort: "user.title",
  description: "user.description",
  fields: customWidgetObject({
    render: UserLimits,
    usage: { request: "urlPathParams", response: true },
    children: { userId, ...response },
  }),
  examples: {
    urlPathParams: { default: params },
    responses: { default: example },
  },
});

const { PATCH } = createEndpoint({
  ...base,
  method: Methods.PATCH,
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF],
  aliases: ["user-credit-limits-change"],
  title: "user.changeTitle",
  titleShort: "user.changeTitle",
  description: "user.changeDescription",
  fields: customWidgetObject({
    render: UserLimitsChange,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      userId,
      daySource: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.daySource",
        options: LimitSourceOptions,
        schema: source,
      }),
      day: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.day",
        schema: amount,
      }),
      weekSource: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.weekSource",
        options: LimitSourceOptions,
        schema: source,
      }),
      week: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.week",
        schema: amount,
      }),
      monthSource: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.monthSource",
        options: LimitSourceOptions,
        schema: source,
      }),
      month: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.month",
        schema: amount,
      }),
      requestId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.requestId",
        schema: z.uuid().optional(),
      }),
      decision: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.decision",
        options: LimitRequestStatusOptions,
        schema: z
          .enum([LimitRequestStatus.APPROVED, LimitRequestStatus.DECLINED])
          .optional(),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.note",
        schema: z.string().trim().max(1000).optional(),
      }),
      ...response,
    },
  }),
  examples: {
    urlPathParams: { default: params, approve: params },
    requests: {
      default: { daySource: LimitSource.OWN, day: 300 },
      approve: {
        requestId: limitExamples.request.id,
        decision: LimitRequestStatus.APPROVED,
      },
    },
    responses: {
      default: example,
      approve: { ...example, request: null },
    },
  },
});

const endpoints = { GET, PATCH };
export default endpoints;
export type UserLimitsOutput = typeof GET.types.ResponseOutput;
export type UserLimitsChangeInput = typeof PATCH.types.RequestOutput;
