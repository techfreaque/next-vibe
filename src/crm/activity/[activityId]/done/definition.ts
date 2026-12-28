/**
 * CRM Activity Done
 * POST: record that a planned activity happened. It moves to the
 * opportunity's history.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestUrlPathParamsField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../../i18n";
import {
  CRM_EXAMPLE_IDS,
  crmAllowedRoles,
  crmErrorTypes,
} from "../../../shared/endpoint-basics";
import {
  ACTIVITY_SUMMARY_EXAMPLE,
  activitySummaryResponse,
} from "../../shared/fields";

const ActivityDoneWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmActivityDoneWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["crm", "activity", "[activityId]", "done"],
  aliases: ["crm-activity-done"],
  title: "activityDone.title" as const,
  titleShort: "activityDone.titleShort" as const,
  description: "activityDone.description" as const,
  category: "crm",
  subCategory: "CRM: Activities",
  icon: "check-circle" as const,
  tags: ["tags.crm" as const, "tags.activity" as const],
  allowedRoles: crmAllowedRoles,
  ui: {
    kind: "action",
    job: "get-paid",
    recordOf: "crm-activity",
    scope: "company",
  },

  options: {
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
    render: ActivityDoneWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      activityId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.activityId.label" as const,
        description: "fields.activityId.description" as const,
        hidden: true,
        schema: z.uuid(),
      }),

      activity: activitySummaryResponse,
    },
  }),

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "activityDone.success.title" as const,
    description: "activityDone.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { activityId: CRM_EXAMPLE_IDS.activity } },
    responses: {
      default: {
        activity: {
          ...ACTIVITY_SUMMARY_EXAMPLE,
          doneAt: "2026-12-09T10:30:00.000Z",
        },
      },
    },
  },
});

export type CrmActivityDoneResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
