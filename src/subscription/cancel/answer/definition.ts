/**
 * Why a plan was canceled, asked once it IS canceled. GET reads the
 * cancellation and what the page needs for its questions, POST saves the whole
 * answer on every tap. A signed link from the confirmation mail works without
 * signing in.
 */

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
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { CancellationReason, SubscriptionPlan } from "@/subscription/enum";

import { FOLLOW_UP_TEXT_MAX } from "./constants";
import { cancellationAnswerErrors } from "./errors";
import { scopedTranslation } from "./i18n";
import { ANSWER_REASONS, REASON_KEYS } from "./reasons";

const CancelAnswerWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CancelAnswerWidget })),
);

const reasonSchema = z.enum(ANSWER_REASONS);

const cancellationSchema = z.object({
  id: z.uuid(),
  plan: z.enum(SubscriptionPlan),
  /** The last day the plan works. Null when it is over already. */
  accessUntil: z.iso.datetime().nullable(),
  /** A confirmation goes to the customer's address. */
  mailed: z.boolean(),
  reasons: z.array(reasonSchema),
  followUpChoices: z.array(z.string()),
  followUpText: z.string().nullable(),
  threadId: z.uuid().nullable(),
  /** Models this customer used lately, newest first. Empty for a mail link. */
  models: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      chats: z.array(z.object({ id: z.uuid(), title: z.string() })),
    }),
  ),
  /** What this customer's credits went into. Null for a mail link. */
  spent: z
    .object({
      /** Most credits first. */
      models: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          /** What an answer cost this customer on average. */
          creditsPerAnswer: z.number(),
          /** Same class, clearly less for the answers this customer got. */
          cheaper: z
            .object({ name: z.string(), credits: z.number() })
            .nullable(),
        }),
      ),
      pictures: z.boolean(),
      videos: z.boolean(),
    })
    .nullable(),
});

const shared = {
  scopedTranslation,
  path: ["subscription", "cancel", "answer"],
  icon: "package-x",
  category: "payments",
  subCategory: "Management",
  tags: ["tool.tag"],
  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ],
  errorTypes: cancellationAnswerErrors,
} as const;

const { GET } = createEndpoint({
  ...shared,
  method: Methods.GET,
  title: "tool.readTitle",
  titleShort: "tool.readTitle",
  description: "tool.readDescription",
  aliases: ["cancellation-answer"],
  fields: customWidgetObject({
    render: CancelAnswerWidget,
    usage: { request: "data", response: true } as const,
    children: {
      id: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.id",
        description: "fields.idNote",
        schema: z.uuid().optional(),
      }),
      token: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.token",
        description: "fields.tokenNote",
        schema: z.string().max(64).optional(),
      }),
      cancellation: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.cancellation",
        schema: cancellationSchema,
      }),
    },
  }),
  successTypes: {
    title: "tool.readTitle",
    description: "tool.readDescription",
  },
  examples: {
    requests: { default: {} },
    responses: {
      default: {
        cancellation: {
          id: "7c0e9a52-3f0e-4d6b-9a53-1d2f5f6f0a11",
          plan: SubscriptionPlan.SUBSCRIPTION,
          accessUntil: "2027-02-01T12:00:00.000Z",
          mailed: true,
          reasons: [],
          followUpChoices: [],
          followUpText: null,
          threadId: null,
          models: [],
          spent: null,
        },
      },
    },
  },
});

const { POST } = createEndpoint({
  ...shared,
  method: Methods.POST,
  title: "tool.saveTitle",
  titleShort: "tool.saveTitle",
  description: "tool.saveDescription",
  aliases: ["cancellation-answer-save"],
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    usage: { request: "data", response: true } as const,
    children: {
      id: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.id",
        description: "fields.idNote",
        schema: z.uuid().optional(),
      }),
      token: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.token",
        description: "fields.tokenNote",
        schema: z.string().max(64).optional(),
      }),
      reasons: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.MULTISELECT,
        label: "fields.reasons",
        description: "fields.reasonsNote",
        options: ANSWER_REASONS.map((reason) => ({
          value: reason,
          label: `reasons.${REASON_KEYS[reason]}` as const,
        })),
        schema: z.array(reasonSchema).max(ANSWER_REASONS.length),
      }),
      followUpChoices: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TAGS,
        label: "fields.choice",
        description: "fields.choiceNote",
        schema: z.array(z.string().max(100)).max(20).optional(),
      }),
      followUpText: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.text",
        description: "fields.textNote",
        schema: z.string().max(FOLLOW_UP_TEXT_MAX).nullish(),
      }),
      threadId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.chat",
        description: "fields.chatNote",
        schema: z.uuid().nullish(),
      }),
      saved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "page.saved",
        schema: z.boolean(),
      }),
    },
  }),
  successTypes: {
    title: "page.saved",
    description: "page.saved",
  },
  examples: {
    requests: {
      default: {
        reasons: [CancellationReason.TOO_EXPENSIVE],
        followUpChoices: ["pictures"],
      },
    },
    responses: { default: { saved: true } },
  },
});

export type CancellationAnswerGetRequestOutput = typeof GET.types.RequestOutput;
export type CancellationAnswerGetResponseOutput =
  typeof GET.types.ResponseOutput;
export type CancellationAnswerPostRequestOutput =
  typeof POST.types.RequestOutput;
export type CancellationAnswerPostResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { GET, POST } as const;
export default definitions;
