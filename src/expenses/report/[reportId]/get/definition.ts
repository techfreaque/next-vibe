/**
 * Expense Report Get
 * GET: one expense report with its lines, totals, approval, journal entries
 * and what the caller may do next.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  ExpensePaidBy,
  ExpensePaidByDB,
  ExpenseReportStatus,
  ExpenseReportStatusDB,
  ExpenseReportStatusOptions,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  EXPENSES_EXAMPLE_IDS,
  expensesAllowedRoles,
  expensesErrorTypes,
} from "../../../shared/endpoint-basics";

const GetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ExpenseReportGetWidget })),
);

const lineSchema = z.object({
  id: z.uuid(),
  expenseDate: z.string(),
  description: z.string(),
  merchant: z.string().nullable(),
  accountId: z.uuid().nullable(),
  accountName: z.string().nullable(),
  amount: z.number(),
  taxRate: z.number(),
  taxAmount: z.number(),
  netAmount: z.number(),
  paidBy: z.enum(ExpensePaidByDB),
  dimensionId: z.uuid().nullable(),
  dimensionName: z.string().nullable(),
  projectId: z.uuid().nullable(),
  /** Set on the two lines a business trip adds itself. */
  allowance: z.enum(["perDiem", "mileage"]).nullable(),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["expenses", "report", "[reportId]", "get"],
  aliases: ["expense-report-get"],
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "expenses",
  subCategory: "Expenses: Reports",
  icon: "receipt" as const,
  tags: ["tags.expenses" as const],
  allowedRoles: expensesAllowedRoles,
  ui: { kind: "record", recordOf: "expense-report", scope: "company" },

  fields: customWidgetObject({
    render: GetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      reportId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.reportId.label" as const,
        description: "fields.reportId.description" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "reportNumber",
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.id" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId.label" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      reportNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.reportNumber" as const,
        schema: z.string(),
      }),
      title: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.title" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "response.status" as const,
        options: ExpenseReportStatusOptions,
        schema: z.enum(ExpenseReportStatusDB),
      }),
      employeeId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.employeeId.label" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      employeeName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.employeeName" as const,
        schema: z.string(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.currency" as const,
        schema: z.string(),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.total" as const,
        schema: z.number(),
      }),
      taxAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.taxAmount" as const,
        schema: z.number(),
      }),
      netAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.netAmount" as const,
        schema: z.number(),
      }),
      reimbursableTotal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.reimbursableTotal" as const,
        schema: z.number(),
      }),
      companyPaidTotal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.companyPaidTotal" as const,
        schema: z.number(),
      }),
      submittedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.submittedAt" as const,
        schema: dateSchema.nullable(),
      }),
      approvedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.approvedAt" as const,
        schema: dateSchema.nullable(),
      }),
      refusedReason: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.refusedReason" as const,
        schema: z.string().nullable(),
      }),
      journalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.journalEntryNumber" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      journalEntryNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.journalEntryNumber" as const,
        schema: z.string().nullable(),
      }),
      postedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.postedAt" as const,
        schema: dateSchema.nullable(),
      }),
      paymentJournalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.paymentJournalEntryNumber" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      paymentJournalEntryNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.paymentJournalEntryNumber" as const,
        schema: z.string().nullable(),
      }),
      paidAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.paidAt" as const,
        schema: dateSchema.nullable(),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.createdAt" as const,
        schema: dateSchema,
      }),
      receiptCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.receiptCount" as const,
        schema: z.number(),
      }),
      receiptsRequired: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.receiptsRequired" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      canEdit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canEdit" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      canSubmit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canSubmit" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      canManageApprovers: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.manageApprovers",
        hidden: true,
        schema: z.boolean().optional(),
      }),
      hasEligibleApprover: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.approvers",
        schema: z.boolean().optional(),
        hidden: true,
      }),
      approverNames: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.approvers",
        schema: z.array(z.string()).optional(),
      }),
      canDecide: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canDecide" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      canPost: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canPost" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      canReimburse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canReimburse" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      canCancel: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canCancel" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      trip: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.widget.trip" as const,
        schema: z
          .object({
            id: z.uuid(),
            destination: z.string(),
            settled: z.boolean(),
          })
          .nullable(),
      }),
      lines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.lines" as const,
        schema: z.array(lineSchema),
      }),
    },
  }),

  errorTypes: expensesErrorTypes,

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { reportId: EXPENSES_EXAMPLE_IDS.report } },
    responses: {
      default: {
        id: EXPENSES_EXAMPLE_IDS.report,
        companyId: EXPENSES_EXAMPLE_IDS.company,
        reportNumber: "EXP-2026-0007",
        title: "Trade fair Munich, March",
        status: ExpenseReportStatus.SUBMITTED,
        employeeId: EXPENSES_EXAMPLE_IDS.employee,
        employeeName: "Anna Weber",
        currency: "EUR",
        total: 172.5,
        taxAmount: 22.5,
        netAmount: 150,
        reimbursableTotal: 119,
        companyPaidTotal: 53.5,
        submittedAt: new Date("2026-03-14T09:00:00.000Z"),
        approvedAt: null,
        refusedReason: null,
        journalEntryId: null,
        journalEntryNumber: null,
        postedAt: null,
        paymentJournalEntryId: null,
        paymentJournalEntryNumber: null,
        paidAt: null,
        createdAt: new Date("2026-03-13T17:00:00.000Z"),
        receiptCount: 2,
        receiptsRequired: true,
        canEdit: false,
        canSubmit: false,
        canDecide: true,
        canPost: false,
        canReimburse: false,
        canCancel: false,
        trip: null,
        lines: [
          {
            id: EXPENSES_EXAMPLE_IDS.line,
            expenseDate: "2026-03-10",
            description: "Train ticket Berlin to Munich",
            merchant: "Deutsche Bahn",
            accountId: EXPENSES_EXAMPLE_IDS.account,
            accountName: "4670 Travel expenses",
            amount: 119,
            taxRate: 19,
            taxAmount: 19,
            netAmount: 100,
            paidBy: ExpensePaidBy.EMPLOYEE,
            dimensionId: null,
            dimensionName: null,
            projectId: null,
            allowance: null,
          },
        ],
      },
    },
  },
});

export type ExpenseReportGetResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
