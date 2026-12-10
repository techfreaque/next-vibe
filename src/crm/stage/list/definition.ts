/**
 * CRM Stage List
 * GET: the company's pipeline stages in order with their probability and
 * open opportunity count. Creates the default stages on first use.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../i18n";
import {
  CRM_EXAMPLE_IDS,
  crmAllowedRoles,
  crmErrorTypes,
} from "../../shared/definition-shared";
import stageArchive from "../[stageId]/archive/definition";
import stageUpdate from "../[stageId]/update/definition";
import { CRM_STAGES_ALIAS } from "./constants";

const StageListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmStageListWidget })),
);

const fields = customWidgetObject({
  render: StageListWidgetLazy,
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
      schema: z.uuid().optional(),
    }),

    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId.label" as const,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    canWrite: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.canWrite" as const,
      hidden: true,
      schema: z.boolean(),
    }),
    stages: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.id" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          name: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.name" as const,
            schema: z.string(),
          }),
          sequence: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.sequence" as const,
            hidden: true,
            schema: z.number().int(),
          }),
          probability: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.probability" as const,
            schema: z.number().int(),
          }),
          isWonStage: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.isWonStage" as const,
            schema: z.boolean(),
          }),
          isFolded: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.isFolded" as const,
            schema: z.boolean(),
          }),
          openCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.openCount" as const,
            schema: z.number().int(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["crm", "stage", "list"],
  aliases: [CRM_STAGES_ALIAS] as const,
  title: "stageList.title" as const,
  titleShort: "stageList.titleShort" as const,
  description: "stageList.description" as const,
  category: "crm",
  subCategory: "CRM: Configuration",
  icon: "list" as const,
  tags: ["tags.crm" as const, "tags.stage" as const],
  allowedRoles: crmAllowedRoles,

  fields,
  ui: {
    kind: "collection",
    job: "get-paid",
    recordOf: "crm-stage",
    scope: "company",
    view: {
      rows: "stages",
      identity: "id",
      title: "name",
      columns: ["name", "probability", "isWonStage", "isFolded", "openCount"],
      paging: { kind: "complete", max: 100 },
      company: { request: "companyId", response: "selectedCompanyId" },
      empty: { title: "stageList.widget.empty" },
      actions: [
        resourceViewRef(fields, "stages", stageUpdate.PATCH, {
          urlPathParams: { stageId: "id" },
        }),
        resourceViewRef(fields, "stages", stageArchive.POST, {
          urlPathParams: { stageId: "id" },
        }),
      ],
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "stageList.success.title" as const,
    description: "stageList.success.description" as const,
  },

  examples: {
    requests: { default: { companyId: CRM_EXAMPLE_IDS.company } },
    responses: {
      default: {
        selectedCompanyId: CRM_EXAMPLE_IDS.company,
        canWrite: true,
        stages: [
          {
            id: CRM_EXAMPLE_IDS.stage,
            name: "New",
            sequence: 10,
            probability: 10,
            isWonStage: false,
            isFolded: false,
            openCount: 3,
          },
          {
            id: CRM_EXAMPLE_IDS.stage2,
            name: "Won",
            sequence: 50,
            probability: 100,
            isWonStage: true,
            isFolded: false,
            openCount: 0,
          },
        ],
      },
    },
  },
});

export type CrmStageListRequestOutput = typeof GET.types.RequestOutput;
export type CrmStageListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
