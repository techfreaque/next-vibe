/**
 * CRM Opportunity Quote
 * POST: create a draft quote (estimate) for the deal through the estimate
 * create path. Without a linked contact, one is created from the customer
 * details first. The quote is linked to the opportunity.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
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
  OPPORTUNITY_SUMMARY_EXAMPLE,
  opportunitySummaryResponse,
} from "../../shared/fields";

const OpportunityQuoteWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmOpportunityQuoteWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["crm", "opportunity", "[opportunityId]", "quote"],
  aliases: ["crm-opportunity-quote"],
  title: "opportunityQuote.title" as const,
  titleShort: "opportunityQuote.titleShort" as const,
  description: "opportunityQuote.description" as const,
  category: "crm",
  subCategory: "CRM: Pipeline",
  icon: "file-plus" as const,
  tags: ["tags.crm" as const, "tags.opportunity" as const],
  allowedRoles: crmAllowedRoles,
  ui: {
    kind: "action",
    job: "get-paid",
    recordOf: "crm-opportunity",
    scope: "company",
  },

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const [{ refreshCrm }, { refreshEstimateDocuments }] =
          await Promise.all([
            import("../../../shared/refresh"),
            import("@/finance/document-cache"),
          ]);
        await Promise.all([
          refreshCrm(data.logger, data.pathParams.opportunityId),
          refreshEstimateDocuments(data.logger),
        ]);
      },
    },
  },

  fields: customWidgetObject({
    render: OpportunityQuoteWidgetLazy,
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
      estimate: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.estimateId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          estimateNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.estimateNumber" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.estimateStatus" as const,
            schema: z.string(),
          }),
        },
      }),
      partnerCreated: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.partnerCreated" as const,
        schema: z.boolean(),
      }),
    },
  }),

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "opportunityQuote.success.title" as const,
    description: "opportunityQuote.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { opportunityId: CRM_EXAMPLE_IDS.opportunity } },
    responses: {
      default: {
        opportunity: {
          ...OPPORTUNITY_SUMMARY_EXAMPLE,
          partnerId: CRM_EXAMPLE_IDS.partner,
          estimateId: CRM_EXAMPLE_IDS.estimate,
        },
        estimate: {
          id: CRM_EXAMPLE_IDS.estimate,
          estimateNumber: "EST-2026-0001",
          status: "DRAFT",
        },
        partnerCreated: true,
      },
    },
  },
});

export type CrmOpportunityQuoteResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
