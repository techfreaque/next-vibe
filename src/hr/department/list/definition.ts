/**
 * Department List
 * GET: the company's departments as a tree, with head and headcount.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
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
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import employeesDefinition from "../../employee/list/definition";
import { HrStatusFilter } from "../../enum";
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
import editDefinition from "../[departmentId]/update/definition";
import { HR_DEPARTMENTS_ALIAS } from "./constants";

const DepartmentListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DepartmentListWidget })),
);

const fields = customWidgetObject({
  render: DepartmentListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    companyId: hrCompanyFilterField,
    search: hrSearchField,
    status: hrStatusFilterField,
    ...hrPagingFields,

    ...hrListResponseFields,
    departments: responseArrayField(scopedTranslation, {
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
          path: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.path" as const,
            schema: z.string(),
          }),
          depth: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.depth" as const,
            hidden: true,
            schema: z.number(),
          }),
          code: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.code.label" as const,
            schema: z.string().nullable(),
          }),
          parentId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.parentId.label" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          parentName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.parentId.label" as const,
            schema: z.string().nullable(),
          }),
          managerEmployeeId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.managerEmployeeId.label" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          managerName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.managerEmployeeId.label" as const,
            schema: z.string().nullable(),
          }),
          employeeCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.employeeCount" as const,
            schema: z.number(),
          }),
          dimensionId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.dimensionId" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          canEdit: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.edit" as const,
            hidden: true,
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

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["hr", "department", "list"],
  aliases: [HR_DEPARTMENTS_ALIAS] as const,
  title: "departmentList.title" as const,
  titleShort: "departmentList.titleShort" as const,
  description: "departmentList.description" as const,
  category: "hr",
  subCategory: "HR: Departments",
  icon: "network" as const,
  tags: ["tags.hr" as const, "tags.department" as const],
  allowedRoles: hrAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields,
  ui: {
    kind: "collection",
    recordOf: "hr-department",
    scope: "company",
    view: {
      rows: "departments",
      identity: "id",
      title: "path",
      presentation: {
        priority: ["managerName", "code", "employeeCount"],
      },
      columns: ["path", "code", "managerName", "employeeCount"],
      filters: ["search", "status"],
      paging: HR_PAGING,
      company: HR_COMPANY_BINDING,
      group: { field: "parentName" },
      open: resourceViewRef(fields, "departments", employeesDefinition.GET, {
        data: { departmentId: "id" },
      }),
      actions: [
        resourceViewRef(
          fields,
          "departments",
          editDefinition.PATCH,
          { urlPathParams: { departmentId: "id" } },
          { placement: "button", when: { field: "canEdit", in: [true] } },
        ),
      ],
      savable: ["status"],
      empty: {
        title: "widget.emptyDepartments",
        hint: "widget.emptyDepartmentsHint",
      },
      presets: [
        {
          id: "archived",
          title: "enums.statusFilter.archived",
          request: { status: HrStatusFilter.ARCHIVED },
        },
      ],
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "departmentList.success.title" as const,
    description: "departmentList.success.description" as const,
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
        departments: [
          {
            id: HR_EXAMPLE_IDS.department,
            name: "Warehouse",
            path: "Operations / Warehouse",
            depth: 1,
            code: "WH",
            parentId: HR_EXAMPLE_IDS.allocation,
            parentName: "Operations",
            managerEmployeeId: HR_EXAMPLE_IDS.manager,
            managerName: "Jonas Klein",
            employeeCount: 6,
            dimensionId: null,
            isActive: true,
            canEdit: true,
          },
        ],
      },
    },
  },
});

export type DepartmentListRequestOutput = typeof GET.types.RequestOutput;
export type DepartmentListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
