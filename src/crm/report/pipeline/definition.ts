import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods } from "next-vibe/core/definition/enums";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";

import { pipelineFilters } from "../../figures/filters";
import { scopedTranslation } from "../../i18n";
import {
  CRM_EXAMPLE_IDS,
  crmAllowedRoles,
  crmErrorTypes,
} from "../../shared/endpoint-basics";
import { CRM_PIPELINE_DASHBOARD_ALIAS } from "./constants";

const PipelineReportWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmPipelineReportWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["crm", "report", "pipeline"],
  aliases: [CRM_PIPELINE_DASHBOARD_ALIAS],
  title: "pipelineReport.title",
  titleShort: "pipelineReport.titleShort",
  description: "pipelineReport.description",
  category: "crm",
  subCategory: "CRM: Reporting",
  icon: "bar-chart-3",
  tags: ["tags.crm", "tags.report"],
  allowedRoles: crmAllowedRoles,
  ui: { kind: "report", job: "get-paid", scope: "company" },
  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },
  fields: customWidgetObject({
    render: PipelineReportWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...pipelineFilters,
      ...dashboardFields(scopedTranslation, {
        period: "pipelineReport.period",
      }),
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
      },
    },
    responses: {
      default: {
        view: {
          dashboard: CRM_PIPELINE_DASHBOARD_ALIAS,
          title: "Pipeline analysis",
          companyId: CRM_EXAMPLE_IDS.company,
          origin: "default",
          canShare: false,
          period: null,
          range: {
            from: "2026-01-01T00:00:00.000Z",
            to: "2027-01-01T00:00:00.000Z",
          },
          actions: [],
          links: [],
          blocks: [],
        },
      },
    },
  },
});

export type CrmPipelineReportRequestOutput = typeof GET.types.RequestOutput;
export type CrmPipelineReportResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
