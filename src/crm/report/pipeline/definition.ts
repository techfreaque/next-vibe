/**
 * CRM Pipeline Analysis
 * GET: open pipeline per stage (count, expected and weighted revenue), deals
 * won and lost in a period with win rate and average days to win, and the
 * same per salesperson. Amounts are split per currency, never mixed. The
 * company that sells the platform also gets its website customer funnel,
 * read from the payments themselves.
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
  crmDateSchema,
  crmDayResponseSchema,
  crmErrorTypes,
} from "../../shared/definition-shared";

const PipelineReportWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmPipelineReportWidget })),
);

const amountsSchema = z.array(
  z.object({ currency: z.string(), amount: z.number() }),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["crm", "report", "pipeline"],
  aliases: ["crm-pipeline-report"],
  title: "pipelineReport.title" as const,
  titleShort: "pipelineReport.titleShort" as const,
  description: "pipelineReport.description" as const,
  category: "crm",
  subCategory: "CRM: Reporting",
  icon: "bar-chart-3" as const,
  tags: ["tags.crm" as const, "tags.report" as const],
  allowedRoles: crmAllowedRoles,
  ui: { kind: "report", job: "get-paid", scope: "company" },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  fields: customWidgetObject({
    render: PipelineReportWidgetLazy,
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
      from: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.from.label" as const,
        description: "fields.from.description" as const,
        placeholder: "fields.from.placeholder" as const,
        columns: 6,
        schema: crmDateSchema.optional(),
      }),
      to: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.to.label" as const,
        description: "fields.to.description" as const,
        placeholder: "fields.to.placeholder" as const,
        columns: 6,
        schema: crmDateSchema.optional(),
      }),

      selectedCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId.label" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      periodFrom: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.periodFrom" as const,
        schema: crmDayResponseSchema,
      }),
      periodTo: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.periodTo" as const,
        schema: crmDayResponseSchema,
      }),
      openCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.openCount" as const,
        schema: z.number().int(),
      }),
      openRevenue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.expectedRevenue" as const,
        schema: amountsSchema,
      }),
      openWeighted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.weightedRevenue" as const,
        schema: amountsSchema,
      }),
      wonCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.wonCount" as const,
        schema: z.number().int(),
      }),
      lostCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.lostCount" as const,
        schema: z.number().int(),
      }),
      winRate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.winRate" as const,
        schema: z.number().nullable(),
      }),
      avgDaysToWin: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.avgDaysToWin" as const,
        schema: z.number().nullable(),
      }),
      wonRevenue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.wonRevenue" as const,
        schema: amountsSchema,
      }),
      platform: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.platform" as const,
        schema: z
          .object({
            checkoutsStarted: z.number().int(),
            newCustomers: z.number().int(),
            openCheckouts: z.number().int(),
            abandonedCheckouts: z.number().int(),
            websiteRevenue: amountsSchema,
          })
          .nullable(),
      }),
      byStage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.byStage" as const,
        schema: z.array(
          z.object({
            stageId: z.uuid(),
            stageName: z.string(),
            currency: z.string().nullable(),
            count: z.number().int(),
            expectedRevenue: z.number(),
            weightedRevenue: z.number(),
          }),
        ),
      }),
      byOwner: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.byOwner" as const,
        schema: z.array(
          z.object({
            ownerUserId: z.uuid().nullable(),
            ownerName: z.string().nullable(),
            openCount: z.number().int(),
            openRevenue: amountsSchema,
            openWeighted: amountsSchema,
            wonCount: z.number().int(),
            lostCount: z.number().int(),
            winRate: z.number().nullable(),
            wonRevenue: amountsSchema,
          }),
        ),
      }),
    },
  }),

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "pipelineReport.success.title" as const,
    description: "pipelineReport.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: CRM_EXAMPLE_IDS.company,
        from: "2026-01-01",
        to: "2026-12-31",
      },
    },
    responses: {
      default: {
        selectedCompanyId: CRM_EXAMPLE_IDS.company,
        periodFrom: "2026-01-01",
        periodTo: "2026-12-31",
        openCount: 2,
        openRevenue: [{ currency: "EUR", amount: 7800 }],
        openWeighted: [{ currency: "EUR", amount: 1950 }],
        wonCount: 1,
        lostCount: 1,
        winRate: 50,
        avgDaysToWin: 12.5,
        wonRevenue: [{ currency: "EUR", amount: 4800 }],
        platform: null,
        byStage: [
          {
            stageId: CRM_EXAMPLE_IDS.stage,
            stageName: "Qualified",
            currency: "EUR",
            count: 2,
            expectedRevenue: 7800,
            weightedRevenue: 1950,
          },
        ],
        byOwner: [
          {
            ownerUserId: CRM_EXAMPLE_IDS.user,
            ownerName: "Anna",
            openCount: 2,
            openRevenue: [{ currency: "EUR", amount: 7800 }],
            openWeighted: [{ currency: "EUR", amount: 1950 }],
            wonCount: 1,
            lostCount: 1,
            winRate: 50,
            wonRevenue: [{ currency: "EUR", amount: 4800 }],
          },
        ],
      },
    },
  },
});

export type CrmPipelineReportRequestOutput = typeof GET.types.RequestOutput;
export type CrmPipelineReportResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
