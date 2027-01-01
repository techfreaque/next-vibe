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

import { CREDIT_LIMITS_ALIAS } from "./constants";
import { LimitMode } from "./enum";
import {
  limitAmountSchema,
  limitEndpointBase,
  limitSettingsSchema,
  timeZoneSchema,
} from "./fields";
import { scopedTranslation } from "./i18n";

const LimitSettings = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LimitSettings })),
);
const LimitSettingsChange = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LimitSettingsChange })),
);

const base = {
  ...limitEndpointBase,
  path: ["credits", "limits"],
  allowedRoles: [UserRole.ADMIN],
} as const;

const settings = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "fields.limits",
  schema: limitSettingsSchema,
});

const example = {
  settings: {
    mode: LimitMode.ASK,
    timeZone: "Europe/Berlin",
    day: 100,
    week: 500,
    month: 1500,
    locked: false,
    openRequests: 1,
    own: [
      {
        userId: "8d6a3a52-6a3c-4c7e-a7c4-0f6b9a1c2d3e",
        name: "Anna Example",
        email: "anna@example.com",
        day: 300,
        month: null,
      },
    ],
  },
};

const { GET } = createEndpoint({
  ...base,
  method: Methods.GET,
  aliases: [CREDIT_LIMITS_ALIAS],
  title: "settings.title",
  titleShort: "settings.title",
  description: "settings.description",
  admin: { role: "destination" },
  fields: customWidgetObject({
    render: LimitSettings,
    usage: { response: true },
    children: { settings },
  }),
  examples: { responses: { default: example } },
});

const { PATCH } = createEndpoint({
  ...base,
  method: Methods.PATCH,
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF],
  aliases: ["credit-limits-change"],
  title: "settings.changeTitle",
  titleShort: "settings.changeTitle",
  description: "settings.changeDescription",
  fields: customWidgetObject({
    render: LimitSettingsChange,
    usage: { request: "data", response: true },
    children: {
      day: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.day",
        description: "settings.startsDay",
        schema: limitAmountSchema.nullable().optional(),
      }),
      week: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.week",
        description: "settings.startsWeek",
        schema: limitAmountSchema.nullable().optional(),
      }),
      month: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.month",
        description: "settings.startsMonth",
        schema: limitAmountSchema.nullable().optional(),
      }),
      timeZone: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TIMEZONE,
        label: "fields.timeZone",
        description: "settings.timeZoneHint",
        schema: timeZoneSchema.optional(),
      }),
      settings,
    },
  }),
  examples: {
    requests: {
      default: { day: 100, week: 500, month: 1500 },
      noDailyLimit: { day: null },
    },
    responses: { default: example, noDailyLimit: example },
  },
});

const endpoints = { GET, PATCH };
export default endpoints;
export type LimitSettingsChangeInput = typeof PATCH.types.RequestOutput;
