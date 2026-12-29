/**
 * Business Overview
 * GET: the first screen of the admin, a dashboard of the business figures.
 * Every block opens the report behind it.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import {
  AnalyticsGranularity,
  AnalyticsRange,
} from "next-vibe/unified-ui/analytics/enum";
import { analyticsWindowSchema } from "next-vibe/unified-ui/analytics/schema";

import { reportAnalyticsWindowFields } from "@/finance/report-analytics-fields";

import { BUSINESS_FIGURES_ALIAS } from "../figures/constants";
import { BUSINESS_OVERVIEW_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const BusinessOverviewWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.BusinessOverviewWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["analytics", "business", "overview"],
  aliases: [BUSINESS_OVERVIEW_ALIAS],
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "analytics" as const,
  subCategory: "Business" as const,
  icon: "bar-chart-2" as const,
  tags: ["tags.analytics" as const, "tags.overview" as const],
  allowedRoles: [UserRole.ADMIN] as const,
  defaultWebPinned: [UserRole.ADMIN] as const,

  options: {
    formOptions: {
      autoSubmit: true,
      debounceMs: 0,
    },
  },

  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: BusinessOverviewWidgetLazy,
    children: {
      ...reportAnalyticsWindowFields,
      window: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.window" as const,
        schema: analyticsWindowSchema,
      }),
      ...dashboardFields(scopedTranslation, { period: "get.response.window" }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title" as const,
      description: "get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title" as const,
      description: "get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title" as const,
      description: "get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title" as const,
      description: "get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title" as const,
      description: "get.errors.network.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title" as const,
      description: "get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title" as const,
      description: "get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title" as const,
      description: "get.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title" as const,
      description: "get.errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        range: AnalyticsRange.LAST_30_DAYS,
        granularity: AnalyticsGranularity.AUTO,
      },
    },
    responses: {
      default: {
        window: {
          from: "2026-10-23",
          to: "2026-11-21",
          previousFrom: "2026-09-23",
          previousTo: "2026-10-22",
          bucket: "day",
        },
        view: {
          dashboard: BUSINESS_OVERVIEW_ALIAS,
          title: "Business overview",
          companyId: null,
          origin: "default",
          canShare: true,
          period: null,
          range: {
            from: "2026-10-23T00:00:00.000Z",
            to: "2026-11-22T00:00:00.000Z",
          },
          actions: [],
          links: [],
          blocks: [
            {
              id: "signups",
              source: { tool: BUSINESS_FIGURES_ALIAS, figure: "signups" },
              display: "tile",
              width: 3,
              heading: "Signups",
              result: {
                kind: "scalar",
                unit: { kind: "count" },
                current: { value: 96, state: "ready" },
                baseline: { value: 81, state: "ready" },
              },
            },
          ],
        },
      },
    },
  },
});

export type BusinessOverviewResponseOutput = typeof GET.types.ResponseOutput;
export type BusinessOverviewRequestOutput = typeof GET.types.RequestOutput;

const definitions = { GET } as const;
export default definitions;
