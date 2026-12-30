/**
 * Historical ratio comparison: the key financial ratios per year, quarter
 * or month side by side, with change, average, trend and saved snapshots.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  amountRowSchema,
  EXAMPLE_COMPANY_ID,
  periodKindSchema,
  ratioHistoryErrorTypes,
  ratioHistoryRoles,
  ratioPeriodSchema,
  ratioRowSchema,
} from "./definition-shared";
import {
  RatioDirection,
  RatioPeriodKind,
  RatioPeriodKindOptions,
} from "./enum";
import { scopedTranslation } from "./i18n";
import { RATIO_HISTORY_ALIAS } from "./layout";

export { RATIO_HISTORY_ALIAS } from "./layout";

const RatioHistoryWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RatioHistoryWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "reports", "ratio-history"],
  aliases: [RATIO_HISTORY_ALIAS, "financial-ratio-history"],
  allowedRoles: ratioHistoryRoles,
  title: "history.title" as const,
  titleShort: "history.titleShort" as const,
  description: "history.description" as const,
  category: "accounting",
  subCategory: "Ledger",
  icon: "line-chart" as const,
  tags: ["tags.ratios" as const, "tags.reports" as const],
  ui: { kind: "report", job: "close-month", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: RatioHistoryWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        includeInCacheKey: true,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      periodKind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.periodKind" as const,
        options: RatioPeriodKindOptions,
        includeInCacheKey: true,
        schema: periodKindSchema.default(RatioPeriodKind.YEAR),
      }),
      periods: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.periods" as const,
        description: "fields.periodsHint" as const,
        includeInCacheKey: true,
        schema: z.number().int().min(2).max(12).default(5),
      }),

      ...dashboardFields(scopedTranslation, { period: "fields.periodKind" }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      formulaVersion: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.formulaVersion" as const,
        schema: z.string(),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      columns: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.columns" as const,
        schema: z.array(ratioPeriodSchema),
      }),
      ratios: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.ratios" as const,
        schema: z.array(ratioRowSchema),
      }),
      amounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.amounts" as const,
        schema: z.array(amountRowSchema),
      }),
    },
  }),
  errorTypes: ratioHistoryErrorTypes,
  successTypes: {
    title: "history.success" as const,
    description: "history.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        periodKind: RatioPeriodKind.YEAR,
        periods: 3,
      },
    },
    responses: {
      default: {
        view: {
          dashboard: RATIO_HISTORY_ALIAS,
          title: "Financial ratios over time",
          companyId: EXAMPLE_COMPANY_ID,
          origin: "default",
          canShare: false,
          period: null,
          range: null,
          blocks: [],
          actions: [],
          links: [],
        },
        currency: "EUR",
        formulaVersion: "fa-1",
        canManage: true,
        columns: [
          {
            label: "2024",
            start: "2024-01-01",
            end: "2024-12-31",
            partial: false,
            empty: false,
            savedAt: "2025-03-01",
          },
          {
            label: "2025",
            start: "2025-01-01",
            end: "2025-12-31",
            partial: false,
            empty: false,
            savedAt: null,
          },
          {
            label: "2026",
            start: "2026-01-01",
            end: "2026-12-11",
            partial: true,
            empty: false,
            savedAt: null,
          },
        ],
        ratios: [
          {
            key: "currentRatio",
            unit: "ratio",
            higherIsBetter: true,
            values: [1.4, 1.6, 1.9],
            saved: [1.4, null, null],
            latest: 1.9,
            previous: 1.6,
            changePercent: 18.75,
            average: 1.6333,
            vsAverage: 0.2667,
            direction: RatioDirection.IMPROVING,
          },
        ],
        amounts: [{ key: "revenue", values: [120000, 150000, 170000] }],
      },
    },
  },
});

export type RatioHistoryRequest = typeof GET.types.RequestOutput;
export type RatioHistoryDashboardResponse = typeof GET.types.ResponseOutput;
export type RatioHistoryResponse = Omit<RatioHistoryDashboardResponse, "view">;

export default { GET };
