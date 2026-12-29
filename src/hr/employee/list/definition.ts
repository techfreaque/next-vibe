/**
 * Employee List
 * GET: the company's employee directory with department, manager and
 * employment type filters, grouped by department.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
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
  EmploymentType,
  EmploymentTypeDB,
  EmploymentTypeOptions,
  HrStatusFilter,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  HR_EXAMPLE_IDS,
  hrAllowedRoles,
  hrErrorTypes,
} from "../../shared/definition-shared";
import {
  HR_COMPANY_BINDING,
  HR_PAGING,
  hrCompanyFilterField,
  hrListResponseFields,
  hrPagingFields,
  hrSearchField,
  hrStatusFilterField,
} from "../../shared/list-fields";
import employeeDetail from "../[employeeId]/get/definition";
import { HR_EMPLOYEES_ALIAS } from "./constants";

const EmployeeListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.EmployeeListWidget })),
);

const fields = customWidgetObject({
  render: EmployeeListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    companyId: hrCompanyFilterField,
    search: hrSearchField,
    departmentId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.departmentId.label" as const,
      description: "fields.departmentFilter.description" as const,
      columns: 4,
      schema: z.uuid().optional(),
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("../../department/list/definition")).default.GET,
      labelField: "name",
    }),
    employmentType: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.employmentType.label" as const,
      description: "fields.employmentTypeFilter.description" as const,
      columns: 4,
      options: EmploymentTypeOptions,
      schema: z.enum(EmploymentTypeDB).optional(),
    }),
    status: hrStatusFilterField,
    ...hrPagingFields,

    ...hrListResponseFields,
    employees: responseArrayField(scopedTranslation, {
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
          name: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.name.label" as const,
            schema: z.string(),
          }),
          employeeNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.employeeNumber.label" as const,
            schema: z.string().nullable(),
          }),
          jobTitle: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.jobTitle.label" as const,
            schema: z.string().nullable(),
          }),
          departmentId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.departmentId.label" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          departmentName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.departmentId.label" as const,
            schema: z.string().nullable(),
          }),
          managerId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.managerId.label" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          managerName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.managerId.label" as const,
            schema: z.string().nullable(),
          }),
          employmentType: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.employmentType.label" as const,
            options: EmploymentTypeOptions,
            schema: z.enum(EmploymentTypeDB),
          }),
          startDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.startDate.label" as const,
            schema: z.string().nullable(),
          }),
          workEmail: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.workEmail.label" as const,
            schema: z.string().nullable(),
          }),
          workPhone: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.workPhone.label" as const,
            schema: z.string().nullable(),
          }),
          hasLogin: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.hasLogin" as const,
            schema: z.boolean(),
          }),
          isActive: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.isActive.label" as const,
            schema: z.boolean(),
          }),
        },
      }),
    }),
  },
});

const EmployeeListControlsLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.EmployeeListControls })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["hr", "employee", "list"],
  aliases: [HR_EMPLOYEES_ALIAS] as const,
  title: "employeeList.title" as const,
  titleShort: "employeeList.titleShort" as const,
  description: "employeeList.description" as const,
  category: "hr",
  subCategory: "HR: Employees",
  icon: "users" as const,
  tags: ["tags.hr" as const, "tags.employee" as const],
  allowedRoles: hrAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields,
  ui: {
    kind: "collection",
    recordOf: "hr-employee",
    scope: "company",
    view: {
      controls: EmployeeListControlsLazy,
      rows: "employees",
      identity: "id",
      title: "name",
      presentation: {
        priority: ["jobTitle", "departmentName", "employmentType"],
      },
      columns: [
        "name",
        "jobTitle",
        "departmentName",
        "managerName",
        "employmentType",
        "startDate",
      ],
      filters: ["search", "departmentId", "employmentType", "status"],
      paging: HR_PAGING,
      company: HR_COMPANY_BINDING,
      group: { field: "departmentName" },
      savable: ["employmentType", "status"],
      empty: {
        title: "widget.emptyEmployees",
        hint: "widget.emptyEmployeesHint",
      },
      presets: [
        {
          id: "contractors",
          title: "enums.employmentType.contractor",
          request: { employmentType: EmploymentType.CONTRACTOR },
        },
        {
          id: "archived",
          title: "enums.statusFilter.archived",
          request: { status: HrStatusFilter.ARCHIVED },
        },
      ],
      open: resourceViewRef(fields, "employees", employeeDetail.GET, {
        urlPathParams: { employeeId: "id" },
      }),
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "employeeList.success.title" as const,
    description: "employeeList.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: HR_EXAMPLE_IDS.company,
        status: HrStatusFilter.ACTIVE,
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
        selectedCompanyId: HR_EXAMPLE_IDS.company,
        canWrite: true,
        employees: [
          {
            id: HR_EXAMPLE_IDS.employee,
            name: "Anna Weber",
            employeeNumber: "E-0001",
            jobTitle: "Warehouse lead",
            departmentId: HR_EXAMPLE_IDS.department,
            departmentName: "Warehouse",
            managerId: HR_EXAMPLE_IDS.manager,
            managerName: "Jonas Klein",
            employmentType: EmploymentType.FULL_TIME,
            startDate: "2026-01-05",
            workEmail: "anna.weber@example.com",
            workPhone: null,
            hasLogin: true,
            isActive: true,
          },
        ],
      },
    },
  },
});

export type EmployeeListRequestOutput = typeof GET.types.RequestOutput;
export type EmployeeListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
