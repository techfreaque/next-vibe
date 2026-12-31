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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { ExpenseReportStatusDB, ExpenseReportStatusOptions } from "../../enum";
import { MARK_REPAYMENT_PAID_ALIAS } from "../../figures/constants";
import { scopedTranslation } from "../../i18n";
import {
  EXPENSES_EXAMPLE_IDS,
  expensesAllowedRoles,
  expensesErrorTypes,
} from "../../shared/endpoint-basics";
import { expensesCompanyFilterField } from "../../shared/fields";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["expenses", "repayment", "mark-paid"],
  aliases: [MARK_REPAYMENT_PAID_ALIAS],
  title: "repayment.mark",
  titleShort: "repayment.mark",
  description: "repayment.explain",
  category: "expenses",
  subCategory: "Expenses: Reports",
  tags: ["tags.expenses"],
  icon: "banknote",
  allowedRoles: expensesAllowedRoles,
  ui: { kind: "action", scope: "company" },
  options: {
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshExpenseReports } = await import("../../shared/refresh");
        await refreshExpenseReports(logger, true);
      },
    },
  },
  fields: customWidgetObject({
    render: lazyWidget(() =>
      import("./widget").then((m) => ({
        default: m.MarkExpenseRepaymentPaidWidget,
      })),
    ),
    usage: { request: "data", response: true },
    children: {
      companyId: { ...expensesCompanyFilterField, schema: z.uuid() },
      employeeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "response.employeeName",
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/hr/employee/list/definition")).default.GET,
        labelField: "name",
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency.label",
        schema: z.enum(CurrenciesArr),
      }),
      expectedAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "response.openAmount",
        schema: z
          .number()
          .min(0.01)
          .max(Number.MAX_SAFE_INTEGER / 100),
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status.label",
        options: ExpenseReportStatusOptions,
        schema: z.enum(ExpenseReportStatusDB).optional(),
        hidden: true,
      }),
      search: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.search.label",
        schema: z.string().trim().max(160).optional(),
        hidden: true,
      }),
      employeeName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.employeeName",
        schema: z.string(),
      }),
    },
  }),
  errorTypes: expensesErrorTypes,
  successTypes: {
    title: "repayment.marked",
    description: "repayment.markedDescription",
  },
  examples: {
    requests: {
      default: {
        companyId: EXPENSES_EXAMPLE_IDS.company,
        employeeId: EXPENSES_EXAMPLE_IDS.employee,
        expectedAmount: 24.5,
        currency: "EUR",
      },
    },
    responses: { default: { employeeName: "Anna Weber" } },
  },
});

export type MarkExpenseRepaymentRequest = typeof POST.types.RequestOutput;
export type MarkExpenseRepaymentResponse = typeof POST.types.ResponseOutput;

export default { POST };
