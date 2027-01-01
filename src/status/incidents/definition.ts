/**
 * Post an incident or a maintenance window on the public status page. The
 * message is the first entry of its public timeline. A maintenance window
 * that starts later is saved as scheduled.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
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
  EXAMPLE_INCIDENT_ID,
  STATUS_INCIDENT_CREATE_ALIAS,
  statusAdminChangeRoles,
  statusErrorTypes,
} from "../definition-shared";
import {
  IncidentImpact,
  IncidentImpactDB,
  IncidentImpactOptions,
  IncidentState,
  IncidentStateDB,
  IncidentStateOptions,
  StatusComponent,
  StatusComponentDB,
  StatusComponentOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";

const StatusIncidentCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.StatusIncidentCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["status", "incidents"],
  aliases: [STATUS_INCIDENT_CREATE_ALIAS],
  allowedRoles: statusAdminChangeRoles,
  title: "incidentCreate.title" as const,
  titleShort: "incidentCreate.titleShort" as const,
  description: "incidentCreate.description" as const,
  category: "devTools",
  subCategory: "serverManagement",
  icon: "alert-triangle" as const,
  tags: ["tags.status" as const],
  ui: { kind: "action", scope: "platform" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshStatus } = await import("../refresh");
        await refreshStatus(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: StatusIncidentCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      title: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "incident.title" as const,
        description: "incident.titleHint" as const,
        schema: z.string().trim().min(3).max(160),
      }),
      impact: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "incident.impact" as const,
        description: "incident.impactHint" as const,
        options: IncidentImpactOptions,
        schema: z.enum(IncidentImpactDB),
      }),
      components: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.MULTISELECT,
        label: "incident.components" as const,
        description: "incident.componentsHint" as const,
        options: StatusComponentOptions,
        schema: z.array(z.enum(StatusComponentDB)).min(1),
      }),
      state: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "incident.state" as const,
        description: "incident.stateHint" as const,
        options: IncidentStateOptions,
        schema: z.enum(IncidentStateDB).default(IncidentState.INVESTIGATING),
      }),
      message: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "incident.message" as const,
        description: "incident.messageHint" as const,
        schema: z.string().trim().min(3).max(2000),
      }),
      startsAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATETIME,
        label: "incident.startsAt" as const,
        description: "incident.startsAtHint" as const,
        schema: dateSchema.optional(),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "incident.id" as const,
        schema: z.uuid(),
      }),
      savedState: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "incident.state" as const,
        schema: z.enum(IncidentStateDB),
      }),
    },
  }),
  errorTypes: statusErrorTypes,
  successTypes: {
    title: "incidentCreate.success" as const,
    description: "incidentCreate.description" as const,
  },
  examples: {
    requests: {
      default: {
        title: "Slow answers from one AI provider",
        impact: IncidentImpact.MINOR,
        components: [StatusComponent.AI_CHAT],
        state: IncidentState.INVESTIGATING,
        message: "Some answers take longer than usual. We are on it.",
      },
    },
    responses: {
      default: {
        id: EXAMPLE_INCIDENT_ID,
        savedState: IncidentState.INVESTIGATING,
      },
    },
  },
});

export type StatusIncidentCreateRequest = typeof POST.types.RequestOutput;
export type StatusIncidentCreateResponse = typeof POST.types.ResponseOutput;

export default { POST };
