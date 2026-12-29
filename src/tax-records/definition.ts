import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import type { EndpointLogger } from "next-vibe/logger/types";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  objectOptionalField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import {
  RecordClass,
  RecordClassDB,
  RecordClassOptions,
  RecordMethod,
  RecordMethodDB,
  RecordMethodOptions,
} from "./enum";
import { scopedTranslation, type TaxRecordsTranslationKey } from "./i18n";
import {
  companyField,
  exampleCompany,
  referenceSchema,
  taxRecordErrors,
  taxRecordRoles,
  yearField,
} from "./shared/fields";
import { recordAmountSchema, recordCurrencySchema } from "./shared/period";

const Collection = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TaxRecordsWidget })),
);
const RecordForm = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TaxRecordForm })),
);

function responseText<
  TKey extends TaxRecordsTranslationKey,
  TSchema extends z.ZodType,
>(
  label: TKey,
  schema: TSchema,
): {
  type: WidgetType.TEXT;
  label: TKey;
  schema: TSchema;
  schemaType: "primitive";
  usage: { response: true };
} {
  return responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label,
    schema,
  });
}

const decimal = z.string().regex(/^\d+\.\d{4}$/u);

const recordFields = {
  id: responseText("fields.id", z.uuid()),
  cashDate: responseText("fields.cashDate", z.iso.date()),
  classification: responseField(scopedTranslation, {
    type: WidgetType.BADGE,
    label: "fields.classification",
    schema: z.enum(RecordClassDB),
    enumOptions: RecordClassOptions,
  }),
  amount: responseText("fields.amount", decimal),
  currency: responseText("fields.currency", recordCurrencySchema),
  reference: responseText("fields.reference", referenceSchema),
};

const exampleRecord = {
  id: "00000000-0000-4000-8000-000000000002",
  cashDate: "2026-03-04",
  classification: RecordClass.TAXABLE_INCOME,
  amount: "91.2500",
  currency: "EUR",
  reference: "PAY-042",
};

const { GET } = createEndpoint({
  scopedTranslation,
  path: ["tax-records"],
  aliases: ["tax-records"],
  method: Methods.GET,
  category: "tax",
  icon: "receipt",
  title: "list.title",
  titleShort: "list.title",
  description: "list.description",
  tags: ["list.title"],
  allowedRoles: taxRecordRoles,
  admin: { role: "destination" },
  ui: { kind: "collection", recordOf: "tax-record", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false, debounceMs: 300 },
  },
  fields: customWidgetObject({
    render: Collection,
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      year: yearField,
      month: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.month",
        description: "fields.monthHelp",
        schema: z.coerce
          .number<number | string>()
          .int()
          .min(1)
          .max(12)
          .optional(),
        includeInCacheKey: true,
      }),
      page: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.page",
        schema: z.coerce
          .number<number | string>()
          .int()
          .min(1)
          .max(100_000)
          .default(1),
        includeInCacheKey: true,
      }),
      company: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: {
          id: responseText("fields.id", z.uuid()),
          name: responseText("fields.company", z.string()),
        },
      }),
      period: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: {
          year: responseText("fields.year", z.number().int()),
          month: responseText(
            "fields.month",
            z.number().int().min(1).max(12).nullable(),
          ),
          from: responseText("fields.from", z.iso.date()),
          until: responseText("fields.until", z.iso.date()),
        },
      }),
      pageApplied: responseText("fields.page", z.number().int().positive()),
      pageSize: responseText("fields.page", z.number().int().positive()),
      total: responseText("list.total", z.number().int().nonnegative()),
      workspaceMethod: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        label: "fields.method",
        schema: z.enum(RecordMethodDB).nullable(),
        enumOptions: RecordMethodOptions,
      }),
      canChooseMethod: responseText("method.title", z.boolean()),
      canAddRecord: responseText("entry.title", z.boolean()),
      ledgerIntegration: responseText("list.ledger", z.literal(false)),
      flatRateSources: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "list.legalSources",
        child: responseText("list.legalSources", z.url()),
      }),
      estimate: objectOptionalField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        title: "list.estimate",
        children: {
          currency: responseText("fields.currency", recordCurrencySchema),
          taxableIncome: responseText("list.taxableIncome", decimal),
          allowance: responseText("list.allowance", decimal),
          contributions: responseText("classes.paidContribution", decimal),
          deduction: responseText("list.deduction", decimal),
        },
      }),
      estimateBlocked: responseText("list.estimateBlocked", z.boolean()),
      entries: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true },
          children: recordFields,
        }),
      }),
      totals: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "list.summary",
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true },
          children: {
            currency: responseText("fields.currency", recordCurrencySchema),
            income: responseText("list.income", decimal),
            taxableIncome: responseText("list.taxableIncome", decimal),
            deductible: responseText("classes.deductible", decimal),
            nonDeductible: responseText("classes.nonDeductible", decimal),
            contributions: responseText("classes.paidContribution", decimal),
          },
        }),
      }),
    },
  }),
  errorTypes: taxRecordErrors,
  successTypes: { title: "list.title", description: "list.description" },
  examples: {
    requests: { default: { companyId: exampleCompany, year: 2026, month: 3 } },
    responses: {
      default: {
        company: { id: exampleCompany, name: "Example Studio" },
        period: {
          year: 2026,
          month: 3,
          from: "2026-03-01",
          until: "2026-04-01",
        },
        pageApplied: 1,
        pageSize: 25,
        total: 1,
        workspaceMethod: RecordMethod.ACTUAL,
        canChooseMethod: false,
        canAddRecord: true,
        ledgerIntegration: false,
        flatRateSources: [],
        estimateBlocked: false,
        entries: [exampleRecord],
        totals: [
          {
            currency: "EUR",
            income: "91.2500",
            taxableIncome: "91.2500",
            deductible: "0.0000",
            nonDeductible: "0.0000",
            contributions: "0.0000",
          },
        ],
      },
    },
  },
});

export async function invalidateTaxRecords(
  logger: EndpointLogger,
): Promise<void> {
  const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
  await apiClient.refetchEndpointVariants(GET, logger);
}

const { POST } = createEndpoint({
  scopedTranslation,
  path: ["tax-records"],
  aliases: ["tax-record-add"],
  method: Methods.POST,
  category: "tax",
  icon: "plus",
  title: "entry.title",
  titleShort: "entry.title",
  description: "entry.description",
  tags: ["list.title"],
  allowedRoles: taxRecordRoles,
  admin: { role: "create" },
  ui: { canvas: "workspace", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: ({ logger }) => invalidateTaxRecords(logger),
    },
  },
  fields: customWidgetObject({
    render: RecordForm,
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      cashDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.cashDate",
        schema: accountingDateSchema,
      }),
      classification: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.classification",
        options: RecordClassOptions,
        schema: z.enum(RecordClassDB),
      }),
      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.amount",
        description: "fields.amountHelp",
        schema: recordAmountSchema,
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency",
        schema: recordCurrencySchema,
      }),
      reference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.reference",
        description: "fields.referenceHelp",
        schema: referenceSchema,
      }),
      savedEntry: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "entry.saved",
        usage: { response: true },
        children: recordFields,
      }),
    },
  }),
  errorTypes: taxRecordErrors,
  successTypes: { title: "entry.saved", description: "entry.description" },
  examples: {
    requests: {
      default: {
        companyId: exampleCompany,
        cashDate: new Date("2026-03-04"),
        classification: RecordClass.TAXABLE_INCOME,
        amount: "91.25",
        currency: "EUR",
        reference: "PAY-042",
      },
    },
    responses: { default: { savedEntry: exampleRecord } },
  },
});

export type TaxRecordsRequest = typeof GET.types.RequestOutput;
export type TaxRecordsResponse = typeof GET.types.ResponseOutput;
export type TaxRecordRequest = typeof POST.types.RequestOutput;
export type TaxRecordResponse = typeof POST.types.ResponseOutput;

export default { GET, POST };
