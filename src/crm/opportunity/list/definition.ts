/**
 * CRM Pipeline (opportunity list)
 * GET: a company's opportunities grouped by stage (kanban) or as a list,
 * with expected and weighted revenue totals over the whole filter and the
 * next planned activity per deal. Lost deals show only when asked for.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  type ResourceViewConfig,
  resourceViewRef,
} from "next-vibe/core/definition/resource-view";
import { collectionSummaryFields } from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { collectionAmountSchema } from "next-vibe/unified-ui/templates/collection/model";
import { z } from "zod";

import {
  OpportunityStatus,
  OpportunityStatusDB,
  OpportunityStatusOptions,
} from "../../enum";
import { type CrmTranslationKey, scopedTranslation } from "../../i18n";
import {
  CRM_EXAMPLE_IDS,
  crmAllowedRoles,
  crmDayResponseSchema,
  crmErrorTypes,
} from "../../shared/endpoint-basics";
import opportunityGet from "../[opportunityId]/get/definition";
import opportunityLost from "../[opportunityId]/lost/definition";
import opportunityMove from "../[opportunityId]/move/definition";
import opportunityReopen from "../[opportunityId]/reopen/definition";
import opportunityWon from "../[opportunityId]/won/definition";
import { CRM_PIPELINE_ALIAS } from "./constants";

const PipelineWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmPipelineWidget })),
);

const CrmPipelineControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmPipelineControls })),
);

const fields = customWidgetObject({
  render: PipelineWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...collectionSummaryFields(scopedTranslation, "response.revenueTotals"),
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
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.search.label" as const,
      description: "fields.search.description" as const,
      placeholder: "fields.search.placeholder" as const,
      schema: z.string().trim().max(160).optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status.label" as const,
      description: "fields.status.description" as const,
      placeholder: "fields.status.placeholder" as const,
      options: OpportunityStatusOptions,
      schema: z.enum(OpportunityStatusDB).optional(),
    }),
    stageId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.stageId.label" as const,
      description: "fields.stageId.description" as const,
      placeholder: "fields.stageId.placeholder" as const,
      schema: z.uuid().optional(),
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("../../stage/list/definition")).default.GET,
      labelField: "name",
    }),
    mine: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "fields.mine.label" as const,
      description: "fields.mine.description" as const,
      schema: z.boolean().optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.page.label" as const,
      description: "fields.page.description" as const,
      schema: z.coerce.number().int().min(1).default(1),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.pageSize.label" as const,
      description: "fields.pageSize.description" as const,
      schema: z.coerce.number().int().min(1).max(200).default(80),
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
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.NUMBER,
      label: "response.total" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    currentPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.page.label" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.pageSize.label" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    revenueTotals: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.revenueTotals" as const,
      hidden: true,
      schema: z.array(collectionAmountSchema),
    }),
    weightedTotals: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.weightedTotals" as const,
      hidden: true,
      schema: z.array(collectionAmountSchema),
    }),
    stageCounts: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.stageCounts" as const,
      hidden: true,
      schema: z.record(z.string(), z.number().int()),
    }),
    stageTotals: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.stageTotals" as const,
      hidden: true,
      schema: z.record(z.uuid(), z.array(collectionAmountSchema)),
    }),
    stages: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.stages" as const,
      hidden: true,
      schema: z.array(
        z.object({
          id: z.uuid(),
          name: z.string(),
          probability: z.number().int(),
          isWonStage: z.boolean(),
          isFolded: z.boolean(),
        }),
      ),
    }),
    opportunities: responseArrayField(scopedTranslation, {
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
          title: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.title" as const,
            schema: z.string(),
          }),
          customer: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.customer" as const,
            schema: z.string().nullable(),
          }),
          partnerId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.partnerId.label" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          stageId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.stage" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          stageName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.stageName" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "response.status" as const,
            enumOptions: OpportunityStatusOptions,
            schema: z.enum(OpportunityStatusDB),
          }),
          expectedRevenue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.expectedRevenue" as const,
            schema: z.number().nullable(),
          }),
          weightedRevenue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.weightedRevenue" as const,
            schema: z.number().nullable(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.currency" as const,
            hidden: true,
            schema: z.string(),
          }),
          probability: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.probability" as const,
            schema: z.number().int(),
          }),
          expectedCloseDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "response.expectedCloseDate" as const,
            schema: crmDayResponseSchema.nullable(),
          }),
          ownerUserId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.ownerUserId.label" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          ownerName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.ownerName" as const,
            schema: z.string().nullable(),
          }),
          nextActivityDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "response.nextActivityDate" as const,
            schema: crmDayResponseSchema.nullable(),
          }),
          nextActivityOverdue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.nextActivityOverdue" as const,
            hidden: true,
            schema: z.boolean(),
          }),
          estimateId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.estimateId" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
        },
      }),
    }),
  },
});

type PipelinePreset = NonNullable<
  ResourceViewConfig<CrmTranslationKey, typeof fields>["presets"]
>[number];

const presets: PipelinePreset[] = [
  {
    id: "my-pipeline",
    title: "opportunityList.widget.presetMine",
    request: { mine: true },
  },
  {
    id: "won",
    title: "opportunityList.widget.presetWon",
    request: { status: OpportunityStatus.WON },
  },
  {
    id: "lost",
    title: "opportunityList.widget.presetLost",
    request: { status: OpportunityStatus.LOST },
  },
];

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["crm", "opportunity", "list"],
  aliases: [CRM_PIPELINE_ALIAS] as const,
  title: "opportunityList.title" as const,
  titleShort: "opportunityList.titleShort" as const,
  description: "opportunityList.description" as const,
  category: "crm",
  subCategory: "CRM: Pipeline",
  icon: "target" as const,
  tags: ["tags.crm" as const, "tags.pipeline" as const],
  allowedRoles: crmAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields,
  ui: {
    kind: "collection",
    job: "get-paid",
    recordOf: "crm-opportunity",
    scope: "company",
    view: {
      rows: "opportunities",
      identity: "id",
      title: "title",
      presentation: {
        reference: "customer",
        priority: [
          "expectedRevenue",
          "expectedCloseDate",
          "stageName",
          "nextActivityDate",
        ],
      },
      columns: [
        "title",
        "customer",
        "stageName",
        "expectedRevenue",
        "probability",
        "weightedRevenue",
        "expectedCloseDate",
        "ownerName",
        "nextActivityDate",
        "status",
      ],
      filters: ["search", "status", "stageId", "mine"],
      controls: CrmPipelineControls,
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
        appliedPage: "currentPage",
        appliedPageSize: "pageSizeApplied",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: {
        field: "stageName",
        counts: "stageCounts",
        move: resourceViewRef(fields, "opportunities", opportunityMove.POST, {
          urlPathParams: { opportunityId: "id" },
          data: { stageId: "stageName" },
        }),
      },
      calendar: { field: "expectedCloseDate", basis: "date" },
      savable: ["status", "mine"],
      presets,
      sums: [
        {
          field: "expectedRevenue",
          currency: "currency",
          total: "revenueTotals",
        },
        {
          field: "weightedRevenue",
          currency: "currency",
          total: "weightedTotals",
        },
      ],
      empty: {
        title: "opportunityList.widget.empty",
        hint: "opportunityList.widget.emptyHint",
      },
      open: resourceViewRef(fields, "opportunities", opportunityGet.GET, {
        urlPathParams: { opportunityId: "id" },
      }),
      actions: [
        resourceViewRef(
          fields,
          "opportunities",
          opportunityWon.POST,
          { urlPathParams: { opportunityId: "id" } },
          {
            placement: "button",
            when: { field: "status", in: [OpportunityStatus.OPEN] },
          },
        ),
        // Losing a deal needs a reason the row cannot give: asked in a dialog.
        resourceViewRef(
          fields,
          "opportunities",
          opportunityLost.POST,
          { urlPathParams: { opportunityId: "id" } },
          {
            ask: ["lostReason"],
            when: { field: "status", in: [OpportunityStatus.OPEN] },
          },
        ),
        resourceViewRef(
          fields,
          "opportunities",
          opportunityReopen.POST,
          { urlPathParams: { opportunityId: "id" } },
          {
            when: {
              field: "status",
              in: [OpportunityStatus.WON, OpportunityStatus.LOST],
            },
          },
        ),
      ],
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "opportunityList.success.title" as const,
    description: "opportunityList.success.description" as const,
  },

  examples: {
    requests: {
      default: { companyId: CRM_EXAMPLE_IDS.company, page: 1, pageSize: 80 },
    },
    responses: {
      default: {
        selectedCompanyId: CRM_EXAMPLE_IDS.company,
        canWrite: true,
        total: 1,
        currentPage: 1,
        pageSizeApplied: 80,
        revenueTotals: [{ currency: "EUR", amount: "4800.00" }],
        weightedTotals: [{ currency: "EUR", amount: "1200.00" }],
        stageCounts: { Qualified: 1 },
        stageTotals: {
          [CRM_EXAMPLE_IDS.stage]: [{ currency: "EUR", amount: "4800.00" }],
        },
        stages: [
          {
            id: CRM_EXAMPLE_IDS.stage,
            name: "Qualified",
            probability: 25,
            isWonStage: false,
            isFolded: false,
          },
        ],
        opportunities: [
          {
            id: CRM_EXAMPLE_IDS.opportunity,
            title: "20 office chairs",
            customer: "Muster GmbH",
            partnerId: null,
            stageId: CRM_EXAMPLE_IDS.stage,
            stageName: "Qualified",
            status: "enums.opportunityStatus.open",
            expectedRevenue: 4800,
            weightedRevenue: 1200,
            currency: "EUR",
            probability: 25,
            expectedCloseDate: "2026-12-31",
            ownerUserId: CRM_EXAMPLE_IDS.user,
            ownerName: "Anna",
            nextActivityDate: "2026-12-09",
            nextActivityOverdue: false,
            estimateId: null,
          },
        ],
      },
    },
  },
});

export type CrmPipelineRequestOutput = typeof GET.types.RequestOutput;
export type CrmPipelineResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
