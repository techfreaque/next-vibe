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

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import { taxAllowedRoles } from "../../../allowed-roles";
import {
  WithholdingDirectionDB,
  WithholdingDirectionOptions,
  WithholdingIncomeTypeDB,
  WithholdingIncomeTypeOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  EXAMPLE_COMPANY_ID,
  intlTaxErrorTypes,
} from "../../shared/endpoint-basics";
import {
  EXAMPLE_RECORD,
  withholdingRecordSchema,
} from "../shared/record-fields";

const WithholdingCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.WithholdingCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["tax", "international", "withholding", "create"],
  aliases: ["tax-withholding-create"],
  allowedRoles: taxAllowedRoles,
  title: "withholdingCreate.title" as const,
  titleShort: "withholdingCreate.titleShort" as const,
  description: "withholdingCreate.description" as const,
  dynamicTitle: ({ request }) =>
    request?.correctsRecordId
      ? { message: "withholdingCorrect.title" as const }
      : undefined,
  category: "tax",
  subCategory: "Tax Reports" as const,
  icon: "plus" as const,
  tags: ["tags.tax" as const, "tags.withholding" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshWithholding } = await import("../shared/refresh");
        await refreshWithholding(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: WithholdingCreateWidgetLazy,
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
      direction: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.direction" as const,
        options: WithholdingDirectionOptions,
        schema: z.enum(WithholdingDirectionDB),
      }),
      payeeName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.payeeName" as const,
        schema: z.string().trim().min(2).max(300),
      }),
      counterpartyCountry: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.COUNTRY_SELECT,
        label: "fields.counterpartyCountry" as const,
        description: "fields.counterpartyCountryHelp" as const,
        schema: z
          .string()
          .trim()
          .regex(/^[A-Za-z]{2}$/)
          .transform((value) => value.toUpperCase()),
      }),
      incomeType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.incomeType" as const,
        options: WithholdingIncomeTypeOptions,
        schema: z.enum(WithholdingIncomeTypeDB),
      }),
      paymentDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.paymentDate" as const,
        schema: accountingDateSchema,
      }),
      gross: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.gross" as const,
        schema: z.coerce.number().positive().max(1_000_000_000),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency" as const,
        schema: z
          .string()
          .trim()
          .regex(/^[A-Za-z]{3}$/)
          .transform((value) => value.toUpperCase())
          .optional(),
      }),
      treatyRatePercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "fields.treatyRatePercent" as const,
        description: "fields.treatyRateHelp" as const,
        schema: z.coerce.number().min(0).max(100).optional(),
      }),
      manualRatePercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "fields.manualRatePercent" as const,
        description: "fields.manualRateHelp" as const,
        schema: z.coerce.number().min(0).max(100).optional(),
      }),
      exempt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.exempt" as const,
        schema: z.boolean().default(false),
      }),
      nonCooperative: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.nonCooperative" as const,
        schema: z.boolean().default(false),
      }),
      certificateRef: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.certificateRef" as const,
        schema: z.string().trim().max(200).optional(),
      }),
      sourceDocumentId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.sourceDocumentId" as const,
        schema: z.uuid().optional(),
      }),
      correctsRecordId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.correctsRecordId" as const,
        description: "fields.correctsRecordIdHelp" as const,
        schema: z.uuid().optional(),
      }),
      correctionReason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.correctionReason" as const,
        description: "fields.correctionReasonHelp" as const,
        schema: z.string().trim().min(3).max(500).optional(),
      }),

      record: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.records" as const,
        schema: withholdingRecordSchema,
      }),
      legalBasis: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.legalBasis" as const,
        schema: z.string().nullable(),
      }),
    },
  }),
  errorTypes: intlTaxErrorTypes,
  successTypes: {
    title: "withholdingCreate.success" as const,
    description: "withholdingCreate.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        direction: "enums.direction.withheld",
        payeeName: "Example Media LLC",
        counterpartyCountry: "US",
        incomeType: "enums.incomeType.royalties",
        paymentDate: new Date("2026-03-12"),
        gross: 1000,
        treatyRatePercent: 10,
        certificateRef: "IRS Form 6166 2026",
      },
    },
    responses: {
      default: {
        record: EXAMPLE_RECORD,
        legalBasis: "Zákon 595/2003 Z. z. § 43, § 44",
      },
    },
  },
});

export type WithholdingCreateRequest = typeof POST.types.RequestOutput;
export type WithholdingCreateResponse = typeof POST.types.ResponseOutput;

export default { POST };
