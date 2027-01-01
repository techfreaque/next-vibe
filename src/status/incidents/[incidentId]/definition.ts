/**
 * Add a step to an incident's public timeline: new state and what changed.
 * "Resolved" closes the incident; any other state opens it again.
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  EXAMPLE_INCIDENT_ID,
  incidentSchema,
  STATUS_INCIDENT_UPDATE_ALIAS,
  statusAdminChangeRoles,
  statusErrorTypes,
} from "../../definition-shared";
import {
  IncidentImpact,
  IncidentState,
  IncidentStateDB,
  IncidentStateOptions,
  StatusComponent,
  StatusComponentDB,
  StatusComponentOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";

const StatusIncidentUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.StatusIncidentUpdateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["status", "incidents", "[incidentId]"],
  aliases: [STATUS_INCIDENT_UPDATE_ALIAS],
  allowedRoles: statusAdminChangeRoles,
  title: "incidentUpdate.title" as const,
  titleShort: "incidentUpdate.titleShort" as const,
  description: "incidentUpdate.description" as const,
  category: "devTools",
  subCategory: "serverManagement",
  icon: "refresh-cw" as const,
  tags: ["tags.status" as const],
  ui: { kind: "action", scope: "platform" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshStatus } = await import("../../refresh");
        await refreshStatus(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: StatusIncidentUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      incidentId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "incident.id" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      state: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "incident.state" as const,
        description: "incident.stateHint" as const,
        options: IncidentStateOptions,
        schema: z.enum(IncidentStateDB),
      }),
      message: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "incident.message" as const,
        description: "incident.messageHint" as const,
        schema: z.string().trim().min(3).max(2000),
      }),
      components: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.MULTISELECT,
        label: "incident.components" as const,
        description: "incident.componentsKeepHint" as const,
        options: StatusComponentOptions,
        schema: z.array(z.enum(StatusComponentDB)).min(1).optional(),
      }),

      incident: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.incidents" as const,
        schema: incidentSchema,
      }),
    },
  }),
  errorTypes: statusErrorTypes,
  successTypes: {
    title: "incidentUpdate.success" as const,
    description: "incidentUpdate.description" as const,
  },
  examples: {
    urlPathParams: { default: { incidentId: EXAMPLE_INCIDENT_ID } },
    requests: {
      default: {
        state: IncidentState.RESOLVED,
        message: "All answers are back to normal speed.",
      },
    },
    responses: {
      default: {
        incident: {
          id: EXAMPLE_INCIDENT_ID,
          title: "Slow answers from one AI provider",
          impact: IncidentImpact.MINOR,
          state: IncidentState.RESOLVED,
          components: [StatusComponent.AI_CHAT],
          startedAt: "2026-12-11T17:40:00.000Z",
          resolvedAt: "2026-12-11T18:30:00.000Z",
          updates: [
            {
              state: IncidentState.RESOLVED,
              message: "All answers are back to normal speed.",
              createdAt: "2026-12-11T18:30:00.000Z",
            },
          ],
        },
      },
    },
  },
});

export type StatusIncidentUpdateRequest = typeof POST.types.RequestOutput;
export type StatusIncidentUpdateResponse = typeof POST.types.ResponseOutput;
export type StatusIncidentUpdateUrlParams =
  typeof POST.types.UrlVariablesOutput;

export default { POST };
