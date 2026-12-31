import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  senseFigureField,
  SenseFiguresWidgetLazy,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { ExpenseReportStatusDB, ExpenseReportStatusOptions } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  EXPENSES_EXAMPLE_IDS,
  expensesAllowedRoles,
  expensesErrorTypes,
} from "../shared/endpoint-basics";
import { expensesCompanyFilterField } from "../shared/fields";
import { EXPENSE_FIGURES_ALIAS } from "./constants";

const source = senseSourceRequestFields(scopedTranslation, {
  range: "fields.expenseDate.label",
  figures: "enums.reportScope.openRepayments",
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["expenses", "figures"],
  aliases: [EXPENSE_FIGURES_ALIAS],
  allowedRoles: expensesAllowedRoles,
  title: "enums.reportScope.openRepayments",
  titleShort: "enums.reportScope.openRepayments",
  description: "list.description",
  category: "expenses",
  subCategory: "Expenses: Reports",
  icon: "receipt",
  tags: ["tags.expenses"],
  ui: { scope: "company" },
  fields: customWidgetObject({
    render: SenseFiguresWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: { ...expensesCompanyFilterField, includeInCacheKey: true },
      figures: { ...source.figures, includeInCacheKey: true },
      range: { ...source.range, hidden: true },
      employeeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.employeeId.label",
        includeInCacheKey: true,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/hr/employee/list/definition")).default.GET,
        labelField: "name",
      }),
      search: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.search.label",
        includeInCacheKey: true,
        schema: z.string().trim().max(160).optional(),
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status.label",
        options: ExpenseReportStatusOptions,
        includeInCacheKey: true,
        schema: z.enum(ExpenseReportStatusDB).optional(),
      }),
      openRepaymentsTotal: senseFigureField(scopedTranslation, "scalar", {
        label: "figureNames.openRepaymentsTotal",
      }),
      openRepaymentsByEmployee: senseFigureField(scopedTranslation, "records", {
        label: "figureNames.openRepaymentsByEmployee",
      }),
    },
  }),
  errorTypes: expensesErrorTypes,
  successTypes: {
    title: "list.success.title",
    description: "list.success.description",
  },
  examples: {
    requests: {
      default: {
        companyId: EXPENSES_EXAMPLE_IDS.company,
        figures: ["openRepaymentsTotal", "openRepaymentsByEmployee"],
      },
    },
    responses: { default: {} },
  },
});

export type ExpenseFiguresRequest = typeof GET.types.RequestOutput;
export type ExpenseFiguresResponse = typeof GET.types.ResponseOutput;

export default { GET };
