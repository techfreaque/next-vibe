/**
 * CRM Opportunity Move
 * POST: move an opportunity to another stage. The stage probability applies
 * unless the user set one by hand or passes one now; the won stage marks it won.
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

const OpportunityMoveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmOpportunityMoveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["crm", "opportunity", "[opportunityId]", "move"],
  aliases: ["crm-opportunity-move"],
  title: "opportunityMove.title" as const,
  titleShort: "opportunityMove.titleShort" as const,
  description: "opportunityMove.description" as const,
  category: "crm",
  subCategory: "CRM: Pipeline",
  icon: "arrow-right" as const,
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
    render: OpportunityMoveWidgetLazy,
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
      stageId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.stageId.label" as const,
        description: "fields.stageId.description" as const,
        placeholder: "fields.stageId.placeholder" as const,
        columns: 6,
        // The board and the assistant name the stage; the form sends its id.
        schema: z.string().trim().min(1).max(120),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../../stage/list/definition")).default.GET,
        labelField: "name",
      }),
      probability: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.probability.label" as const,
        description: "fields.probability.description" as const,
        placeholder: "fields.probability.placeholder" as const,
        columns: 6,
        schema: z.coerce.number().int().min(0).max(100).optional(),
      }),

      opportunity: opportunitySummaryResponse,
    },
  }),

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "opportunityMove.success.title" as const,
    description: "opportunityMove.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { opportunityId: CRM_EXAMPLE_IDS.opportunity } },
    requests: { default: { stageId: CRM_EXAMPLE_IDS.stage2 } },
    responses: {
      default: { opportunity: OPPORTUNITY_SUMMARY_EXAMPLE },
    },
  },
});

export type CrmOpportunityMoveRequestOutput = typeof POST.types.RequestOutput;
export type CrmOpportunityMoveResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
