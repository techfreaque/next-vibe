/**
 * Expense Report List
 * GET: expense reports by status with "my reports", "to approve", "to post"
 * and "to reimburse" views.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import type { ResourceViewConfig } from "next-vibe/core/definition/resource-view";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  ExpenseReportScope,
  ExpenseReportScopeDB,
  ExpenseReportScopeOptions,
  ExpenseReportStatus,
  ExpenseReportStatusDB,
  ExpenseReportStatusOptions,
} from "../../enum";
import { type ExpensesTranslationKey, scopedTranslation } from "../../i18n";
import {
  EXPENSES_EXAMPLE_IDS,
  expensesAllowedRoles,
  expensesErrorTypes,
} from "../../shared/endpoint-basics";
import { expensesCompanyFilterField } from "../../shared/fields";
import reportApprove from "../[reportId]/approve/definition";
import reportGet from "../[reportId]/get/definition";
import reportPost from "../[reportId]/post/definition";
import reportRefuse from "../[reportId]/refuse/definition";
import reportReimburse from "../[reportId]/reimburse/definition";
import { EXPENSE_REPORTS_ALIAS } from "./constants";

const ListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ExpenseReportListWidget })),
);

const ExpenseReportCollectionControls = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.ExpenseReportCollectionControls,
  })),
);

const dashboard = dashboardFields(scopedTranslation, {
  period: "fields.expenseDate.label",
});

const fields = customWidgetObject({
  render: ListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...dashboard,
    view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
    companyId: expensesCompanyFilterField,
    scope: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.scope.label" as const,
      description: "fields.scope.description" as const,
      columns: 4,
      options: ExpenseReportScopeOptions,
      schema: z.enum(ExpenseReportScopeDB).default(ExpenseReportScope.ALL),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status.label" as const,
      description: "fields.status.description" as const,
      columns: 4,
      options: ExpenseReportStatusOptions,
      schema: z.enum(ExpenseReportStatusDB).optional(),
    }),
    employeeId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.employeeId.label" as const,
      description: "fields.employeeFilter.description" as const,
      columns: 4,
      schema: z.uuid().optional(),
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("@/hr/employee/list/definition")).default.GET,
      labelField: "name",
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.search.label" as const,
      description: "fields.search.description" as const,
      placeholder: "fields.search.placeholder" as const,
      schema: z.string().trim().max(160).optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.page.label" as const,
      description: "fields.page.description" as const,
      columns: 6,
      schema: z.coerce.number().int().min(1).default(1),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.pageSize.label" as const,
      description: "fields.pageSize.description" as const,
      columns: 6,
      schema: z.coerce.number().int().min(1).max(200).default(50),
    }),

    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.count" as const,
      schema: z.number(),
    }),
    currentPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.currentPage" as const,
      hidden: true,
      schema: z.number(),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.pageSizeApplied" as const,
      hidden: true,
      schema: z.number(),
    }),
    pageCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.pageCount" as const,
      hidden: true,
      schema: z.number(),
    }),
    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.selectedCompanyId" as const,
      hidden: true,
      schema: z.string().nullable(),
    }),
    canMarkPaid: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "repayment.mark",
      schema: z.boolean(),
      hidden: true,
    }),
    canWrite: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.canWrite" as const,
      hidden: true,
      schema: z.boolean(),
    }),
    canCreate: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.canCreate" as const,
      hidden: true,
      schema: z.boolean(),
    }),
    canFileForSelf: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    canFileForOthers: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    canRecordBills: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.canRecordBills" as const,
      hidden: true,
      schema: z.boolean(),
    }),
    canManageEmployees: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.canManageEmployees" as const,
      hidden: true,
      schema: z.boolean(),
    }),
    reports: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      columns: 12,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        columns: 12,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.id" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          reportNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.reportNumber" as const,
            schema: z.string(),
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
          title: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.title" as const,
            schema: z.string(),
          }),
          firstExpenseDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.firstExpenseDate" as const,
            schema: z.string().nullable(),
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.total" as const,
            schema: z.number(),
          }),
          reimbursableTotal: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.reimbursableTotal" as const,
            hidden: true,
            schema: z.number(),
          }),
          openAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.openAmount",
            schema: z.number().nullable().optional(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.currency" as const,
            hidden: true,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "response.status" as const,
            options: ExpenseReportStatusOptions,
            schema: z.enum(ExpenseReportStatusDB),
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
        },
      }),
    }),
  },
});

type ReportListPreset = NonNullable<
  ResourceViewConfig<ExpensesTranslationKey, typeof fields>["presets"]
>[number];

const presets: ReportListPreset[] = [
  {
    id: "to-approve",
    default: true,
    title: "enums.reportScope.toApprove",
    request: { scope: ExpenseReportScope.TO_APPROVE },
  },
  {
    id: "open-repayments",
    title: "enums.reportScope.openRepayments",
    request: { scope: ExpenseReportScope.OPEN_REPAYMENTS },
  },
  {
    id: "mine",
    title: "enums.reportScope.mine",
    request: { scope: ExpenseReportScope.MINE },
  },
];

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["expenses", "report", "list"],
  aliases: [EXPENSE_REPORTS_ALIAS] as const,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "expenses",
  subCategory: "Expenses: Reports",
  icon: "receipt" as const,
  tags: ["tags.expenses" as const],
  allowedRoles: expensesAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields,
  ui: {
    kind: "collection",
    recordOf: "expense-report",
    scope: "company",
    view: {
      controls: ExpenseReportCollectionControls,
      rows: "reports",
      identity: "id",
      title: "title",
      presentation: {
        heading: "title",
        wrapTitle: true,
        priority: ["employeeName", "status", "openAmount", "total"],
      },
      columns: [
        "title",
        "employeeName",
        "openAmount",
        "total",
        "reportNumber",
        "firstExpenseDate",
        "status",
      ],
      money: [
        { field: "openAmount", currency: "currency" },
        { field: "total", currency: "currency" },
      ],
      filters: ["scope", "status", "employeeId", "search"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
        appliedPage: "currentPage",
        appliedPageSize: "pageSizeApplied",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: { field: "status", filter: "status" },
      savable: ["scope", "status", "employeeId"],
      empty: { title: "widget.empty", hint: "widget.emptyHint" },
      presets,
      open: resourceViewRef(fields, "reports", reportGet.GET, {
        urlPathParams: { reportId: "id" },
      }),
      actions: [
        resourceViewRef(
          fields,
          "reports",
          reportApprove.POST,
          { urlPathParams: { reportId: "id" } },
          {
            openForm: true,
            placement: "button",
            showOnPhone: true,
            when: { field: "canDecide", in: [true] },
          },
        ),
        resourceViewRef(
          fields,
          "reports",
          reportRefuse.POST,
          { urlPathParams: { reportId: "id" } },
          { ask: ["reason"], when: { field: "canDecide", in: [true] } },
        ),
        resourceViewRef(
          fields,
          "reports",
          reportPost.POST,
          { urlPathParams: { reportId: "id" } },
          {
            openForm: true,
            when: { field: "canPost", in: [true] },
          },
        ),
        resourceViewRef(
          fields,
          "reports",
          reportReimburse.POST,
          { urlPathParams: { reportId: "id" } },
          {
            openForm: true,
            when: { field: "canReimburse", in: [true] },
          },
        ),
      ],
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: expensesErrorTypes,

  successTypes: {
    title: "list.success.title" as const,
    description: "list.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: EXPENSES_EXAMPLE_IDS.company,
        scope: ExpenseReportScope.TO_APPROVE,
        page: 1,
        pageSize: 50,
      },
    },
    responses: {
      default: {
        total: 1,
        currentPage: 1,
        pageSizeApplied: 50,
        pageCount: 1,
        selectedCompanyId: EXPENSES_EXAMPLE_IDS.company,
        canWrite: true,
        canMarkPaid: true,
        canCreate: true,
        canFileForSelf: true,
        canFileForOthers: true,
        canRecordBills: false,
        canManageEmployees: true,
        reports: [
          {
            id: EXPENSES_EXAMPLE_IDS.report,
            reportNumber: "EXP-2026-0007",
            employeeId: EXPENSES_EXAMPLE_IDS.employee,
            employeeName: "Anna Weber",
            title: "Trade fair Munich, March",
            firstExpenseDate: "2026-03-10",
            total: 172.5,
            reimbursableTotal: 119,
            openAmount: null,
            currency: "EUR",
            status: ExpenseReportStatus.SUBMITTED,
            canDecide: true,
            canPost: false,
            canReimburse: false,
          },
        ],
      },
    },
  },
});

export type ExpenseReportListRequestOutput = typeof GET.types.RequestOutput;
export type ExpenseReportListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
