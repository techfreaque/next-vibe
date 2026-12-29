/**
 * CRM Opportunity Lost
 * POST: close the deal as lost. A reason is required.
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
} from "../../../shared/endpoint-basics";
import {
  OPPORTUNITY_SUMMARY_EXAMPLE,
  opportunitySummaryResponse,
} from "../../shared/fields";

const OpportunityLostWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmOpportunityLostWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["crm", "opportunity", "[opportunityId]", "lost"],
  aliases: ["crm-opportunity-lost"],
  title: "opportunityLost.title" as const,
  titleShort: "opportunityLost.titleShort" as const,
  description: "opportunityLost.description" as const,
  category: "crm",
  subCategory: "CRM: Pipeline",
  icon: "x-circle" as const,
  tags: ["tags.crm" as const, "tags.opportunity" as const],
  allowedRoles: crmAllowedRoles,
  ui: {
    kind: "action",
    job: "get-paid",
    recordOf: "crm-opportunity",
    scope: "company",
  },

  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshCrm } = await import("../../../shared/refresh");
        await refreshCrm(data.logger, data.pathParams.opportunityId);
      },
    },
  },

  fields: customWidgetObject({
    render: OpportunityLostWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      opportunityId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.opportunityId.label" as const,
        description: "fields.opportunityId.description" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      lostReason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.lostReason.label" as const,
        description: "fields.lostReason.description" as const,
        placeholder: "fields.lostReason.placeholder" as const,
        columns: 12,
        schema: z.string().trim().min(1).max(500),
      }),

      opportunity: opportunitySummaryResponse,
    },
  }),

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "opportunityLost.success.title" as const,
    description: "opportunityLost.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { opportunityId: CRM_EXAMPLE_IDS.opportunity } },
    requests: { default: { lostReason: "Price too high" } },
    responses: {
      default: { opportunity: OPPORTUNITY_SUMMARY_EXAMPLE },
    },
  },
});

export type CrmOpportunityLostRequestOutput = typeof POST.types.RequestOutput;
export type CrmOpportunityLostResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
