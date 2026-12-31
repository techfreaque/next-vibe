/**
 * Storage use and cost for one company: files kept by store (accounting
 * originals, record attachments, removed attachments kept for the audit
 * trail), monthly growth, duplicates, largest files, cost at a price per
 * GB-month and an optional quota.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingAllowedRoles } from "@/chart-of-accounts/shared/allowed-roles";

import {
  EXAMPLE_COMPANY_ID,
  storageUsageErrorTypes,
} from "./definition-shared";
import { QuotaStatusDB, QuotaStatusOptions, StorageStoreDB } from "./enum";
import { scopedTranslation } from "./i18n";
import { STORAGE_USAGE_ALIAS } from "./layout";

const StorageUsageWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.StorageUsageWidget })),
);
const dashboard = dashboardFields(scopedTranslation, {
  period: "fields.month",
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["finance", "storage-usage"],
  aliases: [STORAGE_USAGE_ALIAS, "storage-cost"],
  allowedRoles: accountingAllowedRoles,
  title: "title" as const,
  titleShort: "titleShort" as const,
  description: "description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "server" as const,
  tags: ["tags.storage" as const, "tags.costs" as const],
  ui: { kind: "report", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: StorageUsageWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...dashboard,
      view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
      ...senseSourceRequestFields(scopedTranslation, {
        range: "fields.month",
        figures: "title",
      }),
      storageSnapshot: senseFigureField(scopedTranslation, "records", {
        label: "fields.stores",
      }),
      storageDuplicates: senseFigureField(scopedTranslation, "status", {
        label: "fields.duplicateFiles",
      }),
      storageQuota: senseFigureField(scopedTranslation, "status", {
        label: "figureNames.storageQuota",
      }),
      storageCostNow: senseFigureField(scopedTranslation, "scalar", {
        label: "figureNames.storageCostNow",
      }),
      storageGrowthAverage: senseFigureField(scopedTranslation, "scalar", {
        label: "fields.averageMonthlyGrowthBytes",
      }),
      storageProjectedBytes: senseFigureField(scopedTranslation, "scalar", {
        label: "figureNames.storageProjectedBytes",
      }),
      storageProjectedCost: senseFigureField(scopedTranslation, "scalar", {
        label: "figureNames.storageProjectedCost",
      }),
      storageGrowth: senseFigureField(scopedTranslation, "records", {
        label: "fields.growth",
      }),
      storageLargestFiles: senseFigureField(scopedTranslation, "records", {
        label: "fields.largestFiles",
      }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      pricePerGbMonth: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.pricePerGbMonth" as const,
        description: "fields.pricePerGbMonthHelp" as const,
        schema: z.coerce.number().min(0).max(10_000).optional(),
      }),
      priceCurrency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.priceCurrency" as const,
        placeholder: "fields.currencyPlaceholder" as const,
        description: "fields.priceCurrencyHelp" as const,
        schema: z
          .string()
          .trim()
          .toUpperCase()
          .regex(/^(?:[A-Z]{3})?$/)
          .optional(),
      }),
      quotaMb: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.quotaMb" as const,
        description: "fields.quotaMbHelp" as const,
        schema: z.coerce.number().int().positive().max(100_000_000).optional(),
      }),

      reportCompanyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.reportCompanyName" as const,
        schema: z.string(),
      }),
      snapshotAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.snapshotAt" as const,
        schema: z.iso.datetime().optional(),
      }),
      priceCurrencyResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.priceCurrency" as const,
        schema: z.string(),
      }),
      totalBytes: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalBytes" as const,
        schema: z.number().int(),
      }),
      totalFiles: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalFiles" as const,
        schema: z.number().int(),
      }),
      stores: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.stores" as const,
        schema: z.array(
          z.object({
            store: z.enum(StorageStoreDB),
            files: z.number().int(),
            bytes: z.number().int(),
          }),
        ),
      }),
      duplicateBytes: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.duplicateBytes" as const,
        schema: z.number().int(),
      }),
      duplicateFiles: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.duplicateFiles" as const,
        schema: z.number().int(),
      }),
      growth: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.growth" as const,
        schema: z.array(
          z.object({
            month: z.string(),
            addedBytes: z.number().int(),
            addedFiles: z.number().int(),
            cumulativeBytes: z.number().int(),
          }),
        ),
      }),
      averageMonthlyGrowthBytes: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.averageMonthlyGrowthBytes" as const,
        schema: z.number().int(),
      }),
      projectedBytes12Months: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.projectedBytes12Months" as const,
        schema: z.number().int(),
      }),
      monthlyCost: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.monthlyCost" as const,
        schema: z.number().nullable(),
      }),
      projectedMonthlyCost12Months: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.projectedMonthlyCost12Months" as const,
        schema: z.number().nullable(),
      }),
      quotaBytes: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.quotaMb" as const,
        schema: z.number().int().nullable(),
      }),
      usedPercent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.usedPercent" as const,
        schema: z.number().nullable(),
      }),
      quotaStatus: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.quotaStatus" as const,
        options: QuotaStatusOptions,
        schema: z.enum(QuotaStatusDB),
      }),
      monthsUntilFull: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.monthsUntilFull" as const,
        schema: z.number().int().nullable(),
      }),
      largestFiles: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.largestFiles" as const,
        schema: z.array(
          z.object({
            id: z.uuid(),
            store: z.enum(StorageStoreDB),
            filename: z.string(),
            bytes: z.number().int(),
            storedAt: z.string(),
          }),
        ),
      }),
    },
  }),
  errorTypes: storageUsageErrorTypes,
  successTypes: {
    title: "success" as const,
    description: "description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        pricePerGbMonth: 0.25,
        quotaMb: 5120,
      },
    },
    responses: {
      default: {
        reportCompanyName: "Example s.r.o.",
        snapshotAt: "2026-11-30T12:00:00.000Z",
        priceCurrencyResponse: "EUR",
        totalBytes: 1_610_612_736,
        totalFiles: 4200,
        stores: [
          {
            store: "enums.store.originals",
            files: 3100,
            bytes: 1_073_741_824,
          },
          {
            store: "enums.store.attachments",
            files: 1100,
            bytes: 536_870_912,
          },
          {
            store: "enums.store.deletedAttachments",
            files: 0,
            bytes: 0,
          },
        ],
        duplicateBytes: 10_485_760,
        duplicateFiles: 12,
        growth: [
          {
            month: "2026-11",
            addedBytes: 104_857_600,
            addedFiles: 260,
            cumulativeBytes: 1_610_612_736,
          },
        ],
        averageMonthlyGrowthBytes: 94_371_840,
        projectedBytes12Months: 2_743_074_816,
        monthlyCost: 0.38,
        projectedMonthlyCost12Months: 0.64,
        quotaBytes: 5_368_709_120,
        usedPercent: 30,
        quotaStatus: "enums.quota.ok",
        monthsUntilFull: 39,
        largestFiles: [
          {
            id: "00000000-0000-4000-8000-000000000009",
            store: "enums.store.originals",
            filename: "supplier-invoice-2026-11.pdf",
            bytes: 9_437_184,
            storedAt: "2026-11-03",
          },
        ],
      },
    },
  },
});

export type StorageUsageRequest = typeof POST.types.RequestOutput;
export type StorageUsageResponse = typeof POST.types.ResponseOutput;

export default { POST };
