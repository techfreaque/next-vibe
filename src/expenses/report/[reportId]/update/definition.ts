/**
 * Expense Report Update
 * PATCH: change title or currency while the report is a draft or refused.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../../i18n";
import {
  EXPENSES_EXAMPLE_IDS,
  expensesAllowedRoles,
  expensesErrorTypes,
} from "../../../shared/endpoint-basics";
import {
  expenseReportSummaryExample,
  expenseReportSummaryResponse,
} from "../../../shared/fields";

const WidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ExpenseReportUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["expenses", "report", "[reportId]", "update"],
  aliases: ["expense-report-update"],
  title: "update.title" as const,
  titleShort: "update.titleShort" as const,
  description: "update.description" as const,
  category: "expenses",
  subCategory: "Expenses: Reports",
  icon: "pencil" as const,
  tags: ["tags.expenses" as const],
  allowedRoles: expensesAllowedRoles,
  ui: { kind: "action", recordOf: "expense-report", scope: "company" },

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshExpenseReports } =
          await import("../../../shared/refresh");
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
      title: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.title.label" as const,
        description: "fields.title.description" as const,
        placeholder: "fields.title.placeholder" as const,
        columns: 8,
        schema: z.string().trim().min(1).max(200).optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency.label" as const,
        description: "fields.currency.description" as const,
        columns: 4,
        schema: z.enum(CurrenciesArr).optional(),
      }),

      report: expenseReportSummaryResponse,
    },
  }),

  errorTypes: expensesErrorTypes,

  successTypes: {
    title: "update.success.title" as const,
    description: "update.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { reportId: EXPENSES_EXAMPLE_IDS.report } },
    requests: { default: { title: "Trade fair Munich, March 10-12" } },
    responses: { default: { report: expenseReportSummaryExample() } },
  },
});

export type ExpenseReportUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type ExpenseReportUpdateResponseOutput =
  typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
