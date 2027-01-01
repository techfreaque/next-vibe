/**
 * Public Free-Tier Daily Cap Endpoint Definition
 * GET: view today's spend + cap (admin only)
 * POST: update cap amount (admin only)
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  CREDITS_PUBLIC_CAP_ALIAS,
  DEFAULT_ALERTS,
  DEFAULT_PACING,
  HOURLY_SLOTS,
  PUBLIC_CAP_CREDIT_UPPER_BOUND,
  PUBLIC_CAP_RULES,
} from "./constants";
import { scopedTranslation } from "./i18n";
import { FREE_TIER_STAGES } from "./pacing";

const PublicCapContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PublicCapContainer })),
);
const PublicCapUpdateContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PublicCapUpdateContainer })),
);

const percentSchema = z.number().min(0).max(100);
const tierLimitSchema = z.number().min(0).lt(PUBLIC_CAP_CREDIT_UPPER_BOUND);
const windowDateSchema = dateSchema.refine((date) =>
  Number.isFinite(date.getTime()),
);
const ruleSchema = z.enum(PUBLIC_CAP_RULES);
const pacingSchemas = {
  hourlyWeights: z.array(percentSchema).length(HOURLY_SLOTS),
  promptPercent: percentSchema,
  limitedPercent: percentSchema,
  slotFullPercent: percentSchema,
  guestDailyLimit: tierLimitSchema,
  accountDailyLimit: tierLimitSchema,
  newsletterDailyLimit: tierLimitSchema,
  exhaustedPercent: percentSchema,
  taperStartPercent: percentSchema,
  taperRequestPercent: percentSchema,
  taperMinCredits: tierLimitSchema,
};
const alertSchemas = {
  hourlyAlertEnabled: z.boolean(),
  hourlyDigestHours: z.number().int().min(1).max(24),
};

const dashboard = dashboardFields(scopedTranslation, {
  period: "get.funnel.content",
});

// ── GET ───────────────────────────────────────────────────────────────────

const { GET } = createEndpoint({
  scopedTranslation,
  path: ["credits", "public-cap"],
  aliases: [CREDITS_PUBLIC_CAP_ALIAS] as const,
  category: "credits" as const,
  subCategory: "Management" as const,
  tags: ["tags.publicCap" as const, "tags.admin" as const],
  icon: "shield" as const,
  allowedRoles: [UserRole.ADMIN] as const,

  method: Methods.GET,
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,

  fields: customWidgetObject({
    render: PublicCapContainer,
    usage: { request: "data", response: true } as const,
    children: {
      ...dashboard,
      view: { ...dashboard.view, schema: dashboard.view.schema.optional() },
      ...senseSourceRequestFields(scopedTranslation, {
        range: "get.funnel.content",
        figures: "get.title",
      }),
      dailyBudget: senseFigureField(scopedTranslation, "goal", {
        label: "get.capAmount.content",
      }),
      allFreeUse: senseFigureField(scopedTranslation, "goal", {
        label: "get.allFreeUse.content",
      }),
      hourlyBudget: senseFigureField(scopedTranslation, "goal", {
        label: "get.slotPressurePercent.content",
      }),
      capStage: senseFigureField(scopedTranslation, "status", {
        label: "get.stage.content",
      }),
      spentCredits: senseFigureField(scopedTranslation, "scalar", {
        label: "get.spendToday.content",
      }),
      remainingCredits: senseFigureField(scopedTranslation, "scalar", {
        label: "get.remainingToday.content",
      }),
      visitorLimit: senseFigureField(scopedTranslation, "scalar", {
        label: "get.perLeadCap.content",
      }),
      ipLimit: senseFigureField(scopedTranslation, "scalar", {
        label: "get.perIpCap.content",
      }),
      stageConversions: senseFigureField(scopedTranslation, "records", {
        label: "get.funnel.content",
      }),
      spenders: senseFigureField(scopedTranslation, "records", {
        label: "get.topSpenders.content",
      }),
      capEvents: senseFigureField(scopedTranslation, "records", {
        label: "get.recentEvents.content",
      }),

      spendToday: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.spendToday.content" as const,
        schema: z.number(),
      }),
      capAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.capAmount.content" as const,
        schema: z.number(),
      }),
      freeUse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.allFreeUse.content" as const,
        schema: z.object({
          buyers: z.number(),
          total: z.number(),
          ceiling: z.number(),
          poolToday: z.number(),
        }),
      }),
      remainingToday: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.remainingToday.content" as const,
        schema: z.number(),
      }),
      percentUsed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.percentUsed.content" as const,
        schema: z.number(),
      }),
      lastResetAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.lastResetAt.content" as const,
        schema: dateSchema,
      }),
      capExceeded: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.capExceeded.content" as const,
        schema: z.boolean(),
      }),
      perLeadCap: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.perLeadCap.content" as const,
        schema: z.number(),
      }),
      perIpCap: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.perIpCap.content" as const,
        schema: z.number(),
      }),
      stage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.stage.content" as const,
        schema: z.enum(FREE_TIER_STAGES),
      }),
      slotHourUtc: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.slotHourUtc.content" as const,
        schema: z.number().int().min(0).max(23),
      }),
      slotBudget: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.slotBudget.content" as const,
        schema: z.number(),
      }),
      slotCarryOver: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.slotCarryOver.content" as const,
        schema: z.number(),
      }),
      slotAvailable: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.slotAvailable.content" as const,
        schema: z.number(),
      }),
      slotSpend: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.slotSpend.content" as const,
        schema: z.number(),
      }),
      slotPressurePercent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.slotPressurePercent.content" as const,
        schema: z.number(),
      }),
      nextSlotAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.nextSlotAt.content" as const,
        schema: dateSchema,
      }),
      slotReleased: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.slotReleased.content" as const,
        schema: z.number(),
      }),
      slotReleaseStep: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.slotReleaseStep.content" as const,
        schema: z.object({
          step: z.number().int().min(1),
          steps: z.number().int().min(1),
        }),
      }),
      nextReleaseAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.nextReleaseAt.content" as const,
        schema: dateSchema,
      }),
      stageSwitchedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.stageSwitchedAt.content" as const,
        schema: dateSchema.nullable(),
      }),
      rule: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "settings.rule" as const,
        schema: ruleSchema,
      }),
      plan: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "settings.rules.plan" as const,
        schema: z
          .object({
            roomPercent: z.number(),
            newPeopleHourSpend: z.number(),
            newPeopleHourLimit: z.number(),
          })
          .nullable(),
      }),
      pacing: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "settings.pacing" as const,
        schema: z.object(pacingSchemas),
      }),
      newcomersFirst: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "settings.newcomersFirst" as const,
        schema: z
          .object({
            from: dateSchema,
            until: dateSchema,
            credits: z.number(),
          })
          .nullable(),
      }),
      alerts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "settings.alerts" as const,
        schema: z.object(alertSchemas),
      }),
      stageThresholds: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.stageThresholds.content" as const,
        schema: z.object({
          prompt: z.number(),
          limited: z.number(),
          slotFull: z.number(),
        }),
      }),
      tierDailyLimits: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.tierDailyLimits.content" as const,
        schema: z.object({
          guest: z.number(),
          account: z.number(),
          accountNewsletter: z.number(),
        }),
      }),
      funnel: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.funnel.content" as const,
        schema: z.array(
          z.object({
            stage: z.enum(FREE_TIER_STAGES),
            visitors: z.number(),
            shown: z.number(),
            clicked: z.number(),
            dismissed: z.number(),
            notifyRequests: z.number(),
            notifySent: z.number(),
            signups: z.number(),
            newsletterConfirmations: z.number(),
            checkouts: z.number(),
          }),
        ),
      }),
      topSpenders: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.topSpenders.content" as const,
        schema: z.array(
          z.object({ kind: z.string(), key: z.string(), spend: z.number() }),
        ),
      }),
      recentEvents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.recentEvents.content" as const,
        schema: z.array(
          z.object({
            kind: z.string(),
            leadId: z.string(),
            ipHash: z.string(),
            model: z.string(),
            cost: z.number(),
            createdAt: dateSchema,
          }),
        ),
      }),
    },
  }),

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title" as const,
      description: "get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title" as const,
      description: "get.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title" as const,
      description: "get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title" as const,
      description: "get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title" as const,
      description: "get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title" as const,
      description: "get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title" as const,
      description: "get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title" as const,
      description: "get.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title" as const,
      description: "get.errors.conflict.description" as const,
    },
  },

  examples: {
    requests: { default: {} },
    responses: {
      default: {
        spendToday: 123,
        capAmount: 500,
        freeUse: { buyers: 40, total: 163, ceiling: 18_000, poolToday: 500 },
        remainingToday: 377,
        percentUsed: 24.6,
        lastResetAt: "2026-03-07T00:00:00.000Z",
        capExceeded: false,
        perLeadCap: 70,
        perIpCap: 130,
        stage: "limited",
        rule: "plan",
        plan: {
          roomPercent: 80,
          newPeopleHourSpend: 21,
          newPeopleHourLimit: 50,
        },
        slotHourUtc: 10,
        slotBudget: 20.83,
        slotCarryOver: 85.5,
        slotAvailable: 106.33,
        slotSpend: 60,
        slotPressurePercent: 56.4,
        nextSlotAt: "2026-03-07T11:00:00.000Z",
        slotReleased: 70.89,
        slotReleaseStep: { step: 4, steps: 6 },
        nextReleaseAt: "2026-03-07T10:40:00.000Z",
        stageSwitchedAt: "2026-03-07T10:41:00.000Z",
        stageThresholds: {
          prompt: DEFAULT_PACING.promptPercent / 100,
          limited: DEFAULT_PACING.limitedPercent / 100,
          slotFull: DEFAULT_PACING.slotFullPercent / 100,
        },
        tierDailyLimits: {
          guest: DEFAULT_PACING.guestDailyLimit,
          account: DEFAULT_PACING.accountDailyLimit,
          accountNewsletter: DEFAULT_PACING.newsletterDailyLimit,
        },
        pacing: DEFAULT_PACING,
        newcomersFirst: null,
        alerts: DEFAULT_ALERTS,
        funnel: [
          {
            stage: "prompt",
            visitors: 40,
            shown: 44,
            clicked: 9,
            dismissed: 12,
            notifyRequests: 0,
            notifySent: 0,
            signups: 5,
            newsletterConfirmations: 2,
            checkouts: 1,
          },
        ],
        topSpenders: [{ kind: "lead", key: "lead-123", spend: 12.5 }],
        recentEvents: [
          {
            kind: "lead-cap",
            leadId: "lead-123",
            ipHash: "ab12cd34ef56ab12",
            model: "gpt-5",
            cost: 1.5,
            createdAt: "2026-03-07T10:00:00.000Z",
          },
        ],
      },
    },
  },
});

// ── POST ──────────────────────────────────────────────────────────────────

const capAmountSchema = z.coerce
  .number()
  .positive()
  .lt(PUBLIC_CAP_CREDIT_UPPER_BOUND);

const { POST } = createEndpoint({
  scopedTranslation,
  path: ["credits", "public-cap"],
  category: "credits" as const,
  subCategory: "Management" as const,
  tags: ["tags.publicCap" as const, "tags.admin" as const],
  icon: "shield" as const,
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF] as const,

  method: Methods.POST,
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,

  fields: customWidgetObject({
    render: PublicCapUpdateContainer,
    usage: { request: "data", response: true } as const,
    children: {
      capAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.capAmount.label" as const,
        description: "post.capAmount.description" as const,
        placeholder: "post.capAmount.placeholder" as const,
        schema: capAmountSchema.optional(),
        columns: 12,
      }),
      perLeadCap: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.perLeadCap.label" as const,
        description: "post.perLeadCap.description" as const,
        placeholder: "post.perLeadCap.placeholder" as const,
        schema: capAmountSchema.optional(),
        columns: 6,
      }),
      perIpCap: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.perIpCap.label" as const,
        description: "post.perIpCap.description" as const,
        placeholder: "post.perIpCap.placeholder" as const,
        schema: capAmountSchema.optional(),
        columns: 6,
      }),
      rule: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "settings.rule" as const,
        description: "settings.ruleHint" as const,
        options: [
          { value: "plan", label: "settings.rules.plan" as const },
          { value: "hours", label: "settings.rules.hours" as const },
        ],
        schema: ruleSchema.optional(),
      }),
      hourlyWeights: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "settings.hourlyWeights" as const,
        schema: pacingSchemas.hourlyWeights.optional(),
      }),
      promptPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "settings.promptPercent" as const,
        schema: pacingSchemas.promptPercent.optional(),
      }),
      limitedPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "settings.limitedPercent" as const,
        schema: pacingSchemas.limitedPercent.optional(),
      }),
      slotFullPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "settings.slotFullPercent" as const,
        schema: pacingSchemas.slotFullPercent.optional(),
      }),
      guestDailyLimit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "settings.guestDailyLimit" as const,
        schema: pacingSchemas.guestDailyLimit.optional(),
      }),
      accountDailyLimit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "settings.accountDailyLimit" as const,
        schema: pacingSchemas.accountDailyLimit.optional(),
      }),
      newsletterDailyLimit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "settings.newsletterDailyLimit" as const,
        schema: pacingSchemas.newsletterDailyLimit.optional(),
      }),
      exhaustedPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "settings.exhaustedPercent" as const,
        schema: pacingSchemas.exhaustedPercent.optional(),
      }),
      taperStartPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "settings.taperStartPercent" as const,
        schema: pacingSchemas.taperStartPercent.optional(),
      }),
      taperRequestPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "settings.taperRequestPercent" as const,
        schema: pacingSchemas.taperRequestPercent.optional(),
      }),
      taperMinCredits: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "settings.taperMinCredits" as const,
        schema: pacingSchemas.taperMinCredits.optional(),
      }),
      newcomersFirstFrom: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATETIME,
        label: "settings.newcomersFirstFrom" as const,
        schema: windowDateSchema.nullable().optional(),
      }),
      newcomersFirstUntil: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATETIME,
        label: "settings.newcomersFirstUntil" as const,
        schema: windowDateSchema.nullable().optional(),
      }),
      newcomersFirstCredits: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "settings.newcomersFirstCredits" as const,
        schema: tierLimitSchema.optional(),
      }),
      hourlyAlertEnabled: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "settings.hourlyAlertEnabled" as const,
        schema: alertSchemas.hourlyAlertEnabled.optional(),
      }),
      hourlyDigestHours: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "settings.hourlyDigestHours" as const,
        schema: alertSchemas.hourlyDigestHours.optional(),
      }),
      message: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.message.content" as const,
        schema: z.string(),
      }),
    },
  }),

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation.title" as const,
      description: "post.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.network.title" as const,
      description: "post.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.unauthorized.title" as const,
      description: "post.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title" as const,
      description: "post.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.notFound.title" as const,
      description: "post.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title" as const,
      description: "post.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown.title" as const,
      description: "post.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unsavedChanges.title" as const,
      description: "post.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.conflict.title" as const,
      description: "post.errors.conflict.description" as const,
    },
  },

  examples: {
    requests: {
      default: { capAmount: 500 },
    },
    responses: {
      default: { message: "Daily cap updated to 500 credits" },
    },
  },
});

const definitions = { GET, POST } as const;
export default definitions;

export type PublicCapGetRequestOutput = typeof GET.types.RequestOutput;
export type PublicCapGetResponseOutput = typeof GET.types.ResponseOutput;
export type PublicCapPostRequestOutput = typeof POST.types.RequestOutput;
export type PublicCapPostResponseOutput = typeof POST.types.ResponseOutput;
