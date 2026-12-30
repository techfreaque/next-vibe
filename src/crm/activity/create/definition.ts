/**
 * CRM Activity Create
 * POST: schedule a call, email, meeting or to-do on an opportunity.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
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

import { CrmActivityKind } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  CRM_EXAMPLE_IDS,
  crmAllowedRoles,
  crmErrorTypes,
} from "../../shared/endpoint-basics";
import {
  ACTIVITY_SUMMARY_EXAMPLE,
  activityEditableFields,
  activitySummaryResponse,
} from "../shared/fields";

const ActivityCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmActivityCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["crm", "activity", "create"],
  aliases: ["crm-activity-create"],
  title: "activityCreate.title" as const,
  titleShort: "activityCreate.titleShort" as const,
  description: "activityCreate.description" as const,
  category: "crm",
  subCategory: "CRM: Activities",
  icon: "calendar" as const,
  tags: ["tags.crm" as const, "tags.activity" as const],
  allowedRoles: crmAllowedRoles,
  ui: {
    kind: "action",
    job: "get-paid",
    recordOf: "crm-activity",
    scope: "company",
  },

  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshCrm } = await import("../../shared/refresh");
        await refreshCrm(data.logger, data.requestData.opportunityId);
      },
    },
  },

  fields: customWidgetObject({
    render: ActivityCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      opportunityId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.opportunityId.label" as const,
        description: "fields.opportunityId.description" as const,
        placeholder: "fields.opportunityId.placeholder" as const,
        columns: 12,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../opportunity/list/definition")).default.GET,
        labelField: "title",
      }),
      summary: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.summary.label" as const,
        description: "fields.summary.description" as const,
        placeholder: "fields.summary.placeholder" as const,
        columns: 12,
        schema: z.string().trim().min(1).max(255),
      }),
      ...activityEditableFields,

      completedCallNote: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "inquiry.callNote" as const,
        placeholder: "inquiry.callNoteExample" as const,
        schema: z.string().trim().min(1).max(4000).optional(),
      }),
      completedActivityId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "response.activity" as const,
        hidden: true,
        schema: z.uuid().optional(),
      }),
      activity: activitySummaryResponse,
      recordedCall: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "inquiry.callSaved" as const,
        hidden: true,
        schema: z.boolean().optional(),
      }),
    },
  }),

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "activityCreate.success.title" as const,
    description: "activityCreate.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        opportunityId: CRM_EXAMPLE_IDS.opportunity,
        kind: CrmActivityKind.CALL,
        summary: "Call about the offer",
        dueDate: "2026-12-09",
      },
    },
    responses: { default: { activity: ACTIVITY_SUMMARY_EXAMPLE } },
  },
});

export type CrmActivityCreateRequestOutput = typeof POST.types.RequestOutput;
export type CrmActivityCreateResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
