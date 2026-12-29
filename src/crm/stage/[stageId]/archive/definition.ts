/**
 * CRM Stage Archive
 * POST: take a stage out of the pipeline. Refused while open opportunities
 * sit in it, or when it is the last active stage that is not a won stage.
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
import { stageSummaryResponse } from "../../shared/fields";

const StageArchiveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmStageArchiveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["crm", "stage", "[stageId]", "archive"],
  aliases: ["crm-stage-archive"],
  title: "stageArchive.title" as const,
  titleShort: "stageArchive.titleShort" as const,
  description: "stageArchive.description" as const,
  category: "crm",
  subCategory: "CRM: Configuration",
  icon: "archive" as const,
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
        const { refreshCrm } = await import("../../../shared/refresh");
        await refreshCrm(data.logger);
      },
    },
  },

  fields: customWidgetObject({
    render: StageArchiveWidgetLazy,
    usage: { request: "urlPathParams", response: true },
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

      stage: stageSummaryResponse,
    },
  }),

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "stageArchive.success.title" as const,
    description: "stageArchive.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { stageId: CRM_EXAMPLE_IDS.stage } },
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
          isActive: false,
        },
      },
    },
  },
});

export type CrmStageArchiveResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
