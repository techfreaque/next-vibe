/**
 * Acquisition report (GET): where visitors and leads come from, humans vs
 * bots, with drill-down into the filtered lead list.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import {
  senseComparisonModeSchema,
  senseMetricContextSchema,
  senseMetricDescriptorSchema,
} from "next-vibe/dataflow/views/contracts/schema";
import {
  senseTableQuerySchema,
  senseTableResultSchema,
} from "next-vibe/dataflow/views/table/schema";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { analyticsWindowFields } from "next-vibe/unified-ui/analytics/fields";
import {
  analyticsWindowSchema,
  breakdownSchema,
  kpiSchema,
  timeSeriesSchema,
} from "next-vibe/unified-ui/analytics/schema";
import { z } from "zod";

import {
  BotFamily,
  LeadDimension,
  LeadDimensionOptions,
  TrafficFilter,
} from "../enum";
import { leadSegmentFields } from "../filters";
import { ACQUISITION_REPORT_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";
import { acquisitionMetricBindingSchema } from "./metrics";

const AcquisitionReportWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AcquisitionReportWidget })),
);

const todayPaceSchema = z.object({
  day: z.iso.date(),
  asOfUtc: z.string(),
  humanVisits: z.number().int().nonnegative(),
  signups: z.number().int().nonnegative(),
  payers: z.number().int().nonnegative(),
  yesterdaySameHoursSignups: z.number().int().nonnegative(),
  yesterdaySameHoursPayers: z.number().int().nonnegative(),
});

const attributionCoverageSchema = z.object({
  totalSignups: z.number().int().nonnegative(),
  unknownSignups: z.number().int().nonnegative(),
  knownShare: z.number().nullable(),
  unknownShare: z.number().nullable(),
});

const sourceComparisonRowSchema = z.object({
  visitSignups: z.number().int().nonnegative().optional(),
  key: z.string().nullable(),
  humanVisits: z.number().int().nonnegative(),
  signups: z.number().int().nonnegative(),
  previousSignups: z.number().int().nonnegative(),
  payers: z.number().int().nonnegative(),
  previousPayers: z.number().int().nonnegative(),
  revenueUsd: z.number(),
  isCreatorOrCampaign: z.boolean(),
});

const kpis = z.object({
  visits: kpiSchema,
  humanVisits: kpiSchema,
  botVisits: kpiSchema,
  unknownVisits: kpiSchema,
  visitors: kpiSchema,
  humanLeads: kpiSchema,
  botLeads: kpiSchema,
  unknownLeads: kpiSchema,
  signups: kpiSchema,
  /** Signups of automated waves, also counted in `signups`. */
  automatedSignups: kpiSchema,
  visitSignups: kpiSchema.optional(),
  firstChats: kpiSchema,
  payers: kpiSchema,
});

const exampleKpi = { value: 120, previous: 100 };
const exampleResponse = {
  dimensionUsed: LeadDimension.CHANNEL,
  window: {
    from: "2026-10-23",
    to: "2026-11-21",
    previousFrom: "2026-09-23",
    previousTo: "2026-10-22",
    bucket: "day" as const,
  },
  kpis: {
    visits: { value: 1840, previous: 1510 },
    humanVisits: { value: 1700, previous: 1400 },
    botVisits: { value: 140, previous: 110 },
    unknownVisits: { value: 4, previous: 6 },
    visitors: { value: 1320, previous: 1105 },
    humanLeads: exampleKpi,
    botLeads: { value: 640, previous: 410 },
    unknownLeads: { value: 12, previous: 9 },
    signups: { value: 38, previous: 31 },
    automatedSignups: { value: 0, previous: 0 },
    firstChats: { value: 210, previous: 180 },
    payers: { value: 6, previous: 4 },
  },
  trend: {
    buckets: ["2026-11-20", "2026-11-21"],
    series: [
      { key: "humanLeads", values: [4, 6] },
      { key: "botLeads", values: [20, 18] },
    ],
  },
  breakdown: [
    {
      key: "direct",
      metrics: { visits: 900, leads: 700, botShare: 0.4, signups: 20 },
    },
  ],
  agents: [
    {
      key: "leadAnalytics.botFamily.human",
      metrics: { visits: 900, leads: 120, botShare: 0, signups: 20 },
    },
  ],
  browserLanguagesLast30Days: [
    { language: "en", count: 80 },
    { language: "hi", count: 24 },
  ],
  coverage: { visitsSince: "2026-11-07", journeysSince: "2026-08-29" },
};

const { view: dashboardView, ...dashboardControls } = dashboardFields(
  scopedTranslation,
  { period: "get.response.window" },
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["leads", "analytics", "acquisition"],
  aliases: [ACQUISITION_REPORT_ALIAS],
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  category: "leads",
  subCategory: "Analytics",
  icon: "trending-up",
  tags: ["tags.leads", "tags.analytics"],
  allowedRoles: [UserRole.ADMIN],
  defaultWebPinned: [UserRole.ADMIN],

  options: {
    formOptions: {
      autoSubmit: true,
      debounceMs: 400,
    },
  },

  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: AcquisitionReportWidget,
    children: {
      ...analyticsWindowFields,
      ...dashboardControls,
      view: { ...dashboardView, schema: dashboardView.schema.optional() },
      range: {
        ...analyticsWindowFields.range,
        schema: z.enum(AnalyticsRange).default(AnalyticsRange.LAST_7_DAYS),
      },
      ...leadSegmentFields,
      dimension: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "leadAnalytics.dimension.label",
        description: "leadAnalytics.dimension.description",
        options: LeadDimensionOptions,
        columns: 3,
        schema: z.enum(LeadDimension).optional(),
      }),
      compare: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.response.window",
        schema: senseComparisonModeSchema.optional(),
      }),
      table: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.response.breakdown",
        schema: senseTableQuerySchema.optional(),
      }),
      evidence: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.response.kpis",
        schema: z
          .object({
            metric: z.enum(["signups", "payers"]).optional(),
            breakdown: z.boolean().optional(),
            bucket: z.iso.date().optional(),
            sourceKey: z.string().max(800).optional(),
            sourceMissing: z.boolean().optional(),
            page: z.int().positive().max(100_000).optional(),
          })
          .optional(),
      }),
      signupEvidence: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.kpis",
        schema: z
          .object({
            bucket: z.iso.date().optional(),
            page: z.int().positive(),
            result: senseTableResultSchema,
          })
          .optional(),
      }),
      sourceTable: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.breakdown",
        schema: senseTableResultSchema.optional(),
      }),
      sense: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.kpis",
        schema: z
          .object({
            context: senseMetricContextSchema,
            source: senseMetricDescriptorSchema,
            metrics: z.array(acquisitionMetricBindingSchema),
          })
          .optional(),
      }),
      dimensionUsed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "leadAnalytics.dimension.label",
        schema: z.enum(LeadDimension),
      }),
      window: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.window",
        schema: analyticsWindowSchema,
      }),
      kpis: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.kpis",
        schema: kpis,
      }),
      trend: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.trend",
        schema: timeSeriesSchema,
      }),
      breakdown: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.breakdown",
        schema: breakdownSchema,
      }),
      agents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.agents",
        schema: breakdownSchema,
      }),
      browserLanguagesLast30Days: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.browserLanguagesLast30Days",
        schema: z.array(
          z.object({
            language: z.string(),
            count: z.number(),
          }),
        ),
      }),
      coverage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.coverage",
        schema: z.object({
          visitsSince: z.string().nullable(),
          journeysSince: z.string().nullable(),
        }),
      }),
      todayPace: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.window",
        schema: todayPaceSchema.optional(),
      }),
      attributionCoverage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.coverage",
        schema: attributionCoverageSchema.optional(),
      }),
      sourceComparison: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.breakdown",
        schema: z.array(sourceComparisonRowSchema).optional(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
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
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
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
    requests: {
      default: { range: AnalyticsRange.LAST_7_DAYS },
      bots: {
        range: AnalyticsRange.LAST_7_DAYS,
        traffic: TrafficFilter.BOTS,
        dimension: LeadDimension.BOT_FAMILY,
      },
    },
    responses: {
      default: exampleResponse,
      bots: {
        ...exampleResponse,
        dimensionUsed: LeadDimension.BOT_FAMILY,
        breakdown: [
          {
            key: BotFamily.AUTOMATION,
            metrics: { visits: 18, leads: 32, botShare: 1, signups: 0 },
          },
        ],
      },
    },
  },
});

export type AcquisitionReportRequestOutput = typeof GET.types.RequestOutput;
export type AcquisitionReportResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
