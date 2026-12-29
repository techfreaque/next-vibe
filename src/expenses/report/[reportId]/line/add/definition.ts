/**
 * Expense Line Add
 * POST: add one receipt to a draft or refused report. VAT is taken out of
 * the gross amount: gross × rate / (100 + rate).
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  ExpensePaidBy,
  ExpensePaidByDB,
  ExpensePaidByOptions,
} from "../../../../enum";
import { scopedTranslation } from "../../../../i18n";
import {
  expenseDateSchema,
  EXPENSES_EXAMPLE_IDS,
  expensesAllowedRoles,
  expensesErrorTypes,
} from "../../../../shared/endpoint-basics";
import {
  expenseReportSummaryExample,
  expenseReportSummaryResponse,
} from "../../../../shared/fields";

const WidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ExpenseLineAddWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["expenses", "report", "[reportId]", "line", "add"],
  aliases: ["expense-line-add"],
  title: "lineAdd.title" as const,
  titleShort: "lineAdd.titleShort" as const,
  description: "lineAdd.description" as const,
  category: "expenses",
  subCategory: "Expenses: Reports",
  icon: "plus" as const,
  tags: ["tags.expenses" as const],
  allowedRoles: expensesAllowedRoles,
  ui: { kind: "action", recordOf: "expense-report", scope: "company" },

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshExpenseReports } =
          await import("../../../../shared/refresh");
        await refreshExpenseReports(data.logger, data.responseData.report.id);
      },
    },
  },

  fields: customWidgetObject({
    render: WidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      reportId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.reportId.label" as const,
        description: "fields.reportId.description" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      expenseDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.expenseDate.label" as const,
        description: "fields.expenseDate.description" as const,
        columns: 4,
        schema: expenseDateSchema,
      }),
      description: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.description.label" as const,
        description: "fields.description.description" as const,
        placeholder: "fields.description.placeholder" as const,
        columns: 8,
        schema: z.string().trim().min(1).max(500),
      }),
      merchant: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.merchant.label" as const,
        description: "fields.merchant.description" as const,
        placeholder: "fields.merchant.placeholder" as const,
        columns: 6,
        schema: z.string().trim().max(200).optional(),
      }),
      accountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.accountId.label" as const,
        description: "fields.accountId.description" as const,
        placeholder: "fields.accountId.placeholder" as const,
        columns: 6,
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.amount.label" as const,
        description: "fields.amount.description" as const,
        columns: 4,
        // At least one cent: smaller amounts round to 0 and cannot post.
        schema: z.coerce.number().min(0.01).max(99_999_999),
      }),
      taxRate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "fields.taxRate.label" as const,
        description: "fields.taxRate.description" as const,
        columns: 4,
        schema: z.coerce.number().min(0).max(100).default(0),
      }),
      paidBy: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.paidBy.label" as const,
        description: "fields.paidBy.description" as const,
        columns: 4,
        options: ExpensePaidByOptions,
        schema: z.enum(ExpensePaidByDB).default(ExpensePaidBy.EMPLOYEE),
      }),
      dimensionId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.dimensionId.label" as const,
        description: "fields.dimensionId.description" as const,
        placeholder: "fields.dimensionId.placeholder" as const,
        columns: 6,
        schema: z.uuid().optional(),
      }),
      projectId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.projectId.label" as const,
        description: "fields.projectId.description" as const,
        columns: 6,
        hidden: true,
        schema: z.uuid().optional(),
      }),

      report: expenseReportSummaryResponse,
    },
  }),

  errorTypes: expensesErrorTypes,

  successTypes: {
    title: "lineAdd.success.title" as const,
    description: "lineAdd.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { reportId: EXPENSES_EXAMPLE_IDS.report } },
    requests: {
      default: {
        expenseDate: "2026-03-10",
        description: "Train ticket Berlin to Munich",
        merchant: "Deutsche Bahn",
        accountId: EXPENSES_EXAMPLE_IDS.account,
        amount: 119,
        taxRate: 19,
        paidBy: ExpensePaidBy.EMPLOYEE,
      },
    },
    responses: { default: { report: expenseReportSummaryExample() } },
  },
});

export type ExpenseLineAddRequestOutput = typeof POST.types.RequestOutput;
export type ExpenseLineAddResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
