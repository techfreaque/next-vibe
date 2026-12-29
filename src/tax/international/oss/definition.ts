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
import {
  OssExclusionDB,
  OssScheme,
  OssSchemeDB,
  OssSchemeOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";
import {
  EXAMPLE_COMPANY_ID,
  intlTaxErrorTypes,
} from "../shared/endpoint-basics";

const OssReturnWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.OssReturnWidget })),
);

const ossRowSchema = z.object({
  currency: z.string(),
  country: z.string(),
  rateBps: z.number().int(),
  standardRateBps: z.number().int().nullable(),
  documentCount: z.number().int(),
  netCents: z.number().int(),
  vatCents: z.number().int(),
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["tax", "international", "oss"],
  aliases: ["tax-oss"],
  allowedRoles: taxAllowedRoles,
  title: "oss.title" as const,
  titleShort: "oss.titleShort" as const,
  description: "oss.description" as const,
  category: "tax",
  subCategory: "Tax Reports" as const,
  icon: "globe" as const,
  tags: ["tags.tax" as const, "tags.vat" as const, "tags.oss" as const],
  ui: { kind: "report", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: OssReturnWidgetLazy,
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
      scheme: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.scheme" as const,
        options: OssSchemeOptions,
        schema: z.enum(OssSchemeDB).default(OssScheme.UNION),
      }),
      period: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.period" as const,
        description: "fields.periodHelp" as const,
        schema: z.string().trim().max(10).optional(),
      }),

      companyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        schema: z.string(),
      }),
      reportPeriod: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.period" as const,
        schema: z.string(),
      }),
      from: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.period" as const,
        schema: z.string(),
      }),
      through: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.period" as const,
        schema: z.string(),
      }),
      filingCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      rows: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.rows" as const,
        schema: z.array(ossRowSchema),
      }),
      corrections: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.corrections" as const,
        schema: z.array(ossRowSchema.extend({ period: z.string() })),
      }),
      excluded: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.excluded" as const,
        schema: z.array(
          z.object({ reason: z.enum(OssExclusionDB), count: z.number().int() }),
        ),
      }),
      totalVatCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalVat" as const,
        schema: z.number().int(),
      }),
      thresholdExceededInPeriod: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.thresholdExceeded" as const,
        schema: z.boolean(),
      }),
      nonFilingCurrencies: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.array(z.string()),
      }),
      csv: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.csv" as const,
        schema: z.string(),
      }),
      legalBasis: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.legalBasis" as const,
        schema: z.string(),
      }),
    },
  }),
  errorTypes: intlTaxErrorTypes,
  successTypes: {
    title: "oss.success" as const,
    description: "oss.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        scheme: "enums.scheme.union",
        period: "2026-Q3",
      },
    },
    responses: {
      default: {
        companyName: "Example s.r.o.",
        reportPeriod: "2026-Q3",
        from: "2026-07-01",
        through: "2026-09-30",
        filingCurrency: "EUR",
        rows: [
          {
            currency: "EUR",
            country: "DE",
            rateBps: 1900,
            standardRateBps: 1900,
            documentCount: 12,
            netCents: 24000,
            vatCents: 4560,
          },
        ],
        corrections: [],
        excluded: [{ reason: "enums.exclusion.domestic", count: 40 }],
        totalVatCents: 4560,
        thresholdExceededInPeriod: false,
        nonFilingCurrencies: [],
        csv: "type,period_corrected,currency,member_state,vat_rate_percent,documents,taxable_amount,vat_amount\nSUPPLY,,EUR,DE,19.00,12,240.00,45.60",
        legalBasis:
          "Directive 2006/112/EC Art. 358-369zb; Reg. 282/2011 Art. 24b",
      },
    },
  },
});

export type OssReturnRequest = typeof POST.types.RequestOutput;
export type OssReturnResponse = typeof POST.types.ResponseOutput;

export default { POST };
