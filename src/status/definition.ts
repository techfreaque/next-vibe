/**
 * Public system status: current state of the platform, its database and the
 * AI chat, 90 days of daily uptime from the 5-minute probe, and incidents
 * with their timeline. Open to everyone; shows component names and states
 * only, never hostnames or addresses.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods, WidgetType } from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  componentStateSchema,
  EXAMPLE_INCIDENT_ID,
  incidentSchema,
  STATUS_ALIAS,
  statusComponentSchema,
  statusErrorTypes,
  statusReadRoles,
} from "./definition-shared";
import {
  ComponentState,
  IncidentImpact,
  IncidentState,
  StatusComponent,
} from "./enum";
import { scopedTranslation } from "./i18n";

const StatusWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.StatusPageWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["status"],
  aliases: [STATUS_ALIAS, "system-status"],
  allowedRoles: statusReadRoles,
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "devTools",
  subCategory: "serverManagement",
  icon: "activity" as const,
  tags: ["tags.status" as const],
  ui: { kind: "report", job: "operations", scope: "platform" },
  options: {
    queryOptions: { staleTime: 60_000 },
  },
  fields: customWidgetObject({
    render: StatusWidgetLazy,
    usage: { response: true },
    children: {
      overall: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.overall" as const,
        schema: componentStateSchema,
      }),
      checkedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.checkedAt" as const,
        schema: z.string().nullable(),
      }),
      components: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.components" as const,
        schema: z.array(statusComponentSchema),
      }),
      incidents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.incidents" as const,
        schema: z.array(incidentSchema),
      }),
    },
  }),
  errorTypes: statusErrorTypes,
  successTypes: {
    title: "get.success" as const,
    description: "get.description" as const,
  },
  examples: {
    responses: {
      default: {
        overall: ComponentState.DEGRADED,
        checkedAt: "2026-12-11T18:05:00.000Z",
        components: [
          {
            component: StatusComponent.PLATFORM,
            state: ComponentState.OPERATIONAL,
            uptime: 99.98,
            latencyMs: null,
            days: [
              {
                date: "2026-12-11",
                state: ComponentState.OPERATIONAL,
                uptime: 100,
              },
            ],
          },
          {
            component: StatusComponent.AI_CHAT,
            state: ComponentState.DEGRADED,
            uptime: 99.5,
            latencyMs: null,
            days: [
              {
                date: "2026-12-11",
                state: ComponentState.DEGRADED,
                uptime: 97.9,
              },
            ],
          },
        ],
        incidents: [
          {
            id: EXAMPLE_INCIDENT_ID,
            title: "Slow answers from one AI provider",
            impact: IncidentImpact.MINOR,
            state: IncidentState.MONITORING,
            components: [StatusComponent.AI_CHAT],
            startedAt: "2026-12-11T17:40:00.000Z",
            resolvedAt: null,
            updates: [
              {
                state: IncidentState.MONITORING,
                message: "Traffic moved to the backup route. Watching it.",
                createdAt: "2026-12-11T18:00:00.000Z",
              },
            ],
          },
        ],
      },
    },
  },
});

export type StatusResponse = typeof GET.types.ResponseOutput;
export type StatusIncidentRow = StatusResponse["incidents"][number];

export default { GET };
