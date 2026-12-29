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

import { taxAllowedRoles } from "../../allowed-roles";
import { advancedTaxEndpointErrors } from "../endpoint-errors";
import { scopedTranslation } from "../i18n";

const VatCoefficientWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VatCoefficientWidget })),
);

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["tax", "advanced", "vat-coefficient"],
  aliases: ["tax-vat-coefficient"],
  allowedRoles: taxAllowedRoles,
  title: "coefficient.title" as const,
  titleShort: "coefficient.titleShort" as const,
  description: "coefficient.description" as const,
  category: "tax",
  subCategory: "Tax Reports" as const,
  icon: "scale" as const,
  tags: ["tags.tax" as const, "tags.vat" as const],
  ui: { kind: "report", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: VatCoefficientWidgetLazy,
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
      taxYear: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.taxYear" as const,
        schema: z.coerce.number().int().min(1990).max(2100),
      }),
      taxableSupplies: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.taxableSupplies" as const,
        schema: z.coerce.number().min(0).max(1_000_000_000_000),
      }),
      exemptSupplies: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.exemptSupplies" as const,
        schema: z.coerce.number().min(0).max(1_000_000_000_000),
      }),
      provisionalPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "fields.provisionalPercent" as const,
        description: "fields.provisionalPercentHelp" as const,
        schema: z.coerce.number().min(0).max(100),
      }),
      mixedInputVat: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.mixedInputVat" as const,
        schema: z.coerce.number().min(0).max(1_000_000_000_000),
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
      rawPercent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.rawPercent" as const,
        schema: z.number(),
      }),
      finalPercent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.finalPercent" as const,
        schema: z.number(),
      }),
      provisionalDeduction: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.provisionalDeduction" as const,
        schema: z.number(),
      }),
      finalDeduction: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.finalDeduction" as const,
        schema: z.number(),
      }),
      adjustment: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.adjustment" as const,
        schema: z.number(),
      }),
    },
  }),
  errorTypes: advancedTaxEndpointErrors,
  successTypes: {
    title: "coefficient.success" as const,
    description: "coefficient.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        taxYear: 2026,
        taxableSupplies: 800000,
        exemptSupplies: 200000,
        provisionalPercent: 75,
        mixedInputVat: 10000,
      },
    },
    responses: {
      default: {
        profileId: "SK_ADVANCED_TAX_DRAFT_2026",
        legalBasis: "Zákon 222/2004 § 50",
        currency: "EUR",
        rawPercent: 80,
        finalPercent: 80,
        provisionalDeduction: 7500,
        finalDeduction: 8000,
        adjustment: 500,
      },
    },
  },
});

export type VatCoefficientRequest = typeof POST.types.RequestOutput;
export type VatCoefficientResponse = typeof POST.types.ResponseOutput;

export default { POST };
