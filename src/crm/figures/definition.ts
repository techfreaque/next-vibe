import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { objectField } from "next-vibe/unified-ui/_shared/utils-i18n";

import { type CrmTranslationKey, scopedTranslation } from "../i18n";
import {
  CRM_EXAMPLE_IDS,
  crmAllowedRoles,
  crmErrorTypes,
} from "../shared/endpoint-basics";
import { CRM_PIPELINE_FIGURES_ALIAS } from "./constants";
import { pipelineFilters } from "./filters";

function scalar(
  label: CrmTranslationKey,
): ReturnType<typeof senseFigureField<typeof scopedTranslation, "scalar">> {
  return senseFigureField(scopedTranslation, "scalar", { label });
}

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["crm", "figures"],
  aliases: [CRM_PIPELINE_FIGURES_ALIAS],
  title: "pipelineReport.figures",
  titleShort: "pipelineReport.figures",
  description: "pipelineReport.description",
  category: "crm",
  subCategory: "CRM: Reporting",
  icon: "bar-chart-3",
  tags: ["tags.crm", "tags.report"],
  allowedRoles: crmAllowedRoles,
  ui: { scope: "company" },
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      ...pipelineFilters,
      ...senseSourceRequestFields(scopedTranslation, {
        range: "pipelineReport.period",
        figures: "pipelineReport.figures",
      }),
      openCount: scalar("inquiry.openInquiries"),
      openRevenue: scalar("response.revenueTotals"),
      openWeighted: scalar("response.weightedTotals"),
      todayCalls: senseFigureField(scopedTranslation, "groups", {
        label: "inquiry.todayCalls",
      }),
      wonCount: scalar("response.wonCount"),
      lostCount: scalar("response.lostCount"),
      winRate: scalar("response.winRate"),
      avgDaysToWin: scalar("response.avgDaysToWin"),
      wonRevenue: scalar("response.wonRevenue"),
      byStage: senseFigureField(scopedTranslation, "groups", {
        label: "response.byStage",
      }),
      byOwner: senseFigureField(scopedTranslation, "groups", {
        label: "response.byOwner",
      }),
      checkoutsStarted: senseFigureField(scopedTranslation, "scalar", {
        label: "pipelineReport.widget.platformStarted",
        description: "pipelineReport.widget.platformHint",
      }),
      newCustomers: scalar("pipelineReport.widget.platformNewCustomers"),
      openCheckouts: scalar("pipelineReport.widget.platformOpen"),
      abandonedCheckouts: scalar("pipelineReport.widget.platformAbandoned"),
      websiteRevenue: scalar("pipelineReport.widget.platformRevenue"),
    },
  }),
  errorTypes: crmErrorTypes,
  successTypes: {
    title: "pipelineReport.success.title",
    description: "pipelineReport.success.description",
  },
  examples: {
    requests: {
      default: {
        companyId: CRM_EXAMPLE_IDS.company,
        from: "2026-01-01",
        to: "2026-12-31",
        figures: ["openCount"],
      },
    },
    responses: {
      default: {
        openCount: {
          kind: "scalar",
          current: { value: 2, state: "ready" },
          baseline: null,
        },
      },
    },
  },
});

export type CrmPipelineFiguresRequestOutput = typeof GET.types.RequestOutput;
export type CrmPipelineFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
