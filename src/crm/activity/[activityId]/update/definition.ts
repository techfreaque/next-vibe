/**
 * CRM Activity Update
 * PATCH: change an activity's type, summary, due date, note or assignee.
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

import { scopedTranslation } from "../../../i18n";
import {
  CRM_EXAMPLE_IDS,
  crmAllowedRoles,
  crmErrorTypes,
} from "../../../shared/endpoint-basics";
import {
  ACTIVITY_SUMMARY_EXAMPLE,
  activityEditableFields,
  activitySummaryResponse,
} from "../../shared/fields";

const ActivityUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmActivityUpdateWidget })),
);

const activityId = requestUrlPathParamsField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.UUID,
  label: "fields.activityId.label" as const,
  description: "fields.activityId.description" as const,
  hidden: true,
  schema: z.uuid(),
});

const ActivityDetailsWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmActivityDetailsWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["crm", "activity", "[activityId]", "update"],
  aliases: ["crm-activity-get"],
  title: "response.activity",
  titleShort: "response.activity",
  description: "activityList.description",
  category: "crm",
  icon: "calendar",
  tags: ["tags.crm", "tags.activity"],
  allowedRoles: crmAllowedRoles,
  ui: { kind: "record", recordOf: "crm-activity", scope: "company" },
  fields: customWidgetObject({
    usage: { request: "urlPathParams", response: true },
    render: ActivityDetailsWidget,
    children: {
      activityId,
      activity: activitySummaryResponse,
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        label: "fields.companyId.label",
        schema: z.uuid(),
      }),
      note: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.note",
        schema: z.string().nullable(),
      }),
      assignedName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.assignedName",
        schema: z.string().nullable(),
      }),
    },
  }),
  errorTypes: crmErrorTypes,
  successTypes: {
    title: "activityList.success.title",
    description: "activityList.success.description",
  },
  examples: {
    urlPathParams: { default: { activityId: CRM_EXAMPLE_IDS.activity } },
    responses: {
      default: {
        activity: ACTIVITY_SUMMARY_EXAMPLE,
        companyId: CRM_EXAMPLE_IDS.company,
        note: null,
        assignedName: "Anna",
      },
    },
  },
});

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["crm", "activity", "[activityId]", "update"],
  aliases: ["crm-activity-update"],
  title: "activityUpdate.title" as const,
  titleShort: "activityUpdate.titleShort" as const,
  description: "activityUpdate.description" as const,
  category: "crm",
  subCategory: "CRM: Activities",
  icon: "pencil" as const,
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
        const { refreshCrm } = await import("../../../shared/refresh");
        await refreshCrm(
          data.logger,
          data.responseData.activity.opportunityId,
          data.responseData.activity.id,
        );
      },
    },
  },

  fields: customWidgetObject({
    render: ActivityUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      activityId,
      summary: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.summary.label" as const,
        description: "fields.summary.description" as const,
        placeholder: "fields.summary.placeholder" as const,
        columns: 12,
        schema: z.string().trim().min(1).max(255).optional(),
      }),
      ...activityEditableFields,

      activity: activitySummaryResponse,
    },
  }),

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "activityUpdate.success.title" as const,
    description: "activityUpdate.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { activityId: CRM_EXAMPLE_IDS.activity } },
    requests: { default: { dueDate: "2026-12-11" } },
    responses: {
      default: {
        activity: { ...ACTIVITY_SUMMARY_EXAMPLE, dueDate: "2026-12-11" },
      },
    },
  },
});

export type CrmActivityUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type CrmActivityUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

export type CrmActivityGetResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET, PATCH } as const;
export default definitions;
