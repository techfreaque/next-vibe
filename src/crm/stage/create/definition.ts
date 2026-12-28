/**
 * CRM Stage Create
 * POST: add a stage at the end of the company's pipeline.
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
  stageFoldedField,
  stageNameField,
  stageProbabilityField,
  stageSummaryResponse,
  stageWonField,
} from "../shared/fields";

const StageCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmStageCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["crm", "stage", "create"],
  aliases: ["crm-stage-create"],
  title: "stageCreate.title" as const,
  titleShort: "stageCreate.titleShort" as const,
  description: "stageCreate.description" as const,
  category: "crm",
  subCategory: "CRM: Configuration",
  icon: "plus" as const,
  tags: ["tags.crm" as const, "tags.stage" as const],
  allowedRoles: crmAllowedRoles,
  ui: {
    kind: "action",
    job: "get-paid",
    recordOf: "crm-stage",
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
    render: StageCreateWidgetLazy,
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
        columns: 12,
        schema: z.uuid().optional(),
      }),
      name: stageNameField,
      probability: stageProbabilityField,
      isWonStage: stageWonField,
      isFolded: stageFoldedField,

      stage: stageSummaryResponse,
    },
  }),

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "stageCreate.success.title" as const,
    description: "stageCreate.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: CRM_EXAMPLE_IDS.company,
        name: "Demo booked",
        probability: 40,
      },
    },
    responses: {
      default: {
        stage: {
          id: CRM_EXAMPLE_IDS.stage,
          companyId: CRM_EXAMPLE_IDS.company,
          name: "Demo booked",
          sequence: 60,
          probability: 40,
          isWonStage: false,
          isFolded: false,
          isActive: true,
        },
      },
    },
  },
});

export type CrmStageCreateRequestOutput = typeof POST.types.RequestOutput;
export type CrmStageCreateResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
