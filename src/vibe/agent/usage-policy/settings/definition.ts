import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  policySourceOptions,
  sourcePolicyEntrySchema,
  usagePolicyChangeRoles,
  usagePolicyErrorTypes,
  usagePolicyRoles,
  userSourceGrantSchema,
} from "../fields";
import { scopedTranslation } from "../i18n";
import {
  defaultSourcePacing,
  pacingOverrideSchema,
  policySourceSchema,
  sourcePacingSchema,
} from "../pacing";

const UsagePolicySettingsWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.UsagePolicySettingsWidget,
  })),
);
const UsagePolicyUpdateWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.UsagePolicyUpdateWidget,
  })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "usage-policy", "settings"],
  aliases: ["usage-policy", "usage-policy-get"],
  title: "settings.get.title",
  titleShort: "settings.get.titleShort",
  description: "settings.get.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["tags.policy"],
  icon: "sliders",
  allowedRoles: usagePolicyRoles,
  options: {
    formOptions: {
      autoSubmit: true,
      debounceMs: 0,
    },
  },
  fields: customWidgetObject({
    render: UsagePolicySettingsWidget,
    noFormElement: true,
    usage: { request: "data", response: true },
    children: {
      refresh: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "settings.get.fields.refresh.label",
        description: "settings.get.fields.refresh.description",
        schema: z.boolean().optional(),
      }),
      policies: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "settings.get.fields.policies.label",
        schema: z.array(sourcePolicyEntrySchema),
      }),
      grants: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "settings.get.fields.grants.label",
        schema: z.array(userSourceGrantSchema),
      }),
      recommend: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "settings.get.fields.recommend.label",
        schema: policySourceSchema.nullable(),
      }),
      recommendOwnerInteractive: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "settings.get.fields.recommendOwnerInteractive.label",
        schema: policySourceSchema.nullable(),
      }),
      evaluatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "settings.get.fields.evaluatedAt.label",
        schema: z.string(),
      }),
    },
  }),
  errorTypes: usagePolicyErrorTypes,
  successTypes: {
    title: "settings.get.success.title",
    description: "settings.get.success.description",
  },
  examples: {
    requests: { default: {} },
    responses: {
      default: {
        policies: [
          {
            source: "codex",
            isSubscription: true,
            pacing: { ...defaultSourcePacing, reservePercent: 10 },
            override: null,
            effectiveReservePercent: 10,
            reason: null,
            eligibleAutonomous: true,
            eligibleOwnerInteractive: true,
            capturedAt: "2026-12-13T10:00:00.000Z",
            weekly: {
              usedPercent: 20,
              targetPercent: 50,
              reservePercent: 10,
              resetsAt: "2026-12-17T00:00:00.000Z",
              autonomousCeilingPercent: 50,
              reason: null,
            },
            fiveHour: null,
            updatedAt: "2026-12-13T10:00:00.000Z",
          },
        ],
        grants: [],
        recommend: "codex",
        recommendOwnerInteractive: "codex",
        evaluatedAt: "2026-12-13T10:00:00.000Z",
      },
    },
  },
});

const { PUT } = createEndpoint({
  scopedTranslation,
  method: Methods.PUT,
  path: ["vibe", "agent", "usage-policy", "settings"],
  aliases: ["usage-policy-set"],
  title: "settings.put.title",
  titleShort: "settings.put.titleShort",
  description: "settings.put.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["tags.policy"],
  icon: "sliders",
  allowedRoles: usagePolicyChangeRoles,
  cli: { firstCliArgKey: "source" },
  fields: customWidgetObject({
    render: UsagePolicyUpdateWidget,
    usage: { request: "data", response: true },
    children: {
      source: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "settings.put.fields.source.label",
        description: "settings.put.fields.source.description",
        options: policySourceOptions,
        schema: policySourceSchema,
      }),
      enabled: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "settings.put.fields.enabled.label",
        description: "settings.put.fields.enabled.description",
        schema: sourcePacingSchema.shape.enabled.optional(),
      }),
      reservePercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "settings.put.fields.reservePercent.label",
        description: "settings.put.fields.reservePercent.description",
        schema: sourcePacingSchema.shape.reservePercent.optional(),
      }),
      resetDayReservePercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "settings.put.fields.resetDayReservePercent.label",
        description: "settings.put.fields.resetDayReservePercent.description",
        schema: sourcePacingSchema.shape.resetDayReservePercent.optional(),
      }),
      burnHours: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "settings.put.fields.burnHours.label",
        description: "settings.put.fields.burnHours.description",
        schema: sourcePacingSchema.shape.burnHours.optional(),
      }),
      timezone: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "settings.put.fields.timezone.label",
        description: "settings.put.fields.timezone.description",
        schema: sourcePacingSchema.shape.timezone.optional(),
      }),
      maxValuePerRunUsd: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "settings.put.fields.maxValuePerRunUsd.label",
        description: "settings.put.fields.maxValuePerRunUsd.description",
        schema: sourcePacingSchema.shape.maxValuePerRunUsd.optional(),
      }),
      weeklyBudgetUsd: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "settings.put.fields.weeklyBudgetUsd.label",
        description: "settings.put.fields.weeklyBudgetUsd.description",
        schema: sourcePacingSchema.shape.weeklyBudgetUsd.optional(),
      }),
      savedSource: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "settings.put.fields.source.label",
        schema: policySourceSchema,
      }),
      pacing: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "settings.get.fields.policies.label",
        schema: sourcePacingSchema,
      }),
      override: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "override.post.fields.override.label",
        schema: pacingOverrideSchema.nullable(),
      }),
      updatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "settings.get.fields.evaluatedAt.label",
        schema: z.string().nullable(),
      }),
    },
  }),
  errorTypes: usagePolicyErrorTypes,
  successTypes: {
    title: "settings.put.success.title",
    description: "settings.put.success.description",
  },
  examples: {
    requests: {
      default: {
        source: "codex",
        enabled: true,
        reservePercent: 10,
        resetDayReservePercent: 1,
        burnHours: 36,
        timezone: "Europe/Vienna",
        maxValuePerRunUsd: null,
        weeklyBudgetUsd: null,
      },
    },
    responses: {
      default: {
        savedSource: "codex",
        pacing: {
          enabled: true,
          reservePercent: 10,
          resetDayReservePercent: 1,
          burnHours: 36,
          timezone: "Europe/Vienna",
          maxValuePerRunUsd: null,
          weeklyBudgetUsd: null,
        },
        override: null,
        updatedAt: "2026-12-13T10:00:00.000Z",
      },
    },
  },
});

export type UsagePolicySettingsGetRequest = typeof GET.types.RequestOutput;
export type UsagePolicySettingsGetResponse = typeof GET.types.ResponseOutput;
export type UsagePolicySettingsPutRequest = typeof PUT.types.RequestOutput;
export type UsagePolicySettingsPutResponse = typeof PUT.types.ResponseOutput;
export default { GET, PUT };
