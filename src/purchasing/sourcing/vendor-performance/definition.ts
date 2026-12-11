import { createEndpoint } from "next-vibe/core/definition/create-i18n";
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

import {
  companyPickerEndpoint,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_VENDOR_ID,
  sourcingDateSchema,
  sourcingErrorTypes,
  sourcingRoles,
  vendorPickerEndpoint,
} from "../definition-shared";
import { VendorRating } from "../enum";
import {
  performancePointSchema,
  scoreRulesSchema,
  vendorPerformanceSchema,
} from "../fields";
import { scopedTranslation } from "../i18n";

const VendorPerformanceWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorPerformanceWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["purchasing", "sourcing", "vendor-performance"],
  aliases: ["purchasing-vendor-performance"],
  allowedRoles: sourcingRoles,
  title: "performance.title" as const,
  titleShort: "performance.titleShort" as const,
  description: "performance.description" as const,
  category: "purchasing",
  icon: "trophy" as const,
  tags: ["tags.purchasing" as const, "tags.performance" as const],
  ui: { kind: "collection", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: VendorPerformanceWidgetLazy,
    usage: { request: "data", response: true },
    children: {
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
      vendors: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vendors" as const,
        schema: z.array(vendorPerformanceSchema),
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
  }),
  errorTypes: sourcingErrorTypes,
  successTypes: {
    title: "performance.success" as const,
    description: "performance.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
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
export type VendorPerformanceResponse = typeof GET.types.ResponseOutput;

export default { GET };
