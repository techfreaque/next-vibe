import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { analyticsSourceFields } from "next-vibe/dataflow/dashboard/analytics";
import {
  dashboardFields,
  senseFigureField,
} from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { categorySummarySchema } from "next-vibe/unified-ui/_shared/category-summary";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import overview from "../overview/definition";
import { scopedTranslation } from "../overview/i18n";
import { PLATFORM_SUMMARY_ALIAS } from "./layout";

const summarySchema = categorySummarySchema(
  z.enum([
    "get.widget.kpi.signups",
    "get.widget.kpi.revenue",
    "get.widget.kpi.payers",
    "get.widget.kpi.humanLeads",
    "platformSummary.creditsPurchased",
    "platformSummary.creditsUsed",
    "platformSummary.creditsUnused",
    "platformSummary.activeSubscriptions",
    "platformSummary.renewalsSoon",
    "platformSummary.pastDueSubscriptions",
    "platformSummary.pendingPayouts",
    "platformSummary.reviewPayouts",
    "platformSummary.pendingPayoutValue",
    "platformSummary.messagesSent",
    "platformSummary.messagesBounced",
    "platformSummary.messagesFailed",
    "platformSummary.activeCompanies",
    "platformSummary.inactiveCompanies",
    "platformSummary.totalConnections",
    "platformSummary.grossReceipts",
    "platformSummary.refunds",
    "platformSummary.netReceipts",
    "platformSummary.valuationCost",
    "platformSummary.valuationMargin",
    "platformSummary.newAccount",
    "platformSummary.receivedPayment",
    "platformSummary.completedTask",
    "get.widget.alerts.tasks",
    "get.widget.alerts.connections",
    "get.widget.alerts.failedPayments",
    "get.widget.alerts.disputes",
  ]),
);
const render = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PlatformSummaryWidget })),
);

const { view: dashboardView, ...dashboardControls } = dashboardFields(
  scopedTranslation,
  { period: "platformSummary.period" },
);

const { GET } = createEndpoint({
  method: Methods.GET,
  path: ["analytics", "business", "summary"],
  aliases: [PLATFORM_SUMMARY_ALIAS],
  title: "platformSummary.title",
  titleShort: "platformSummary.title",
  description: "platformSummary.description",
  scopedTranslation,
  allowedRoles: [UserRole.ADMIN],
  category: "analytics",
  subCategory: "Business",
  icon: "bar-chart-2",
  tags: ["tags.overview"],
  fields: customWidgetObject({
    render,
    usage: { request: "data", response: true },
    children: {
      ...dashboardControls,
      ...analyticsSourceFields,
      view: { ...dashboardView, schema: dashboardView.schema.optional() },
      platformCost: senseFigureField(scopedTranslation, "scalar", {
        label: "platformSummary.valuationCost",
        onlyOn: "ownScreen",
      }),
      platformMargin: senseFigureField(scopedTranslation, "scalar", {
        label: "platformSummary.valuationMargin",
        onlyOn: "ownScreen",
      }),
      platformMetrics: senseFigureField(scopedTranslation, "records", {
        label: "platformSummary.title",
      }),
      platformAttention: senseFigureField(scopedTranslation, "status", {
        label: "figureNames.platformAttention",
      }),
      platformRecent: senseFigureField(scopedTranslation, "records", {
        label: "platformSummary.recent",
      }),
      section: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        hidden: true,
        includeInCacheKey: true,
        label: "platformSummary.title",
        schema: z
          .enum([
            "acquisition",
            "money",
            "payments",
            "operations",
            "usage",
            "activity",
            "credits",
            "subscriptions",
            "referral",
            "messenger",
            "instances",
            "companies",
          ])
          .optional(),
      }),
      profile: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        hidden: true,
        includeInCacheKey: true,
        label: "platformSummary.title",
        schema: z.literal("home").optional(),
      }),
      summary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "platformSummary.title",
        schema: summarySchema,
      }),
    },
  }),
  errorTypes: overview.GET.errorTypes,
  successTypes: {
    title: "platformSummary.title",
    description: "platformSummary.description",
  },
  examples: {
    requests: { default: {} },
    responses: {
      default: {
        summary: {
          from: "2026-10-23",
          to: "2026-11-21",
          kpis: [
            {
              label: "get.widget.kpi.signups",
              value: 28,
              previous: 25,
              format: "number",
              drill: { alias: "acquisition-report" },
            },
            {
              label: "get.widget.kpi.revenue",
              value: 2450,
              previous: 1800,
              format: "money",
              currency: "USD",
              drill: { alias: "revenue-report" },
            },
          ],
          attentionAvailable: true,
          attention: [
            {
              label: "get.widget.alerts.tasks",
              count: 1,
              severity: "warning",
              drill: { alias: "task-health" },
            },
          ],
          recent: [],
        },
      },
    },
  },
});

export type PlatformSummaryInput = typeof GET.types.RequestOutput;
export type PlatformSummaryOutput = typeof GET.types.ResponseOutput;
export default { GET };
