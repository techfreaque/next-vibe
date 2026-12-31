import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  EndpointErrorTypes,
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

import {
  assetRoles,
  exampleAssetId,
  exampleCompanyId,
} from "../../endpoint-fields";
import {
  TAX_ADJUSTMENT_TYPES,
  TAX_BOOK_SOURCES,
  TAX_COUNTRY_PROFILES,
  TAX_DEPRECIATION_DISCLAIMER,
  TAX_DEPRECIATION_GROUPS,
  TAX_DEPRECIATION_METHODS,
  TAX_PLAN_VERIFICATION_STATUSES,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { ASSET_TAX_PLAN_ALIAS } from "./layout";

const AssetTaxPlanListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetTaxPlanListWidget })),
);

const errorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title" as const,
    description: "errors.validation.description" as const,
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title" as const,
    description: "errors.network.description" as const,
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title" as const,
    description: "errors.unauthorized.description" as const,
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title" as const,
    description: "errors.forbidden.description" as const,
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title" as const,
    description: "errors.notFound.description" as const,
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title" as const,
    description: "errors.server.description" as const,
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title" as const,
    description: "errors.unknown.description" as const,
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title" as const,
    description: "errors.unsavedChanges.description" as const,
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title" as const,
    description: "errors.conflict.description" as const,
  },
} as const;

export const taxScheduleRowSchema = z.object({
  calendarYear: z.number().int(),
  activeYearNumber: z.number().int().nullable(),
  openingTaxValueCents: z.number().int().nonnegative(),
  improvementCents: z.number().int().nonnegative(),
  taxChargeCents: z.number().int().nonnegative(),
  accumulatedTaxDepreciationCents: z.number().int().nonnegative(),
  closingTaxValueCents: z.number().int().nonnegative(),
  isInterrupted: z.boolean(),
});

export const taxProfileSummarySchema = z.object({
  id: z.uuid(),
  countryProfile: z.enum(TAX_COUNTRY_PROFILES),
  taxGroup: z.enum(TAX_DEPRECIATION_GROUPS),
  usefulLifeYears: z.number().int().positive(),
  taxMethod: z.enum(TAX_DEPRECIATION_METHODS),
  taxCostBasisCents: z.number().int().positive(),
  taxStartYear: z.number().int(),
  taxStartMonth: z.number().int().min(1).max(12),
  interruptedYears: z.array(z.number().int()),
  notes: z.string().nullable(),
  updatedAt: z.string(),
});

export const assetReconciliationSchema = z.object({
  fiscalYear: z.number().int(),
  bookSource: z.enum(TAX_BOOK_SOURCES),
  annualBookDepreciationCents: z.number().int().nonnegative(),
  postedBookDepreciationCents: z.number().int().nonnegative(),
  plannedBookDepreciationCents: z.number().int().nonnegative(),
  annualTaxDepreciationCents: z.number().int().nonnegative(),
  bookMinusTaxDeltaCents: z.number().int(),
  adjustmentType: z.enum(TAX_ADJUSTMENT_TYPES),
});

export const taxPlanAssetItemSchema = z.object({
  assetId: z.uuid(),
  inventoryNumber: z.string(),
  assetName: z.string(),
  currency: z.string(),
  acquiredOn: z.string(),
  acquisitionCostCents: z.number().int().positive(),
  assetStatus: z.string(),
  profile: taxProfileSummarySchema.nullable(),
  improvementsTotalCents: z.number().int().nonnegative(),
  totalDepreciableBasisCents: z.number().int().nonnegative(),
  totalTaxDepreciationCents: z.number().int().nonnegative(),
  schedule: z.array(taxScheduleRowSchema),
  reconciliation: assetReconciliationSchema,
});

export const reconciliationSummarySchema = z.object({
  fiscalYear: z.number().int(),
  totalAssets: z.number().int().nonnegative(),
  configuredAssets: z.number().int().nonnegative(),
  byCurrency: z.array(
    z.object({
      currency: z.string(),
      bookDepreciationCents: z.number().int().nonnegative(),
      taxDepreciationCents: z.number().int().nonnegative(),
      bookMinusTaxDeltaCents: z.number().int(),
      addBackCents: z.number().int().nonnegative(),
      deductionCents: z.number().int().nonnegative(),
    }),
  ),
});

const EXAMPLE_PROFILE_ID = "00000000-0000-4000-8000-000000000080";

const dashboard = dashboardFields(scopedTranslation, {
  period: "fields.fiscalYear",
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["assets", "tax-plan", "list"],
  aliases: [ASSET_TAX_PLAN_ALIAS],
  allowedRoles: assetRoles,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "assets",
  icon: "scale" as const,
  tags: ["tags.assets" as const, "tags.taxPlan" as const],
  ui: { kind: "report", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: AssetTaxPlanListWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...dashboard,
      view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
      ...senseSourceRequestFields(scopedTranslation, {
        range: "fields.fiscalYear",
        figures: "fields.reconciliationSummary",
      }),
      taxPlanBook: senseFigureField(scopedTranslation, "scalar", {
        label: "list.metrics.totalBook",
      }),
      taxPlanTax: senseFigureField(scopedTranslation, "scalar", {
        label: "list.metrics.totalTax",
      }),
      taxPlanDifference: senseFigureField(scopedTranslation, "scalar", {
        label: "list.metrics.netDelta",
      }),
      taxPlanConfigured: senseFigureField(scopedTranslation, "scalar", {
        label: "list.metrics.configured",
      }),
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
      fiscalYear: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.fiscalYear" as const,
        includeInCacheKey: true,
        schema: z.coerce.number().int().min(1900).max(2999).optional(),
      }),
      assetId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.assetId" as const,
        includeInCacheKey: true,
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "name",
      }),
      scopeCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      companyCountryProfile: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.countryProfile" as const,
        schema: z.enum(TAX_COUNTRY_PROFILES),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.string(),
      }),
      resolvedFiscalYear: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.fiscalYear" as const,
        schema: z.number().int(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      verificationStatus: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.verificationStatus" as const,
        schema: z.enum(TAX_PLAN_VERIFICATION_STATUSES),
      }),
      disclaimer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.disclaimer" as const,
        schema: z.string(),
      }),
      reconciliationSummary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.reconciliationSummary" as const,
        schema: reconciliationSummarySchema,
      }),
      assets: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.assets" as const,
        schema: z.array(taxPlanAssetItemSchema),
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "list.success" as const,
    description: "list.description" as const,
  },
  examples: {
    requests: {
      default: { companyId: exampleCompanyId, fiscalYear: 2026 },
    },
    responses: {
      default: {
        scopeCompanyId: exampleCompanyId,
        companyCountryProfile: "SK",
        currency: "EUR",
        resolvedFiscalYear: 2026,
        canWrite: true,
        verificationStatus: "DRAFT_NEEDS_ACCOUNTANT_REVIEW",
        disclaimer: TAX_DEPRECIATION_DISCLAIMER,
        reconciliationSummary: {
          fiscalYear: 2026,
          totalAssets: 1,
          configuredAssets: 1,
          byCurrency: [
            {
              currency: "EUR",
              bookDepreciationCents: 240_000,
              taxDepreciationCents: 200_000,
              bookMinusTaxDeltaCents: 40_000,
              addBackCents: 40_000,
              deductionCents: 0,
            },
          ],
        },
        assets: [
          {
            assetId: exampleAssetId,
            inventoryNumber: "FA-001",
            assetName: "CNC Milling Machine",
            currency: "EUR",
            acquiredOn: "2026-01-05",
            acquisitionCostCents: 1_200_000,
            assetStatus: "status.commissioned",
            profile: {
              id: EXAMPLE_PROFILE_ID,
              countryProfile: "SK",
              taxGroup: "GROUP_2",
              usefulLifeYears: 6,
              taxMethod: "STRAIGHT_LINE",
              taxCostBasisCents: 1_200_000,
              taxStartYear: 2026,
              taxStartMonth: 1,
              interruptedYears: [],
              notes: "Annex 1 Group 2 machinery",
              updatedAt: "2026-01-10T10:00:00.000Z",
            },
            improvementsTotalCents: 0,
            totalDepreciableBasisCents: 1_200_000,
            totalTaxDepreciationCents: 1_200_000,
            schedule: [
              {
                calendarYear: 2026,
                activeYearNumber: 1,
                openingTaxValueCents: 1_200_000,
                improvementCents: 0,
                taxChargeCents: 200_000,
                accumulatedTaxDepreciationCents: 200_000,
                closingTaxValueCents: 1_000_000,
                isInterrupted: false,
              },
            ],
            reconciliation: {
              fiscalYear: 2026,
              bookSource: "BOOK_PLAN",
              annualBookDepreciationCents: 240_000,
              postedBookDepreciationCents: 0,
              plannedBookDepreciationCents: 240_000,
              annualTaxDepreciationCents: 200_000,
              bookMinusTaxDeltaCents: 40_000,
              adjustmentType: "ADD_BACK",
            },
          },
        ],
      },
    },
  },
});

export type AssetTaxPlanListRequest = typeof GET.types.RequestOutput;
export type AssetTaxPlanListResponse = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
