import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";
import { sourceUsageSummarySchema } from "./schema";

const SummaryWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.AgentUsageSummaryWidget,
  })),
);
const readError = { title: "failed", description: "failed" } as const;
const dashboard = dashboardFields(scopedTranslation, { period: "description" });

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "usage-meter", "summary"],
  aliases: ["agent-source-usage"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "ai",
  subCategory: "Tools",
  tags: ["title"],
  ui: { kind: "dashboard", scope: "self" },
  icon: "bar-chart-3",
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE, UserRole.PRODUCTION_OFF],
  defaultWebPinned: [UserRole.ADMIN],
  options: { formOptions: { autoSubmit: true, debounceMs: 0 } },
  fields: customWidgetObject({
    render: SummaryWidget,
    noFormElement: true,
    usage: { request: "data", response: true },
    children: {
      ...dashboard,
      view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
      ...senseSourceRequestFields(scopedTranslation, {
        range: "description",
        figures: "title",
      }),
      costsBySource: senseFigureField(scopedTranslation, "records", {
        label: "title",
      }),
      sources: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: z.array(sourceUsageSummarySchema),
      }),
    },
  }),
  successTypes: { title: "title", description: "description" },
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: readError,
    [EndpointErrorTypes.NETWORK_ERROR]: readError,
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "forbidden",
      description: "forbidden",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "forbidden",
      description: "forbidden",
    },
    [EndpointErrorTypes.NOT_FOUND]: readError,
    [EndpointErrorTypes.SERVER_ERROR]: readError,
    [EndpointErrorTypes.UNKNOWN_ERROR]: readError,
    [EndpointErrorTypes.UNSAVED_CHANGES]: readError,
    [EndpointErrorTypes.CONFLICT]: readError,
  },
  examples: {
    requests: { default: {} },
    responses: {
      default: {
        sources: [
          {
            source: "subscription:codex",
            runs: 5,
            costUsd: 0,
            reportedUsd: 0,
            estimatedUsd: null,
            remoteWalletUsd: null,
            listValueUsd: 0.19,
            missingCashCosts: 0,
            missingListValues: 0,
          },
        ],
      },
    },
  },
});

export default { GET };
export type SourceUsageRequest = typeof GET.types.RequestOutput;
export type SourceUsageResponse = typeof GET.types.ResponseOutput;
