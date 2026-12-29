/**
 * CRM Opportunity Reopen
 * POST: put a won or lost deal back into the open pipeline.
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

const OpportunityReopenWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmOpportunityReopenWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["crm", "opportunity", "[opportunityId]", "reopen"],
  aliases: ["crm-opportunity-reopen"],
  title: "opportunityReopen.title" as const,
  titleShort: "opportunityReopen.titleShort" as const,
  description: "opportunityReopen.description" as const,
  category: "crm",
  subCategory: "CRM: Pipeline",
  icon: "rotate-ccw" as const,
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
    render: OpportunityReopenWidgetLazy,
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
    title: "opportunityReopen.success.title" as const,
    description: "opportunityReopen.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { opportunityId: CRM_EXAMPLE_IDS.opportunity } },
    responses: {
      default: { opportunity: OPPORTUNITY_SUMMARY_EXAMPLE },
    },
  },
});

export type CrmOpportunityReopenResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
