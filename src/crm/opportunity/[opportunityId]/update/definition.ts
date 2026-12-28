/**
 * CRM Opportunity Update
 * PATCH: change the deal, customer, revenue, probability or salesperson.
 * Stage and status change through move, won, lost and reopen.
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
  opportunityEditableFields,
  opportunitySummaryResponse,
} from "../../shared/fields";

const OpportunityUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmOpportunityUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["crm", "opportunity", "[opportunityId]", "update"],
  aliases: ["crm-opportunity-update"],
  title: "opportunityUpdate.title" as const,
  titleShort: "opportunityUpdate.titleShort" as const,
  description: "opportunityUpdate.description" as const,
  category: "crm",
  subCategory: "CRM: Pipeline",
  icon: "pencil" as const,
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
    render: OpportunityUpdateWidgetLazy,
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
      title: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.title.label" as const,
        description: "fields.title.description" as const,
        placeholder: "fields.title.placeholder" as const,
        columns: 12,
        schema: z.string().trim().min(1).max(255).optional(),
      }),
      ...opportunityEditableFields,

      opportunity: opportunitySummaryResponse,
    },
  }),

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "opportunityUpdate.success.title" as const,
    description: "opportunityUpdate.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { opportunityId: CRM_EXAMPLE_IDS.opportunity } },
    requests: { default: { expectedRevenue: 5200, probability: 40 } },
    responses: {
      default: {
        opportunity: {
          ...OPPORTUNITY_SUMMARY_EXAMPLE,
          expectedRevenue: 5200,
          probability: 40,
        },
      },
    },
  },
});

export type CrmOpportunityUpdateRequestOutput =
  typeof PATCH.types.RequestOutput;
export type CrmOpportunityUpdateResponseOutput =
  typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
