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
import { advanceFrequencies } from "../enum";
import { scopedTranslation } from "../i18n";

const TaxAdvancesWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TaxAdvancesWidget })),
);

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["tax", "advanced", "advances"],
  aliases: ["tax-advances"],
  allowedRoles: taxAllowedRoles,
  title: "advances.title" as const,
  titleShort: "advances.titleShort" as const,
  description: "advances.description" as const,
  category: "tax",
  subCategory: "Tax Reports" as const,
  icon: "calendar" as const,
  tags: ["tags.tax" as const, "tags.advances" as const],
  ui: { kind: "report", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: TaxAdvancesWidgetLazy,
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
        schema: z.coerce.number().int().min(2000).max(2100),
      }),
      baseYear: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.baseYear" as const,
        description: "fields.baseYearHelp" as const,
        schema: z.coerce.number().int().min(1990).max(2100).optional(),
      }),
      baseTax: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.baseTax" as const,
        description: "fields.baseTaxHelp" as const,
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
      frequency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.frequency" as const,
        schema: z.enum(advanceFrequencies),
      }),
      upliftPercent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.upliftPercent" as const,
        schema: z.number(),
      }),
      annualAdvance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.annualAdvance" as const,
        schema: z.number(),
      }),
      instalments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.instalments" as const,
        schema: z.array(
          z.object({
            number: z.number().int(),
            dueDate: z.string(),
            amount: z.number(),
          }),
        ),
      }),
    },
  }),
  errorTypes: advancedTaxEndpointErrors,
  successTypes: {
    title: "advances.success" as const,
    description: "advances.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        taxYear: 2027,
        baseTax: 8000,
      },
    },
    responses: {
      default: {
        profileId: "SK_ADVANCED_TAX_DRAFT_2026",
        legalBasis: "Zákon 595/2003 § 34, § 42",
        currency: "EUR",
        frequency: "frequency.QUARTERLY",
        upliftPercent: 0,
        annualAdvance: 8000,
        instalments: [
          { number: 1, dueDate: "2027-03-31", amount: 2000 },
          { number: 2, dueDate: "2027-06-30", amount: 2000 },
          { number: 3, dueDate: "2027-09-30", amount: 2000 },
          { number: 4, dueDate: "2027-12-31", amount: 2000 },
        ],
      },
    },
  },
});

export type TaxAdvancesRequest = typeof POST.types.RequestOutput;
export type TaxAdvancesResponse = typeof POST.types.ResponseOutput;

export default { POST };
