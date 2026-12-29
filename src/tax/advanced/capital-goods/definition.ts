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

import { assetDateSchema } from "@/assets/schema";

import { taxAllowedRoles } from "../../allowed-roles";
import { advancedTaxEndpointErrors } from "../endpoint-errors";
import { capitalGoodKindOptions, capitalGoodKinds } from "../enum";
import { scopedTranslation } from "../i18n";

const CapitalGoodsWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CapitalGoodsWidget })),
);

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_ASSET_ID = "00000000-0000-4000-8000-000000000014";
const firstUseYearSchema = z.coerce.number().int().min(1990).max(2100);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["tax", "advanced", "capital-goods"],
  aliases: ["tax-capital-goods-vat"],
  allowedRoles: taxAllowedRoles,
  title: "capitalGoods.title" as const,
  titleShort: "capitalGoods.titleShort" as const,
  description: "capitalGoods.description" as const,
  category: "tax",
  subCategory: "Tax Reports" as const,
  icon: "building" as const,
  tags: ["tags.tax" as const, "tags.vat" as const],
  ui: { kind: "report", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: CapitalGoodsWidgetLazy,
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
        label: "capitalGoods.asset",
        description: "capitalGoods.assetHelp",
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/assets/list/definition")).default.GET,
        labelField: "name",
      }),
      kind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.kind" as const,
        options: capitalGoodKindOptions,
        schema: z.enum(capitalGoodKinds),
      }),
      acquisitionYear: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.acquisitionYear" as const,
        schema: firstUseYearSchema.optional(),
      }),
      initialInputVat: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.initialInputVat" as const,
        schema: z.coerce.number().min(0).max(1_000_000_000_000),
      }),
      initialDeductionPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "fields.initialDeductionPercent" as const,
        schema: z.coerce.number().min(0).max(100),
      }),
      adjustmentYear: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.adjustmentYear" as const,
        schema: z.coerce.number().int().min(1990).max(2100),
      }),
      currentDeductionPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "fields.currentDeductionPercent" as const,
        schema: z.coerce.number().min(0).max(100),
      }),

      asset: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "capitalGoods.asset",
        schema: z
          .object({
            id: z.uuid(),
            companyId: z.uuid(),
            inventoryNumber: z.string(),
            name: z.string(),
            acquiredOn: assetDateSchema,
            commissionedOn: assetDateSchema,
          })
          .optional(),
      }),
      profileId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.profileId" as const,
        schema: z.string(),
      }),
      legalBasis: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.legalBasis" as const,
        schema: z.string(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      year: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.year" as const,
        schema: z.number().int(),
      }),
      periodYears: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.periodYears" as const,
        schema: z.number().int(),
      }),
      yearNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.yearNumber" as const,
        schema: z.number().int().nullable(),
      }),
      annualShare: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.annualShare" as const,
        schema: z.number(),
      }),
      changePoints: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.changePoints" as const,
        schema: z.number(),
      }),
      calculatedAdjustment: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.calculatedAdjustment" as const,
        schema: z.number(),
      }),
      adjustment: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.adjustment" as const,
        schema: z.number(),
      }),
      belowMateriality: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.belowMateriality" as const,
        schema: z.boolean(),
      }),
      remainingYears: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.remainingYears" as const,
        schema: z.array(
          z.object({ year: z.number().int(), yearNumber: z.number().int() }),
        ),
      }),
    },
  }),
  errorTypes: advancedTaxEndpointErrors,
  successTypes: {
    title: "capitalGoods.success" as const,
    description: "capitalGoods.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        kind: "kind.MOVABLE",
        acquisitionYear: 2024,
        initialInputVat: 23000,
        initialDeductionPercent: 100,
        adjustmentYear: 2026,
        currentDeductionPercent: 60,
      },
      fixedAsset: {
        companyId: EXAMPLE_COMPANY_ID,
        assetId: EXAMPLE_ASSET_ID,
        kind: "kind.MOVABLE",
        initialInputVat: 23000,
        initialDeductionPercent: 100,
        adjustmentYear: 2026,
        currentDeductionPercent: 60,
      },
    },
    responses: {
      default: {
        profileId: "SK_ADVANCED_TAX_DRAFT_2026",
        legalBasis: "Zákon 222/2004 § 54",
        currency: "EUR",
        year: 2026,
        periodYears: 5,
        yearNumber: 3,
        annualShare: 4600,
        changePoints: -40,
        calculatedAdjustment: -1840,
        adjustment: -1840,
        belowMateriality: false,
        remainingYears: [
          { year: 2027, yearNumber: 4 },
          { year: 2028, yearNumber: 5 },
        ],
      },
      fixedAsset: {
        asset: {
          id: EXAMPLE_ASSET_ID,
          companyId: EXAMPLE_COMPANY_ID,
          inventoryNumber: "FA-0014",
          name: "Packaging machine",
          acquiredOn: "2024-12-18",
          commissionedOn: "2025-01-15",
        },
        profileId: "SK_ADVANCED_TAX_DRAFT_2026",
        legalBasis: "Zákon 222/2004 § 54",
        currency: "EUR",
        year: 2026,
        periodYears: 5,
        yearNumber: 2,
        annualShare: 4600,
        changePoints: -40,
        calculatedAdjustment: -1840,
        adjustment: -1840,
        belowMateriality: false,
        remainingYears: [
          { year: 2027, yearNumber: 3 },
          { year: 2028, yearNumber: 4 },
          { year: 2029, yearNumber: 5 },
        ],
      },
    },
  },
});

export type CapitalGoodsRequest = typeof POST.types.RequestOutput;
export type CapitalGoodsResponse = typeof POST.types.ResponseOutput;

export default { POST };
