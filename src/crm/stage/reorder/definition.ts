/**
 * CRM Stage Reorder
 * POST: set the order of the active pipeline stages.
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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../i18n";
import {
  CRM_EXAMPLE_IDS,
  crmAllowedRoles,
  crmErrorTypes,
} from "../../shared/endpoint-basics";
import { stageSummarySchema } from "../shared/fields";

const StageReorderWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmStageReorderWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["crm", "stage", "reorder"],
  aliases: ["crm-stage-reorder"],
  title: "stageReorder.title" as const,
  titleShort: "stageReorder.titleShort" as const,
  description: "stageReorder.description" as const,
  category: "crm",
  subCategory: "CRM: Configuration",
  icon: "layers" as const,
  tags: ["tags.crm" as const, "tags.stage" as const],
  allowedRoles: crmAllowedRoles,
  ui: {
    kind: "action",
    job: "get-paid",
    recordOf: "crm-stage",
    scope: "company",
  },

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshCrm } = await import("../../shared/refresh");
        await refreshCrm(data.logger);
      },
    },
  },

  fields: customWidgetObject({
    render: StageReorderWidgetLazy,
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
        schema: z.uuid(),
      }),
      stageIds: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.stageIds.label" as const,
        description: "fields.stageIds.description" as const,
        hidden: true,
        schema: z.array(z.uuid()).min(1).max(100),
      }),

      stages: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.stages" as const,
        schema: z.array(stageSummarySchema),
      }),
    },
  }),

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "stageReorder.success.title" as const,
    description: "stageReorder.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: CRM_EXAMPLE_IDS.company,
        stageIds: [CRM_EXAMPLE_IDS.stage, CRM_EXAMPLE_IDS.stage2],
      },
    },
    responses: {
      default: {
        stages: [
          {
            id: CRM_EXAMPLE_IDS.stage,
            companyId: CRM_EXAMPLE_IDS.company,
            name: "New",
            sequence: 10,
            probability: 10,
            isWonStage: false,
            isFolded: false,
            isActive: true,
          },
          {
            id: CRM_EXAMPLE_IDS.stage2,
            companyId: CRM_EXAMPLE_IDS.company,
            name: "Won",
            sequence: 20,
            probability: 100,
            isWonStage: true,
            isFolded: false,
            isActive: true,
          },
        ],
      },
    },
  },
});

export type CrmStageReorderRequestOutput = typeof POST.types.RequestOutput;
export type CrmStageReorderResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
