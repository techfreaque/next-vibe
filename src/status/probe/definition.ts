/**
 * Status probe: checks the platform, the database and the AI chat once and
 * stores the result for the public status page. Runs every 5 minutes as a
 * cron task; admins can run it by hand (dry run stores nothing).
 */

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
  componentKeySchema,
  STATUS_PROBE_ALIAS,
  statusAdminRoles,
  statusErrorTypes,
} from "../definition-shared";
import { CheckStateDB, ComponentState, StatusComponent } from "../enum";
import { scopedTranslation } from "../i18n";

const StatusProbeWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.StatusProbeWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["status", "probe"],
  aliases: [STATUS_PROBE_ALIAS],
  allowedRoles: statusAdminRoles,
  title: "probe.title" as const,
  titleShort: "probe.titleShort" as const,
  description: "probe.description" as const,
  category: "devTools",
  subCategory: "serverManagement",
  icon: "activity" as const,
  tags: ["tags.status" as const],
  ui: { kind: "action", scope: "platform" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: StatusProbeWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "probe.dryRun" as const,
        description: "probe.dryRunHint" as const,
        schema: z.boolean().default(false),
      }),
      checks: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "probe.checks" as const,
        schema: z.array(
          z.object({
            component: componentKeySchema,
            state: z.enum(CheckStateDB),
            latencyMs: z.number().nullable(),
          }),
        ),
      }),
      aiTurns: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "probe.aiTurns" as const,
        schema: z.number(),
      }),
      aiFailures: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "probe.aiFailures" as const,
        schema: z.number(),
      }),
      pruned: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "probe.pruned" as const,
        schema: z.number(),
      }),
      saved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "probe.saved" as const,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: statusErrorTypes,
  successTypes: {
    title: "probe.success" as const,
    description: "probe.description" as const,
  },
  examples: {
    requests: { default: { dryRun: true } },
    responses: {
      default: {
        checks: [
          {
            component: StatusComponent.PLATFORM,
            state: ComponentState.OPERATIONAL,
            latencyMs: null,
          },
          {
            component: StatusComponent.DATABASE,
            state: ComponentState.OPERATIONAL,
            latencyMs: 3,
          },
        ],
        aiTurns: 41,
        aiFailures: 1,
        pruned: 0,
        saved: false,
      },
    },
  },
});

export type StatusProbeRequest = typeof POST.types.RequestOutput;
export type StatusProbeResponse = typeof POST.types.ResponseOutput;

export default { POST };
