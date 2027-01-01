/**
 * Collections, refunds and recurring revenue of the whole platform. Dashboards
 * pick from these figures; the revenue report shows the details.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { EndpointErrorTypes, Methods } from "next-vibe/core/definition/enums";
import { analyticsSourceFields } from "next-vibe/dataflow/dashboard/analytics";
import {
  senseFigureField,
  SenseFiguresWidgetLazy,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { z } from "zod";

import { reportAnalyticsWindowFields } from "@/finance/report-analytics-fields";

import { revenueFilterFields } from "../revenue/definition";
import { scopedTranslation } from "../revenue/i18n";
import { REVENUE_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "analytics", "figures"],
  aliases: [REVENUE_FIGURES_ALIAS],
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  icon: "trending-up",
  category: "payments",
  subCategory: "Transactions",
  tags: ["get.tags.revenue", "get.tags.mrr"],
  allowedRoles: [UserRole.ADMIN],
  ui: { scope: "platform" },

  fields: customWidgetObject({
    render: SenseFiguresWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...analyticsSourceFields,
      ...revenueFilterFields,
      reportView: {
        ...dashboardFields(scopedTranslation, {
          period: "analytics.range.label",
        }).editing,
      },
      reportRange: {
        ...reportAnalyticsWindowFields.range,
        hidden: true,
        includeInCacheKey: true,
        schema: z.enum(AnalyticsRange).optional(),
      },
      reportFrom: {
        ...reportAnalyticsWindowFields.from,
        hidden: true,
        includeInCacheKey: true,
        schema: z.iso.date().optional(),
      },
      reportTo: {
        ...reportAnalyticsWindowFields.to,
        hidden: true,
        includeInCacheKey: true,
        schema: z.iso.date().optional(),
      },
      grossRevenueUsd: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.grossRevenueUsd",
        description: "widget.hint.grossRevenueUsd",
      }),
      netRevenueUsd: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.netRevenueUsd",
        description: "widget.hint.netRevenueUsd",
      }),
      refundsUsd: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.refundsUsd",
        description: "widget.hint.refundsUsd",
      }),
      mrrUsd: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.mrrUsd",
        description: "widget.hint.mrrUsd",
      }),
      payingCustomers: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.payingCustomers",
        description: "widget.hint.payingCustomers",
      }),
      activeSubscriptions: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.activeSubscriptions",
        description: "widget.hint.activeSubscriptions",
      }),
      newSubscriptions: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.newSubscriptions",
        description: "widget.hint.newSubscriptions",
      }),
      churnedSubscriptions: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.churnedSubscriptions",
        description: "widget.hint.churnedSubscriptions",
      }),
      renewals: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.renewals",
        description: "widget.hint.renewals",
      }),
      firstPayments: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.extra.firstPayments",
      }),
      packPurchases: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.packPurchases",
        description: "widget.hint.packPurchases",
      }),
      disputes: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.disputes",
        description: "widget.hint.disputes",
      }),
      failedPayments: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.failedPayments",
        description: "widget.hint.failedPayments",
      }),
      revenueByKind: senseFigureField(scopedTranslation, "series", {
        label: "widget.chart.kind",
      }),
      subscriptionFlow: senseFigureField(scopedTranslation, "series", {
        label: "widget.chart.flow",
      }),
      mrrOverTime: senseFigureField(scopedTranslation, "series", {
        label: "widget.extra.mrrChart",
      }),
      totalFees: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.costs.totalFees",
      }),
      alertRefunds: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.costs.alertRefunds",
      }),
      collectionsTrend: senseFigureField(scopedTranslation, "series", {
        label: "widget.collectionsTrend",
      }),
      revenueByProcessor: senseFigureField(scopedTranslation, "series", {
        label: "widget.chart.processor",
      }),
      byPlan: senseFigureField(scopedTranslation, "records", {
        label: "widget.breakdown.byPlan",
      }),
      byProcessor: senseFigureField(scopedTranslation, "records", {
        label: "widget.breakdown.byProcessor",
      }),
      byCurrency: senseFigureField(scopedTranslation, "records", {
        label: "widget.breakdown.byCurrency",
      }),
      recentPayments: senseFigureField(scopedTranslation, "records", {
        label: "widget.breakdown.recent",
      }),
      settlement: senseFigureField(scopedTranslation, "records", {
        label: "widget.costs.title",
      }),
      givenBackFees: senseFigureField(scopedTranslation, "records", {
        label: "widget.costs.givenBack.title",
      }),
      checkoutConversion: senseFigureField(scopedTranslation, "records", {
        label: "widget.checkoutConversion.title",
      }),
      churnRate: senseFigureField(scopedTranslation, "series", {
        label: "widget.extra.churnChart",
      }),
      churnSamples: senseFigureField(scopedTranslation, "records", {
        label: "widget.recurring.sampleSizes",
      }),
      mrrBridge: senseFigureField(scopedTranslation, "records", {
        label: "widget.whyMrrTitle",
      }),
      cancellationReasons: senseFigureField(scopedTranslation, "records", {
        label: "widget.cancellationsTitle",
      }),
      retentionCohorts: senseFigureField(scopedTranslation, "cohort", {
        label: "widget.recurring.cohorts",
      }),
      upcomingRenewals: senseFigureField(scopedTranslation, "records", {
        label: "widget.recurring.renewals",
      }),
      observedChurn: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.extra.churnChart",
      }),
      scheduledChurn: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.scheduledChurn",
      }),
      attention: senseFigureField(scopedTranslation, "status", {
        label: "widget.needsYouTitle",
      }),
      today: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.today",
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title",
      description: "get.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title",
      description: "get.errors.network.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title",
      description: "get.errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
    },
  },
  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },
  examples: {
    requests: { default: { figures: ["mrrUsd"] } },
    responses: {
      default: {
        mrrUsd: {
          kind: "scalar",
          current: { value: 1240, state: "ready" },
          baseline: { value: 980, state: "ready" },
        },
      },
    },
  },
});

export type RevenueFiguresRequestOutput = typeof GET.types.RequestOutput;
export type RevenueFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
