/**
 * CRM Opportunity Won
 * POST: close the deal as won; it moves to the won stage at 100 %.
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
  OPPORTUNITY_SUMMARY_EXAMPLE,
  opportunitySummaryResponse,
} from "../../shared/fields";

const OpportunityWonWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmOpportunityWonWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["crm", "opportunity", "[opportunityId]", "won"],
  aliases: ["crm-opportunity-won"],
  title: "opportunityWon.title" as const,
  titleShort: "opportunityWon.titleShort" as const,
  description: "opportunityWon.description" as const,
  category: "crm",
  subCategory: "CRM: Pipeline",
  icon: "trophy" as const,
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
    render: OpportunityWonWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      opportunityId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.opportunityId.label" as const,
        description: "fields.opportunityId.description" as const,
        hidden: true,
        schema: z.uuid(),
      }),

      opportunity: opportunitySummaryResponse,
    },
  }),

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "opportunityWon.success.title" as const,
    description: "opportunityWon.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { opportunityId: CRM_EXAMPLE_IDS.opportunity } },
    responses: {
      default: { opportunity: OPPORTUNITY_SUMMARY_EXAMPLE },
    },
  },
});

export type CrmOpportunityWonResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
