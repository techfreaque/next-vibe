/**
 * Daily sign-up mail (alias signup-daily-mail).
 * One mail a night with the new accounts of the day, in place of one mail per
 * account. Without `send` it shows the same numbers and mails nobody.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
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
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const SignupDailyMailWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SignupDailyMailWidget })),
);

const failed = {
  title: "errors.failed.title",
  description: "errors.failed.description",
} as const;

const countSchema = z.object({
  day: z.number(),
  before: z.number(),
  /** Per day, over the seven days before. */
  average: z.number(),
});
const groupsSchema = z.array(countSchema.extend({ name: z.string() }));

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["users", "stats", "daily-mail"],
  aliases: ["signup-daily-mail"],
  title: "title",
  titleShort: "titleShort",
  description: "description",
  category: "account",
  subCategory: "userStats",
  icon: "mail",
  tags: ["titleShort"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],
  fields: customWidgetObject({
    render: SignupDailyMailWidget,
    usage: { request: "data", response: true },
    children: {
      day: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "day.label",
        description: "day.description",
        schema: dateSchema.optional(),
      }),
      send: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "send.label",
        description: "send.description",
        schema: z.boolean().default(false),
      }),
      subject: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: z.string(),
      }),
      sent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "sent",
        schema: z.boolean(),
      }),
      accounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "figures.accounts",
        schema: countSchema,
      }),
      automated: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "figures.automated",
        schema: countSchema,
      }),
      verified: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "figures.verified",
        schema: countSchema,
      }),
      sources: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "sources",
        schema: groupsSchema,
      }),
      countries: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "countries",
        schema: groupsSchema,
      }),
      submit: submitButton(scopedTranslation, {
        label: "submit",
        usage: { request: "data" },
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: failed,
    [EndpointErrorTypes.FORBIDDEN]: failed,
    [EndpointErrorTypes.SERVER_ERROR]: failed,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failed,
    [EndpointErrorTypes.VALIDATION_FAILED]: failed,
    [EndpointErrorTypes.NOT_FOUND]: failed,
    [EndpointErrorTypes.CONFLICT]: failed,
    [EndpointErrorTypes.NETWORK_ERROR]: failed,
    [EndpointErrorTypes.UNSAVED_CHANGES]: failed,
  },
  successTypes: { title: "success.title", description: "success.description" },
  examples: {
    requests: { default: { send: false } },
    responses: {
      default: {
        subject: "412 new accounts on Nov 3, 2026, 398 the day before",
        sent: false,
        accounts: { day: 412, before: 398, average: 405.4 },
        automated: { day: 30, before: 12, average: 15.1 },
        verified: { day: 371, before: 360, average: 366 },
        sources: [{ name: "google.com", day: 72, before: 95, average: 88.3 }],
        countries: [{ name: "Germany", day: 41, before: 38, average: 36.7 }],
      },
    },
  },
});

export type SignupDailyMailRequest = typeof POST.types.RequestOutput;
export type SignupDailyMailResponse = typeof POST.types.ResponseOutput;
export type DayCount = z.infer<typeof countSchema>;

const definitions = { POST };
export default definitions;
