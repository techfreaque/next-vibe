/**
 * Timesheet List
 * GET: logged hours by project or employee, with "this week", "my time" and
 * "to invoice" views and the total of the whole filter.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { collectionSummaryFields } from "next-vibe/dataflow/dashboard/fields";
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

import invoiceDetail from "@/payment/invoice/[invoiceId]/get/definition";

import {
  ProjectsScope,
  TimesheetBillingState,
  TimesheetBillingStateDB,
  TimesheetBillingStateOptions,
  TimesheetPeriod,
  TimesheetPeriodDB,
  TimesheetPeriodOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import projectDetail from "../../project/[projectId]/get/definition";
import { billingPeriodFields } from "../../shared/billing-period";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsErrorTypes,
} from "../../shared/definition-shared";
import {
  employeeFilterField,
  projectFilterField,
  PROJECTS_COMPANY_BINDING,
  PROJECTS_PAGING,
  projectsCompanyFilterField,
  projectsListResponseFields,
  projectsPagingFields,
  projectsScopeField,
  projectsSearchField,
} from "../../shared/list-fields";
import timesheetDelete from "../[entryId]/delete/definition";
import timesheetUpdate from "../[entryId]/update/definition";
import { PROJECTS_TIMESHEETS_ALIAS } from "./constants";

const TimesheetCollectionControls = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.TimesheetCollectionControls,
  })),
);

const TimesheetListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TimesheetListWidget })),
);

const fields = customWidgetObject({
  render: TimesheetListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...collectionSummaryFields(scopedTranslation, "response.totalHours"),
    companyId: projectsCompanyFilterField,
    search: projectsSearchField,
    scope: projectsScopeField,
    period: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.period.label" as const,
      description: "fields.period.description" as const,
      columns: 4,
      options: TimesheetPeriodOptions,
      schema: z.enum(TimesheetPeriodDB).default(TimesheetPeriod.ALL),
    }),
    billingState: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.billingState.label" as const,
      description: "fields.billingState.description" as const,
      columns: 4,
      options: TimesheetBillingStateOptions,
      schema: z.enum(TimesheetBillingStateDB).optional(),
    }),
    projectId: projectFilterField,
    employeeId: employeeFilterField,
    ...projectsPagingFields,
    ...billingPeriodFields,

    ...projectsListResponseFields,
    totalHours: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.totalHours" as const,
      schema: z.number(),
    }),
    periodStart: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.periodStart" as const,
      hidden: true,
      schema: z.string().nullable(),
    }),
    periodEnd: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.upToDate.label" as const,
      hidden: true,
      schema: z.string().nullable(),
    }),
    billingProjectId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.projectId.label" as const,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    workingTimeNotes: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.workingTimeNotes" as const,
      hidden: true,
      schema: z.array(z.string()),
    }),
    entries: responseArrayField(scopedTranslation, {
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
          entryDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.entryDate.label" as const,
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
            label: "fields.employeeId.label" as const,
            schema: z.string(),
          }),
          projectId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.projectId.label" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          projectName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.projectId.label" as const,
            schema: z.string(),
          }),
          taskId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.taskId.label" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          taskTitle: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.taskId.label" as const,
            schema: z.string().nullable(),
          }),
          description: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.entryDescription.label" as const,
            schema: z.string(),
          }),
          hours: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.hours.label" as const,
            fieldType: FieldDataType.NUMBER,
            schema: z.number(),
          }),
          startTime: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.startTime.label" as const,
            schema: z.string().nullable(),
          }),
          endTime: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.endTime.label" as const,
            schema: z.string().nullable(),
          }),
          breakMinutes: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.breakMinutes.label" as const,
            fieldType: FieldDataType.NUMBER,
            schema: z.number(),
          }),
          billable: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.billable.label" as const,
            hidden: true,
            schema: z.boolean(),
          }),
          hourlyRate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.entryRate.label" as const,
            hidden: true,
            schema: z.number().nullable(),
          }),
          billingState: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.billingState.label" as const,
            options: TimesheetBillingStateOptions,
            schema: z.enum(TimesheetBillingStateDB),
          }),
          inDraft: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.invoiceStatus" as const,
            hidden: true,
            schema: z.boolean(),
          }),
          invoiceId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.invoiceId" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          invoiceNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.invoiceNumber" as const,
            schema: z.string().nullable(),
          }),
          canChange: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.canChange" as const,
            hidden: true,
            schema: z.boolean(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["projects", "timesheet", "list"],
  aliases: [PROJECTS_TIMESHEETS_ALIAS] as const,
  title: "timesheetList.title" as const,
  titleShort: "timesheetList.titleShort" as const,
  description: "timesheetList.description" as const,
  category: "projects",
  subCategory: "Projects: Timesheets",
  icon: "clock" as const,
  tags: ["tags.projects" as const, "tags.timesheet" as const],
  allowedRoles: projectsAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields,
  ui: {
    kind: "collection",
    recordOf: "timesheet-entry",
    scope: "company",
    view: {
      rows: "entries",
      identity: "id",
      title: "description",
      presentation: {
        priority: [
          "hours",
          "billingState",
          "entryDate",
          "projectName",
          "employeeName",
        ],
      },
      columns: [
        "entryDate",
        "employeeName",
        "projectName",
        "taskTitle",
        "description",
        "startTime",
        "endTime",
        "breakMinutes",
        "hours",
        "billingState",
      ],
      filters: [
        "search",
        "scope",
        "period",
        "billingState",
        "projectId",
        "employeeId",
      ],
      paging: PROJECTS_PAGING,
      company: PROJECTS_COMPANY_BINDING,
      group: { field: "projectName" },
      calendar: { field: "entryDate", basis: "date" },
      controls: TimesheetCollectionControls,
      related: [
        resourceViewRef(fields, "entries", projectDetail.GET, {
          urlPathParams: { projectId: "projectId" },
        }),
        resourceViewRef(fields, "entries", invoiceDetail.GET, {
          urlPathParams: { invoiceId: { row: "invoiceId" } },
        }),
      ],
      actions: [
        resourceViewRef(
          fields,
          "entries",
          timesheetUpdate.PATCH,
          {
            urlPathParams: { entryId: "id" },
            data: {
              entryDate: "entryDate",
              hours: "hours",
              startTime: "startTime",
              endTime: "endTime",
              breakMinutes: "breakMinutes",
              description: "description",
              taskId: "taskId",
              billable: "billable",
            },
          },
          { placement: "button", when: { field: "canChange", in: [true] } },
        ),
        resourceViewRef(
          fields,
          "entries",
          timesheetDelete.DELETE,
          { urlPathParams: { entryId: "id" } },
          { when: { field: "canChange", in: [true] } },
        ),
      ],
      sums: [{ field: "hours" }],
      savable: ["scope", "period", "billingState"],
      empty: {
        title: "widget.emptyTimesheets",
        hint: "widget.emptyTimesheetsHint",
      },
      presets: [
        {
          id: "this-week",
          title: "enums.period.thisWeek",
          request: { period: TimesheetPeriod.THIS_WEEK },
        },
        {
          id: "last-week",
          title: "enums.period.lastWeek",
          request: { period: TimesheetPeriod.LAST_WEEK },
        },
        {
          id: "my-time",
          title: "widget.myTime",
          request: { scope: ProjectsScope.MINE },
        },
        {
          id: "to-invoice",
          title: "enums.billingState.toInvoice",
          request: { billingState: TimesheetBillingState.TO_INVOICE },
        },
      ],
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "timesheetList.success.title" as const,
    description: "timesheetList.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: PROJECTS_EXAMPLE_IDS.company,
        scope: ProjectsScope.ALL,
        period: TimesheetPeriod.THIS_WEEK,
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
        selectedCompanyId: PROJECTS_EXAMPLE_IDS.company,
        canWrite: true,
        totalHours: 3,
        workingTimeNotes: [],
        periodStart: "2026-12-07",
        periodEnd: "2026-12-13",
        billingProjectId: null,
        entries: [
          {
            id: PROJECTS_EXAMPLE_IDS.entry,
            entryDate: "2026-12-07",
            employeeId: PROJECTS_EXAMPLE_IDS.employee,
            employeeName: "Anna Weber",
            projectId: PROJECTS_EXAMPLE_IDS.project,
            projectName: "Website relaunch",
            taskId: PROJECTS_EXAMPLE_IDS.task,
            taskTitle: "Design the start page",
            description: "Wireframes for the start page",
            hours: 3,
            startTime: "07:00",
            endTime: "10:30",
            breakMinutes: 30,
            billable: true,
            hourlyRate: null,
            billingState: TimesheetBillingState.TO_INVOICE,
            inDraft: false,
            invoiceId: null,
            invoiceNumber: null,
            canChange: true,
          },
        ],
      },
    },
  },
});

export type TimesheetListRequestOutput = typeof GET.types.RequestOutput;
export type TimesheetListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
