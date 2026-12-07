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
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../../i18n";
import {
  CRM_EXAMPLE_IDS,
  crmAllowedRoles,
  crmErrorTypes,
} from "../../../shared/definition-shared";
import {
  ACTIVITY_SUMMARY_EXAMPLE,
  activityEditableFields,
  activitySummaryResponse,
} from "../../fields";

const ActivityUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmActivityUpdateWidget })),
);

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
        const { refreshCrm } = await import("../../../shared/cache");
        await refreshCrm(data.logger, data.responseData.activity.opportunityId);
      },
    },
  },

  fields: customWidgetObject({
    render: ActivityUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      activityId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.activityId.label" as const,
        description: "fields.activityId.description" as const,
        hidden: true,
        schema: z.uuid(),
      }),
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

const definitions = { PATCH } as const;
export default definitions;
