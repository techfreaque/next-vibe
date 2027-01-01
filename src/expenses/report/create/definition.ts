/**
 * Expense Report Create
 * POST: start an expense report for yourself (linked employee) or, as
 * OWNER/ADMIN/ACCOUNTANT, for any employee of the company.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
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

import {
  ATTACHMENT_ACCEPT,
  MAX_ATTACHMENT_BASE64_LENGTH,
  MAX_ATTACHMENT_BYTES,
  MAX_FILENAME_LENGTH,
} from "@/documents/attachment/shared/limits";

import { ExpensePaidByDB, ExpensePaidByOptions } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  expenseDateSchema,
  EXPENSES_EXAMPLE_IDS,
  expensesAllowedRoles,
  expensesErrorTypes,
} from "../../shared/endpoint-basics";
import {
  expenseReportSummaryExample,
  expenseReportSummaryResponse,
} from "../../shared/fields";

const CreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ExpenseReportCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["expenses", "report", "create"],
  aliases: ["expense-report-create"],
  title: "create.title" as const,
  titleShort: "create.titleShort" as const,
  description: "create.description" as const,
  category: "expenses",
  subCategory: "Expenses: Reports",
  icon: "receipt" as const,
  tags: ["tags.expenses" as const],
  allowedRoles: expensesAllowedRoles,
  ui: { kind: "action", recordOf: "expense-report", scope: "company" },

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshExpenseReports } = await import("../../shared/refresh");
        await refreshExpenseReports(data.logger);
        const { travelOrderId } = data.requestData;
        if (travelOrderId) {
          const { refreshTravelOrders } =
            await import("../../travel/orders/shared/refresh");
          await refreshTravelOrders(data.logger, travelOrderId);
        }
      },
    },
  },

  fields: customWidgetObject({
    render: CreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId.label" as const,
        description: "fields.companyId.description" as const,
        columns: 6,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      employeeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.employeeId.label" as const,
        placeholder: "fields.employeeId.placeholder" as const,
        columns: 6,
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/hr/employee/list/definition")).default.GET,
        labelField: "name",
      }),
      travelOrderId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "create.widget.trip",
        schema: z.uuid().optional(),
        hidden: true,
      }),
      title: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.title.label" as const,
        description: "fields.title.description" as const,
        placeholder: "fields.title.placeholder" as const,
        columns: 8,
        schema: z
          .string()
          .trim()
          .min(1, { error: "create.widget.titleHelp" })
          .max(200),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency.label" as const,
        description: "fields.currency.description" as const,
        placeholder: "fields.currency.placeholder" as const,
        columns: 4,
        schema: z.enum(CurrenciesArr).optional(),
      }),

      expenseDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.expenseDate.label",
        schema: expenseDateSchema.optional(),
      }),
      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.amount.label",
        schema: z.coerce
          .number<number>({ error: "create.widget.amountHelp" })
          .min(0.01, { error: "create.widget.amountHelp" })
          .max(99_999_999, { error: "create.widget.amountHelp" })
          .optional(),
      }),
      taxRate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "fields.taxRate.label",
        description: "fields.taxRate.description",
        schema: z.coerce
          .number<number>({ error: "create.widget.taxHelp" })
          .min(0, { error: "create.widget.taxHelp" })
          .max(100, { error: "create.widget.taxHelp" })
          .optional(),
      }),
      paidBy: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.paidBy.label",
        options: ExpensePaidByOptions,
        schema: z.enum(ExpensePaidByDB).optional(),
      }),
      receiptBase64: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.FILE,
        label: "create.widget.receipt",
        accept: ATTACHMENT_ACCEPT,
        maxSize: MAX_ATTACHMENT_BYTES,
        schema: z.string().max(MAX_ATTACHMENT_BASE64_LENGTH).optional(),
      }),
      receiptName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "create.widget.receipt",
        schema: z.string().trim().max(MAX_FILENAME_LENGTH).optional(),
        hidden: true,
      }),
      receiptType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "create.widget.receipt",
        schema: z.string().trim().max(120).optional(),
        hidden: true,
      }),
      sendForApproval: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "create.widget.send",
        schema: z.boolean().optional(),
        hidden: true,
      }),
      sendProblem: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.widget.send",
        schema: z.string().optional(),
        hidden: true,
      }),
      report: expenseReportSummaryResponse,
      receiptSaved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.widget.receipt",
        schema: z.boolean().optional(),
        hidden: true,
      }),
      receiptProblem: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.widget.receipt",
        schema: z.string().optional(),
        hidden: true,
      }),
    },
  }),

  errorTypes: expensesErrorTypes,

  successTypes: {
    title: "create.success.title" as const,
    description: "create.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: EXPENSES_EXAMPLE_IDS.company,
        title: "Trade fair Munich, March",
      },
      forEmployee: {
        companyId: EXPENSES_EXAMPLE_IDS.company,
        employeeId: EXPENSES_EXAMPLE_IDS.employee,
        title: "Client visit Vienna",
        currency: "EUR",
      },
    },
    responses: {
      default: { report: expenseReportSummaryExample() },
      forEmployee: { report: expenseReportSummaryExample() },
    },
  },
});

export type ExpenseReportCreateRequestOutput = typeof POST.types.RequestOutput;
export type ExpenseReportCreateResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
