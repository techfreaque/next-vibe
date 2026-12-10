import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  EndpointErrorTypes,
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
  assetRoles,
  exampleAssetId,
  exampleCompanyId,
} from "../../endpoint-fields";
import {
  TAX_COUNTRY_PROFILES,
  TAX_DEPRECIATION_DISCLAIMER,
  TAX_DEPRECIATION_GROUPS,
  TAX_DEPRECIATION_METHODS,
  TAX_PLAN_VERIFICATION_STATUSES,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { taxScheduleRowSchema } from "../list/definition";

const AssetTaxPlanConfigureWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetTaxPlanConfigureWidget })),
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

const countryProfileOptions = [
  { value: "SK", label: "country.SK" as const },
  { value: "DE", label: "country.DE" as const },
  { value: "AT", label: "country.AT" as const },
  { value: "XX", label: "country.XX" as const },
] as const;

const taxGroupOptions = [
  { value: "GROUP_0", label: "group.GROUP_0" as const },
  { value: "GROUP_1", label: "group.GROUP_1" as const },
  { value: "GROUP_2", label: "group.GROUP_2" as const },
  { value: "GROUP_3", label: "group.GROUP_3" as const },
  { value: "GROUP_4", label: "group.GROUP_4" as const },
  { value: "GROUP_5", label: "group.GROUP_5" as const },
  { value: "GROUP_6", label: "group.GROUP_6" as const },
  { value: "CUSTOM", label: "group.CUSTOM" as const },
] as const;

const taxMethodOptions = [
  { value: "STRAIGHT_LINE", label: "method.STRAIGHT_LINE" as const },
  { value: "ACCELERATED", label: "method.ACCELERATED" as const },
] as const;

const EXAMPLE_PROFILE_ID = "00000000-0000-4000-8000-000000000080";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["assets", "tax-plan", "configure"],
  aliases: ["assets-tax-plan-configure"],
  allowedRoles: assetRoles,
  title: "configure.title" as const,
  titleShort: "configure.titleShort" as const,
  description: "configure.description" as const,
  category: "assets",
  icon: "settings" as const,
  tags: ["tags.assets" as const, "tags.taxPlan" as const],
  ui: { kind: "action", recordOf: "fixed-asset-tax-profile", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
        ]);
        await apiClient.refetchEndpointVariants(listDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: AssetTaxPlanConfigureWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      assetId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.assetId" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "name",
      }),
      countryProfile: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.countryProfile" as const,
        options: [...countryProfileOptions],
        schema: z.enum(TAX_COUNTRY_PROFILES).optional(),
      }),
      taxGroup: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.taxGroup" as const,
        options: [...taxGroupOptions],
        schema: z.enum(TAX_DEPRECIATION_GROUPS).default("GROUP_1"),
      }),
      usefulLifeYears: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.usefulLifeYears" as const,
        schema: z.coerce.number().int().min(1).max(100).optional(),
      }),
      taxMethod: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.taxMethod" as const,
        options: [...taxMethodOptions],
        schema: z.enum(TAX_DEPRECIATION_METHODS).default("STRAIGHT_LINE"),
      }),
      taxCostBasisCents: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.taxCostBasisCents" as const,
        schema: z.coerce.number().int().positive(),
      }),
      taxStartYear: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.taxStartYear" as const,
        schema: z.coerce.number().int().min(1900).max(2999),
      }),
      taxStartMonth: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.taxStartMonth" as const,
        schema: z.coerce.number().int().min(1).max(12),
      }),
      interruptedYears: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TAGS,
        label: "fields.interruptedYears" as const,
        schema: z
          .array(z.coerce.number().int().min(1900).max(2999))
          .default([]),
      }),
      notes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.notes" as const,
        placeholder: "placeholders.notes" as const,
        schema: z.string().trim().max(500).optional(),
      }),
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      companyIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      assetIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      inventoryNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.assetId" as const,
        schema: z.string(),
      }),
      assetName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.assetId" as const,
        schema: z.string(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.string(),
      }),
      countryProfileOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.countryProfile" as const,
        schema: z.enum(TAX_COUNTRY_PROFILES),
      }),
      taxGroupOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.taxGroup" as const,
        schema: z.enum(TAX_DEPRECIATION_GROUPS),
      }),
      usefulLifeYearsOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.usefulLifeYears" as const,
        schema: z.number().int().positive(),
      }),
      taxMethodOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.taxMethod" as const,
        schema: z.enum(TAX_DEPRECIATION_METHODS),
      }),
      taxCostBasisCentsOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.taxCostBasisCents" as const,
        schema: z.number().int().positive(),
      }),
      taxStartYearOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.taxStartYear" as const,
        schema: z.number().int(),
      }),
      taxStartMonthOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.taxStartMonth" as const,
        schema: z.number().int().min(1).max(12),
      }),
      interruptedYearsOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.interruptedYears" as const,
        schema: z.array(z.number().int()),
      }),
      notesOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.notes" as const,
        schema: z.string().nullable(),
      }),
      improvementsTotalCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.number().int().nonnegative(),
      }),
      totalDepreciableBasisCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.number().int().positive(),
      }),
      totalTaxDepreciationCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.number().int().positive(),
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
      schedule: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.schedule" as const,
        schema: z.array(taxScheduleRowSchema),
      }),
      updatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.string(),
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "configure.success" as const,
    description: "configure.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: exampleCompanyId,
        assetId: exampleAssetId,
        countryProfile: "SK",
        taxGroup: "GROUP_2",
        usefulLifeYears: 6,
        taxMethod: "ACCELERATED",
        taxCostBasisCents: 1_200_000,
        taxStartYear: 2026,
        taxStartMonth: 1,
        interruptedYears: [],
        notes: "Machinery assigned to SK Group 2",
      },
    },
    responses: {
      default: {
        id: EXAMPLE_PROFILE_ID,
        companyIdOut: exampleCompanyId,
        assetIdOut: exampleAssetId,
        inventoryNumber: "FA-001",
        assetName: "CNC Milling Machine",
        currency: "EUR",
        countryProfileOut: "SK",
        taxGroupOut: "GROUP_2",
        usefulLifeYearsOut: 6,
        taxMethodOut: "ACCELERATED",
        taxCostBasisCentsOut: 1_200_000,
        taxStartYearOut: 2026,
        taxStartMonthOut: 1,
        interruptedYearsOut: [],
        notesOut: "Machinery assigned to SK Group 2",
        improvementsTotalCents: 0,
        totalDepreciableBasisCents: 1_200_000,
        totalTaxDepreciationCents: 1_200_000,
        verificationStatus: "DRAFT_NEEDS_ACCOUNTANT_REVIEW",
        disclaimer: TAX_DEPRECIATION_DISCLAIMER,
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
        updatedAt: "2026-01-10T10:00:00.000Z",
      },
    },
  },
});

export type AssetTaxPlanConfigureRequest = typeof POST.types.RequestOutput;
export type AssetTaxPlanConfigureResponse = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
