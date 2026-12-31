import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  claudeAccountUsageSchema,
  providerPolicySummarySchema,
  quotaProbeErrorSchema,
  quotaProviderSchema,
  quotaWindowSchema,
} from "../../ai-stream/providers/native-agent/quota/schema";
import { scopedTranslation } from "../i18n";
import { providerErrorTypes, providerRoles } from "../shared";

const UsageWidget = lazyWidget(() =>
  import("./widget").then((module) => ({ default: module.UsageWidget })),
);
const dashboard = dashboardFields(scopedTranslation, { period: "usage.title" });

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "ai-providers", "usage"],
  aliases: ["agent-usage", "coding-agent-usage"],
  title: "usage.title",
  titleShort: "usage.title",
  description: "usage.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["tags.providers"],
  icon: "activity",
  allowedRoles: providerRoles,
  streamTimeoutMs: 65_000,
  fields: customWidgetObject({
    render: UsageWidget,
    usage: { request: "data", response: true },
    children: {
      ...dashboard,
      view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
      ...senseSourceRequestFields(scopedTranslation, {
        range: "usage.title",
        figures: "usage.title",
      }),
      recommendations: senseFigureField(scopedTranslation, "status", {
        label: "usage.recommend",
      }),
      weeklyQuotas: senseFigureField(scopedTranslation, "records", {
        label: "figureNames.weeklyQuotas",
      }),
      fiveHourQuotas: senseFigureField(scopedTranslation, "records", {
        label: "figureNames.fiveHourQuotas",
      }),
      policies: senseFigureField(scopedTranslation, "records", {
        label: "usage.policy",
      }),
      refresh: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "usage.refresh",
        description: "usage.refreshDescription",
        schema: z.boolean().optional(),
      }),
      providers: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        label: "usage.title",
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true },
          children: {
            provider: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "key.provider",
              schema: quotaProviderSchema,
            }),
            capturedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "usage.capturedAt",
              schema: z.string().nullable(),
            }),
            snapshotAgeHours: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "usage.snapshotAgeHours",
              schema: z.number().nonnegative().nullable(),
            }),
            stale: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "usage.stale",
              schema: z.boolean(),
            }),
            weekly: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "usage.weekly",
              schema: quotaWindowSchema.nullable(),
            }),
            fiveHour: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "usage.fiveHour",
              schema: quotaWindowSchema.nullable(),
            }),
            probeError: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "usage.probeError",
              schema: quotaProbeErrorSchema.nullable().optional(),
            }),
            policy: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "usage.policy",
              schema: providerPolicySummarySchema.optional(),
            }),
            accounts: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "accounts.title",
              schema: z.array(claudeAccountUsageSchema).optional(),
            }),
          },
        }),
      }),
      recommend: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "usage.recommend",
        schema: quotaProviderSchema.nullable(),
      }),
      recommendOwnerInteractive: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "usage.recommendOwner",
        schema: quotaProviderSchema.nullable().optional(),
      }),
      evaluatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "usage.evaluatedAt",
        schema: z.string().optional(),
      }),
    },
  }),
  errorTypes: providerErrorTypes,
  successTypes: {
    title: "usage.title",
    description: "usage.description",
  },
  examples: {
    requests: { default: {}, refresh: { refresh: true } },
    responses: {
      default: {
        providers: [
          {
            provider: "codex",
            capturedAt: "2026-12-02T18:00:00Z",
            snapshotAgeHours: 0,
            stale: false,
            weekly: {
              usedPercent: 20,
              resetsAt: "2026-12-08T18:00:00Z",
              targetPercent: 14.29,
            },
            fiveHour: null,
            probeError: null,
            policy: {
              enabled: true,
              reservePercent: 10,
              effectiveReservePercent: 10,
              resetDayReservePercent: 1,
              burnHours: 36,
              timezone: "UTC",
              maxValuePerRunUsd: null,
              weeklyBudgetUsd: null,
              override: null,
              reason: "pace",
              eligibleAutonomous: false,
              eligibleOwnerInteractive: true,
              weeklyCeilingPercent: 14.29,
              fiveHourCeilingPercent: null,
            },
          },
        ],
        recommend: null,
        recommendOwnerInteractive: "codex",
        evaluatedAt: "2026-12-02T18:00:00Z",
      },
    },
  },
});

export type UsageRequest = typeof POST.types.RequestOutput;
export type UsageResponse = typeof POST.types.ResponseOutput;
export default { POST };
