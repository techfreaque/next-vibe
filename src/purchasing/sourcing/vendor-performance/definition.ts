import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import vendorDetail from "@/purchasing/vendor/[vendorId]/get/definition";

import {
  companyPickerEndpoint,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_VENDOR_ID,
  sourcingDateSchema,
  sourcingErrorTypes,
  sourcingRoles,
  vendorPickerEndpoint,
} from "../definition-shared";
import { VendorRating, VendorRatingOptions } from "../enum";
import {
  performancePointSchema,
  scoreRulesSchema,
  vendorPerformanceSchema,
} from "../fields";
import { scopedTranslation } from "../i18n";
import { VENDOR_PERFORMANCE_ALIAS } from "./layout";

const VendorPerformanceWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorPerformanceWidget })),
);

const VendorPerformanceControlsLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorPerformanceControls })),
);

const fields = customWidgetObject({
  render: VendorPerformanceWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...dashboardFields(scopedTranslation, { period: "fields.period" }),
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.companyId" as const,
      includeInCacheKey: true,
      schema: z.uuid(),
      listEndpoint: companyPickerEndpoint,
      labelField: "name",
    }),
    from: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.from" as const,
      description: "fields.fromHint" as const,
      placeholder: "fields.datePlaceholder" as const,
      includeInCacheKey: true,
      schema: sourcingDateSchema.optional(),
    }),
    to: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.to" as const,
      placeholder: "fields.datePlaceholder" as const,
      includeInCacheKey: true,
      schema: sourcingDateSchema.optional(),
    }),
    vendorId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.vendor" as const,
      description: "fields.vendorFilterHint" as const,
      includeInCacheKey: true,
      schema: z.uuid().optional(),
      listEndpoint: vendorPickerEndpoint,
      labelField: "name",
    }),

    fromOut: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.from" as const,
      schema: z.string(),
    }),
    toOut: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.to" as const,
      schema: z.string(),
    }),
    vendors: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          vendorId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.vendor",
            hidden: true,
            schema: vendorPerformanceSchema.shape.vendorId,
          }),
          vendorName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.vendor",
            schema: vendorPerformanceSchema.shape.vendorName,
          }),
          rating: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.rating",
            options: [...VendorRatingOptions],
            schema: vendorPerformanceSchema.shape.rating,
          }),
          score: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.score",
            schema: vendorPerformanceSchema.shape.score,
          }),
          onTimeRate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.onTimeRate",
            schema: vendorPerformanceSchema.shape.onTimeRate,
          }),
          fillRate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.fillRate",
            schema: vendorPerformanceSchema.shape.fillRate,
          }),
          billAccuracyRate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.billAccuracyRate",
            schema: vendorPerformanceSchema.shape.billAccuracyRate,
          }),
          responseRate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.responseRate",
            schema: vendorPerformanceSchema.shape.responseRate,
          }),
          avgLeadTimeDays: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.avgLeadTimeDays",
            schema: vendorPerformanceSchema.shape.avgLeadTimeDays,
          }),
          orders: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.orders",
            schema: vendorPerformanceSchema.shape.orders,
          }),
          deliveries: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.deliveries",
            hidden: true,
            schema: vendorPerformanceSchema.shape.deliveries,
          }),
        },
      }),
    }),
    series: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.series" as const,
      schema: z.array(performancePointSchema),
    }),
    rules: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.rules" as const,
      schema: scoreRulesSchema,
    }),
    rulesSaved: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    canEditRules: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["purchasing", "sourcing", "vendor-performance"],
  aliases: [VENDOR_PERFORMANCE_ALIAS],
  allowedRoles: sourcingRoles,
  title: "performance.title" as const,
  titleShort: "performance.titleShort" as const,
  description: "performance.description" as const,
  category: "purchasing",
  icon: "trophy" as const,
  tags: ["tags.purchasing" as const, "tags.performance" as const],
  ui: {
    kind: "collection",
    scope: "company",
    view: {
      rows: "vendors",
      identity: "vendorId",
      title: "vendorName",
      columns: [
        "vendorName",
        "rating",
        "score",
        "onTimeRate",
        "fillRate",
        "billAccuracyRate",
        "responseRate",
        "avgLeadTimeDays",
        "orders",
      ],
      presentation: {
        priority: [
          "rating",
          "score",
          "onTimeRate",
          "fillRate",
          "billAccuracyRate",
          "responseRate",
          "avgLeadTimeDays",
          "orders",
        ],
      },
      filters: ["vendorId", "from", "to"],
      savable: ["vendorId", "from", "to"],
      paging: { kind: "complete", max: 5000 },
      company: { request: "companyId" },
      create: false,
      empty: { title: "performance.empty", hint: "performance.emptyMessage" },
      controls: VendorPerformanceControlsLazy,
      open: resourceViewRef(fields, "vendors", vendorDetail.GET, {
        urlPathParams: { vendorId: "vendorId" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
  errorTypes: sourcingErrorTypes,
  successTypes: {
    title: "performance.success" as const,
    description: "performance.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        view: {
          dashboard: VENDOR_PERFORMANCE_ALIAS,
          title: "Supplier performance",
          companyId: EXAMPLE_COMPANY_ID,
          origin: "default",
          canShare: false,
          period: null,
          range: null,
          actions: [],
          links: [],
          blocks: [],
        },
        fromOut: "2026-01-01",
        toOut: "2026-12-11",
        vendors: [
          {
            vendorId: EXAMPLE_VENDOR_ID,
            vendorName: "Office Supply s.r.o.",
            orders: 12,
            deliveries: 14,
            onTimeRate: 0.857,
            fillRate: 0.98,
            billAccuracyRate: 1,
            responseRate: 0.75,
            avgLeadTimeDays: 6.5,
            score: 91,
            rating: VendorRating.GOOD,
          },
        ],
        series: [
          {
            month: "2026-11",
            deliveries: 3,
            onTimeRate: 1,
            fillRate: 1,
            score: 100,
          },
        ],
        rules: {
          onTimeWeight: 40,
          fillRateWeight: 30,
          billAccuracyWeight: 20,
          responseWeight: 10,
          atRiskBelow: 60,
          watchBelow: 80,
          quotePriceWeight: 60,
          quoteLeadTimeWeight: 20,
          quotePerformanceWeight: 20,
        },
        rulesSaved: false,
        canEditRules: true,
      },
    },
  },
});

export type VendorPerformanceRequest = typeof GET.types.RequestOutput;
export type VendorPerformanceDashboardResponse =
  typeof GET.types.ResponseOutput;
export type VendorPerformanceResponse = Omit<
  VendorPerformanceDashboardResponse,
  "view"
>;

export default { GET };
