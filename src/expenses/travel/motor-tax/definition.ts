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

import { scopedTranslation } from "../i18n";
import {
  EXAMPLE_COMPANY_ID,
  EXAMPLE_VEHICLE_ID,
  travelAllowedRoles,
  travelErrorTypes,
} from "../shared/endpoint-basics";

const MotorTaxWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MotorTaxWidget })),
);

export const MOTOR_TAX_FREQUENCIES = ["NONE", "QUARTERLY", "MONTHLY"] as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["expenses", "travel", "motor-tax"],
  aliases: ["motor-vehicle-tax"],
  allowedRoles: travelAllowedRoles,
  title: "motorTax.title" as const,
  titleShort: "motorTax.titleShort" as const,
  description: "motorTax.description" as const,
  category: "tax",
  subCategory: "Tax Reports" as const,
  icon: "receipt" as const,
  tags: ["tags.tax" as const, "tags.fleet" as const],
  ui: { kind: "report", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: MotorTaxWidgetLazy,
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
        presentation: "year",
        label: "fields.taxYear" as const,
        schema: z.coerce.number().int().min(2000).max(2100),
      }),
      advancesPaid: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.advancesPaid" as const,
        schema: z.coerce.number().min(0).max(100_000_000).default(0),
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
      rows: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vehicleName" as const,
        schema: z.array(
          z.object({
            id: z.uuid(),
            name: z.string(),
            plate: z.string(),
            months: z.number().int(),
            ageMonths: z.number().int(),
            agePercent: z.number(),
            fuelPercent: z.number(),
            exempt: z.boolean(),
            missingBase: z.boolean(),
            annualTaxBaseCents: z.number().int(),
            taxCents: z.number().int(),
          }),
        ),
      }),
      /** Cars without the facts the tax needs: named, not counted. */
      incomplete: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vehicleName" as const,
        schema: z.array(z.string()),
      }),
      totalCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalTax" as const,
        schema: z.number().int(),
      }),
      advancesPaidCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.advancesPaid" as const,
        schema: z.number().int(),
      }),
      balanceCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.balance" as const,
        schema: z.number().int(),
      }),
      dueDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.dueDate" as const,
        schema: z.string(),
      }),
      nextYearFrequency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.frequency" as const,
        schema: z.enum(MOTOR_TAX_FREQUENCIES),
      }),
      nextYearInstalments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.instalments" as const,
        schema: z.array(
          z.object({
            number: z.number().int(),
            dueDate: z.string(),
            amountCents: z.number().int(),
          }),
        ),
      }),
    },
  }),
  errorTypes: travelErrorTypes,
  successTypes: {
    title: "motorTax.success" as const,
    description: "motorTax.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        taxYear: 2026,
        advancesPaid: 0,
      },
    },
    responses: {
      default: {
        profileId: "SK_TRAVEL_DRAFT_2026",
        legalBasis: "Zákon 361/2014 Z. z. § 4, § 8, § 10, § 11",
        currency: "EUR",
        rows: [
          {
            id: EXAMPLE_VEHICLE_ID,
            name: "Škoda Octavia",
            plate: "BA-123AB",
            months: 12,
            ageMonths: 45,
            agePercent: -20,
            fuelPercent: 0,
            exempt: false,
            missingBase: false,
            annualTaxBaseCents: 21800,
            taxCents: 17440,
          },
        ],
        incomplete: [],
        totalCents: 17440,
        advancesPaidCents: 0,
        balanceCents: 17440,
        dueDate: "2027-01-31",
        nextYearFrequency: "NONE",
        nextYearInstalments: [],
      },
    },
  },
});

export type MotorTaxRequest = typeof POST.types.RequestOutput;
export type MotorTaxResponse = typeof POST.types.ResponseOutput;

export default { POST };
