/**
 * CRM Opportunity Create
 * POST: add a deal to the company's pipeline, by default in its first stage.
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
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../i18n";
import {
  CRM_EXAMPLE_IDS,
  crmAllowedRoles,
  crmErrorTypes,
} from "../../shared/endpoint-basics";
import {
  OPPORTUNITY_SUMMARY_EXAMPLE,
  opportunityEditableFields,
  opportunitySummaryResponse,
} from "../shared/fields";

const OpportunityCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmOpportunityCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["crm", "opportunity", "create"],
  aliases: ["crm-opportunity-create"],
  title: "opportunityCreate.title" as const,
  titleShort: "opportunityCreate.titleShort" as const,
  description: "opportunityCreate.description" as const,
  category: "crm",
  subCategory: "CRM: Pipeline",
  icon: "plus" as const,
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
        const { refreshCrm } = await import("../../shared/refresh");
        await refreshCrm(data.logger);
      },
    },
  },

  fields: customWidgetObject({
    render: OpportunityCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        label: "fields.companyId.label" as const,
        description: "fields.companyId.description" as const,
        placeholder: "fields.companyId.placeholder" as const,
        columns: 6,
        schema: z.uuid().optional(),
      }),
      title: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.title.label" as const,
        description: "fields.title.description" as const,
        placeholder: "fields.title.placeholder" as const,
        columns: 12,
        schema: z.string().trim().min(1).max(255),
      }),
      stageId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.stageId.label" as const,
        description: "fields.stageId.description" as const,
        placeholder: "fields.stageId.placeholder" as const,
        emptyLabel: "fields.stageId.first" as const,
        columns: 6,
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../stage/list/definition")).default.GET,
        labelField: "name",
      }),
      ...opportunityEditableFields,

      opportunity: opportunitySummaryResponse,
    },
  }),

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "opportunityCreate.success.title" as const,
    description: "opportunityCreate.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: CRM_EXAMPLE_IDS.company,
        title: "20 office chairs",
        companyName: "Muster GmbH",
        contactName: "Anna Schmidt",
        email: "anna@example.com",
        expectedRevenue: 4800,
        currency: "EUR",
        expectedCloseDate: "2026-12-31",
      },
    },
    responses: {
      default: { opportunity: OPPORTUNITY_SUMMARY_EXAMPLE },
    },
  },
});

export type CrmOpportunityCreateRequestOutput = typeof POST.types.RequestOutput;
export type CrmOpportunityCreateResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
