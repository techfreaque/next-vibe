/**
 * Free-Tier Funnel Endpoint Definition
 * GET: the visitor's free-tier prompt right now: hourly slot stage, own tier,
 *      which next step to offer (sign up, newsletter, plan) and the limits.
 * POST: record a prompt event (shown, clicked, dismissed) or ask for an email
 *       when the next hourly slot opens (signed-in, not Microsoft consumer mail).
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
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { FREE_CREDIT_SIGNED_IN_TOTAL } from "@/products/constants";

import { TIER_DAILY_LIMIT } from "../constants";
import { FREE_TIER_STAGES } from "../pacing";
import {
  CREDITS_FREE_TIER_FUNNEL_ALIAS,
  FUNNEL_CLIENT_METRICS,
  FUNNEL_PROMPTS,
} from "./constants";
import { scopedTranslation } from "./i18n";

const FreeTierFunnelWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.FreeTierFunnelWidget })),
);
const FreeTierFunnelEventWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.FreeTierFunnelEventWidget })),
);

/** Guests and free accounts see prompts; the chat asks on every surface. */
const VISITOR_ROLES = [
  UserRole.PUBLIC,
  UserRole.CUSTOMER,
  UserRole.ADMIN,
  UserRole.AI_TOOL_OFF,
] as const;

const errorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title",
    description: "errors.validation.description",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title",
    description: "errors.network.description",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title",
    description: "errors.unauthorized.description",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title",
    description: "errors.forbidden.description",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title",
    description: "errors.notFound.description",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title",
    description: "errors.server.description",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.server.title",
    description: "errors.server.description",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.server.title",
    description: "errors.server.description",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.server.title",
    description: "errors.server.description",
  },
} as const;

export const FREE_TIERS = ["guest", "account", "accountNewsletter"] as const;
export const FUNNEL_PROMPT_REASONS = ["halfUsed", "busy", "limited"] as const;
const PERSONAL_PROMPTS = ["signup", "newsletter", "plan"] as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["credits", "public-cap", "funnel"],
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  category: "credits" as const,
  subCategory: "Credits" as const,
  icon: "gift",
  tags: ["tags.credits", "tags.freeTier"],
  allowedRoles: VISITOR_ROLES,
  aliases: [CREDITS_FREE_TIER_FUNNEL_ALIAS],
  fields: customWidgetObject({
    render: FreeTierFunnelWidget,
    usage: { response: true } as const,
    children: {
      stage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.stage",
        schema: z.enum(FREE_TIER_STAGES),
      }),
      nextSlotAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.nextSlotAt",
        schema: dateSchema,
      }),
      tier: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.tier",
        schema: z.enum(FREE_TIERS),
      }),
      prompt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.prompt",
        schema: z.enum(PERSONAL_PROMPTS).nullable(),
      }),
      promptReason: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.promptReason",
        schema: z.enum(FUNNEL_PROMPT_REASONS).nullable(),
      }),
      freeAllowance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.freeAllowance",
        schema: z.number(),
      }),
      freeLeft: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.freeLeft",
        schema: z.number(),
      }),
      dailyLimit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.dailyLimit",
        schema: z.number(),
      }),
      nextDailyLimit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.nextDailyLimit",
        schema: z.number().nullable(),
      }),
      notifyAvailable: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.notifyAvailable",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },
  examples: {
    responses: {
      default: {
        stage: "limited",
        nextSlotAt: "2026-12-14T19:00:00.000Z",
        tier: "guest",
        prompt: "signup",
        promptReason: "limited",
        freeAllowance: 20,
        freeLeft: 8,
        dailyLimit: TIER_DAILY_LIMIT.guest,
        nextDailyLimit: TIER_DAILY_LIMIT.account,
        notifyAvailable: false,
      },
      account: {
        stage: "normal",
        nextSlotAt: "2026-12-14T19:00:00.000Z",
        tier: "account",
        prompt: "newsletter",
        promptReason: "halfUsed",
        freeAllowance: FREE_CREDIT_SIGNED_IN_TOTAL,
        freeLeft: 15,
        dailyLimit: TIER_DAILY_LIMIT.account,
        nextDailyLimit: TIER_DAILY_LIMIT.accountNewsletter,
        notifyAvailable: true,
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  // Own guard: prompt events are stored under an id derived from the
  // client event id (a repeat is dropped), and the slot mail is one per slot.
  idempotencyKey: false,
  path: ["credits", "public-cap", "funnel"],
  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  category: "credits" as const,
  subCategory: "Credits" as const,
  icon: "gift",
  tags: ["tags.credits", "tags.freeTier"],
  allowedRoles: VISITOR_ROLES,
  aliases: ["free-tier-funnel-event"],
  fields: customWidgetObject({
    render: FreeTierFunnelEventWidget,
    usage: { request: "data", response: true } as const,
    children: {
      metric: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.metric.label",
        description: "post.metric.description",
        schema: z.enum(FUNNEL_CLIENT_METRICS),
      }),
      stage: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.stage.label",
        description: "post.stage.description",
        schema: z.enum(FREE_TIER_STAGES),
      }),
      prompt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.prompt.label",
        description: "post.prompt.description",
        schema: z.enum(FUNNEL_PROMPTS),
      }),
      clientEventId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.clientEventId",
        hidden: true,
        schema: z.uuid().optional(),
      }),
      recorded: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.recorded",
        schema: z.boolean(),
      }),
      notifyAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.notifyAt",
        schema: dateSchema.nullable(),
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "post.success.title",
    description: "post.success.description",
  },
  examples: {
    requests: {
      default: { metric: "shown", stage: "prompt", prompt: "signup" },
      notify: { metric: "notify", stage: "slotFull", prompt: "slotFull" },
    },
    responses: {
      default: { recorded: true, notifyAt: null },
      notify: { recorded: true, notifyAt: "2026-12-14T19:00:00.000Z" },
    },
  },
});

export type FreeTierFunnelGetResponseOutput = typeof GET.types.ResponseOutput;
export type FreeTierFunnelPostRequestOutput = typeof POST.types.RequestOutput;
export type FreeTierFunnelPostResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { GET, POST } as const;
export default definitions;
