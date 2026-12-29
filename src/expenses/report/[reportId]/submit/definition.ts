/**
 * Expense Report Submit
 * POST: send a draft or refused report to the manager for approval.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestUrlPathParamsField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { ExpenseReportStatus } from "../../../enum";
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
  import("./widget").then((m) => ({ default: m.ExpenseReportSubmitWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["expenses", "report", "[reportId]", "submit"],
  aliases: ["expense-report-submit"],
  title: "submit.title" as const,
  titleShort: "submit.titleShort" as const,
  description: "submit.description" as const,
  category: "expenses",
  subCategory: "Expenses: Reports",
  icon: "send" as const,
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
    usage: { request: "urlPathParams", response: true },
    children: {
      reportId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.reportId.label" as const,
        description: "fields.reportId.description" as const,
        hidden: true,
        schema: z.uuid(),
      }),

      report: expenseReportSummaryResponse,
    },
  }),

  errorTypes: expensesErrorTypes,

  successTypes: {
    title: "submit.success.title" as const,
    description: "submit.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { reportId: EXPENSES_EXAMPLE_IDS.report } },
    responses: {
      default: {
        report: expenseReportSummaryExample(ExpenseReportStatus.SUBMITTED),
      },
    },
  },
});

export type ExpenseReportSubmitResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
