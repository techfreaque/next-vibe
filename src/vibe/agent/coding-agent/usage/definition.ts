import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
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
import { codingAgentErrorTypes, codingAgentRoles } from "../fields";
import { scopedTranslation } from "../i18n";

const UsageWidget = lazyWidget(() =>
  import("./widget").then((module) => ({ default: module.UsageWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "coding-agent", "usage"],
  aliases: ["coding-agent-usage"],
  title: "codingAgent.usage.title",
  titleShort: "codingAgent.usage.title",
  description: "codingAgent.usage.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["codingAgent.tags.tasks"],
  icon: "activity",
  allowedRoles: codingAgentRoles,
  streamTimeoutMs: 65_000,
  fields: customWidgetObject({
    render: UsageWidget,
    usage: { request: "data", response: true },
    children: {
      refresh: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "codingAgent.usage.refresh",
        description: "codingAgent.usage.refreshDescription",
        schema: z.boolean().optional(),
      }),
      providers: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        label: "codingAgent.usage.title",
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true },
          children: {
            provider: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "codingAgent.run.post.fields.provider.label",
              schema: quotaProviderSchema,
            }),
            capturedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "codingAgent.usage.capturedAt",
              schema: z.string().nullable(),
            }),
            snapshotAgeHours: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "codingAgent.usage.snapshotAgeHours",
              schema: z.number().nonnegative().nullable(),
            }),
            stale: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "codingAgent.usage.stale",
              schema: z.boolean(),
            }),
            weekly: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "codingAgent.usage.weekly",
              schema: quotaWindowSchema.nullable(),
            }),
            fiveHour: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "codingAgent.usage.fiveHour",
              schema: quotaWindowSchema.nullable(),
            }),
            probeError: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "codingAgent.usage.probeError",
              schema: quotaProbeErrorSchema.nullable().optional(),
            }),
            policy: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "codingAgent.usage.policy",
              schema: providerPolicySummarySchema.optional(),
            }),
            accounts: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "codingAgent.accounts.title",
              schema: z.array(claudeAccountUsageSchema).optional(),
            }),
          },
        }),
      }),
      recommend: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "codingAgent.usage.recommend",
        schema: quotaProviderSchema.nullable(),
      }),
      recommendOwnerInteractive: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "codingAgent.usage.recommendOwner",
        schema: quotaProviderSchema.nullable().optional(),
      }),
      evaluatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "codingAgent.usage.evaluatedAt",
        schema: z.string().optional(),
      }),
    },
  }),
  errorTypes: codingAgentErrorTypes,
  successTypes: {
    title: "codingAgent.usage.title",
    description: "codingAgent.usage.description",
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
