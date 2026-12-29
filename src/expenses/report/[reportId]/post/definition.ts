/**
 * Expense Report Post
 * POST: book an approved report in one balanced EXPENSE_REPORT entry
 * (Dr expense + input VAT / Cr employee payable and company card).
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

import { ExpenseReportStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  expenseDateSchema,
  EXPENSES_EXAMPLE_IDS,
  expensesAllowedRoles,
  expensesErrorTypes,
} from "../../../shared/endpoint-basics";
import {
  expenseReportSummaryExample,
  expenseReportSummaryResponse,
} from "../../../shared/fields";

const WidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ExpenseReportPostWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["expenses", "report", "[reportId]", "post"],
  aliases: ["expense-report-post"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "expenses",
  subCategory: "Expenses: Reports",
  icon: "book-open" as const,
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
      postingDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.postingDate.label" as const,
        description: "fields.postingDate.description" as const,
        columns: 6,
        schema: expenseDateSchema.optional(),
      }),
      companyPaidAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyPaidAccountId.label" as const,
        description: "fields.companyPaidAccountId.description" as const,
        placeholder: "fields.companyPaidAccountId.placeholder" as const,
        columns: 6,
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),

      report: expenseReportSummaryResponse,
    },
  }),

  errorTypes: expensesErrorTypes,

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { reportId: EXPENSES_EXAMPLE_IDS.report } },
    requests: {
      default: {
        postingDate: "2026-03-31",
        companyPaidAccountId: EXPENSES_EXAMPLE_IDS.bank,
      },
    },
    responses: {
      default: {
        report: expenseReportSummaryExample(ExpenseReportStatus.POSTED),
      },
    },
  },
});

export type ExpenseReportPostRequestOutput = typeof POST.types.RequestOutput;
export type ExpenseReportPostResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
