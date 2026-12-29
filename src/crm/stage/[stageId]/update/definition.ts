/**
 * CRM Stage Update
 * PATCH: rename a stage or change its probability, won flag or folding.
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
import { requestUrlPathParamsField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../../i18n";
import {
  CRM_EXAMPLE_IDS,
  crmAllowedRoles,
  crmErrorTypes,
} from "../../../shared/endpoint-basics";
import {
  stageFoldedField,
  stageNameOptionalField,
  stageProbabilityOptionalField,
  stageSummaryResponse,
  stageWonField,
} from "../../shared/fields";

const StageUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmStageUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["crm", "stage", "[stageId]", "update"],
  aliases: ["crm-stage-update"],
  title: "stageUpdate.title" as const,
  titleShort: "stageUpdate.titleShort" as const,
  description: "stageUpdate.description" as const,
  category: "crm",
  subCategory: "CRM: Configuration",
  icon: "pencil" as const,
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
        const { refreshCrm } = await import("../../../shared/refresh");
        await refreshCrm(data.logger);
      },
    },
  },

  fields: customWidgetObject({
    render: StageUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      stageId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.stageId.label" as const,
        description: "fields.stageId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "name",
      }),
      name: stageNameOptionalField,
      probability: stageProbabilityOptionalField,
      isWonStage: stageWonField,
      isFolded: stageFoldedField,

      stage: stageSummaryResponse,
    },
  }),

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "stageUpdate.success.title" as const,
    description: "stageUpdate.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { stageId: CRM_EXAMPLE_IDS.stage } },
    requests: { default: { name: "First call", probability: 15 } },
    responses: {
      default: {
        stage: {
          id: CRM_EXAMPLE_IDS.stage,
          companyId: CRM_EXAMPLE_IDS.company,
          name: "First call",
          sequence: 10,
          probability: 15,
          isWonStage: false,
          isFolded: false,
          isActive: true,
        },
      },
    },
  },
});

export type CrmStageUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type CrmStageUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
