/**
 * Project List
 * GET: the company's projects with customer, manager, hours against budget
 * and money still to invoice; a kanban by status.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  customColumnFilterSchema,
  customColumnSchema,
  customColumnValuesSchema,
} from "next-vibe/core/definition/custom-columns";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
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
import { collectionAmountSchema } from "next-vibe/unified-ui/templates/collection/model";
import { z } from "zod";

import {
  ProjectBillingMode,
  ProjectBillingModeDB,
  ProjectBillingModeOptions,
  ProjectsScope,
  ProjectStatus,
  ProjectStatusDB,
  ProjectStatusOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsErrorTypes,
} from "../../shared/definition-shared";
import {
  PROJECTS_COMPANY_BINDING,
  PROJECTS_PAGING,
  projectsCompanyFilterField,
  projectsListResponseFields,
  projectsPagingFields,
  projectsScopeField,
  projectsSearchField,
} from "../../shared/list-fields";
import projectDetail from "../[projectId]/get/definition";
import { PROJECTS_LIST_ALIAS } from "./constants";

const ProjectListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ProjectListWidget })),
);

const ProjectCollectionControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ProjectCollectionControls })),
);

const fields = customWidgetObject({
  render: ProjectListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...collectionSummaryFields(scopedTranslation, "response.toInvoiceAmount"),
    companyId: projectsCompanyFilterField,
    search: projectsSearchField,
    scope: projectsScopeField,
    onlyOverdue: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "widget.overdueProjects" as const,
      includeInCacheKey: true,
      schema: z.boolean().optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status.label" as const,
      description: "fields.statusFilter.description" as const,
      columns: 4,
      options: ProjectStatusOptions,
      schema: z.enum(ProjectStatusDB).optional(),
    }),
    partnerId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.partnerId.label" as const,
      description: "fields.partnerFilter.description" as const,
      columns: 4,
      schema: z.uuid().optional(),
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("@/contacts/partner/list/definition")).default.GET,
      labelField: "name",
    }),
    managerEmployeeId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.managerEmployeeId.label" as const,
      description: "fields.managerFilter.description" as const,
      columns: 4,
      schema: z.uuid().optional(),
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("@/hr/employee/list/definition")).default.GET,
      labelField: "name",
    }),
    customFilters: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT_ARRAY,
      label: "response.customFilters" as const,
      hidden: true,
      schema: customColumnFilterSchema.optional(),
    }),
    ...projectsPagingFields,

    ...projectsListResponseFields,
    toInvoiceTotals: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.toInvoiceAmount" as const,
      hidden: true,
      schema: z.array(collectionAmountSchema),
    }),
    customFields: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.customFields" as const,
      hidden: true,
      schema: z.array(customColumnSchema),
    }),
    projects: responseArrayField(scopedTranslation, {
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
          code: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.code.label" as const,
            schema: z.string().nullable(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status.label" as const,
            options: ProjectStatusOptions,
            schema: z.enum(ProjectStatusDB),
          }),
          partnerId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.partnerId.label" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          partnerName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.partnerId.label" as const,
            schema: z.string().nullable(),
          }),
          managerName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.managerEmployeeId.label" as const,
            schema: z.string().nullable(),
          }),
          billingMode: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.billingMode.label" as const,
            options: ProjectBillingModeOptions,
            schema: z.enum(ProjectBillingModeDB),
          }),
          hoursLogged: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.hoursLogged" as const,
            schema: z.number(),
          }),
          budgetHours: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.budgetHours.label" as const,
            schema: z.number().nullable(),
          }),
          toInvoiceAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.toInvoiceAmount" as const,
            schema: z.number(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency.label" as const,
            hidden: true,
            schema: z.string(),
          }),
          overdue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "enums.inbox.overdue" as const,
            hidden: true,
            schema: z.boolean().optional(),
          }),
          endDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.endDate.label" as const,
            schema: z.string().nullable(),
          }),
          custom: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.custom" as const,
            hidden: true,
            schema: customColumnValuesSchema,
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["projects", "project", "list"],
  aliases: [PROJECTS_LIST_ALIAS] as const,
  title: "projectList.title" as const,
  titleShort: "projectList.titleShort" as const,
  description: "projectList.description" as const,
  category: "projects",
  subCategory: "Projects: Projects",
  icon: "briefcase" as const,
  tags: ["tags.projects" as const, "tags.project" as const],
  allowedRoles: projectsAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields,
  ui: {
    kind: "collection",
    recordOf: "project",
    scope: "company",
    view: {
      rows: "projects",
      identity: "id",
      title: "name",
      presentation: {
        reference: "partnerName",
        priority: ["endDate", "status", "managerName"],
      },
      columns: [
        "name",
        "partnerName",
        "managerName",
        "status",
        "endDate",
        "hoursLogged",
        "budgetHours",
        "toInvoiceAmount",
      ],
      filters: [
        "search",
        "scope",
        "status",
        "onlyOverdue",
        "partnerId",
        "managerEmployeeId",
      ],
      controls: ProjectCollectionControls,
      paging: PROJECTS_PAGING,
      company: PROJECTS_COMPANY_BINDING,
      group: { field: "status", filter: "status" },
      calendar: { field: "endDate", basis: "date" },
      sums: [
        {
          field: "toInvoiceAmount",
          currency: "currency",
          total: "toInvoiceTotals",
        },
      ],
      savable: ["scope", "status"],
      empty: {
        title: "widget.emptyProjects",
        hint: "widget.emptyProjectsHint",
      },
      presets: [
        {
          id: "overdue",
          title: "enums.inbox.overdue",
          request: { onlyOverdue: true },
        },
        {
          id: "active",
          title: "enums.projectStatus.active",
          request: { status: ProjectStatus.ACTIVE },
        },
        {
          id: "mine",
          title: "widget.myProjects",
          request: { scope: ProjectsScope.MINE },
        },
      ],
      open: resourceViewRef(fields, "projects", projectDetail.GET, {
        urlPathParams: { projectId: "id" },
      }),
      custom: {
        fields: "customFields",
        values: "custom",
        filter: "customFilters",
      },
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "projectList.success.title" as const,
    description: "projectList.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: PROJECTS_EXAMPLE_IDS.company,
        scope: ProjectsScope.ALL,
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
        toInvoiceTotals: [{ currency: "EUR", amount: "1350.00" }],
        customFields: [],
        projects: [
          {
            id: PROJECTS_EXAMPLE_IDS.project,
            name: "Website relaunch",
            code: "WEB-26",
            status: ProjectStatus.ACTIVE,
            partnerId: PROJECTS_EXAMPLE_IDS.partner,
            partnerName: "Nordlicht GmbH",
            managerName: "Anna Weber",
            billingMode: ProjectBillingMode.TIME_AND_MATERIALS,
            hoursLogged: 42.5,
            budgetHours: 120,
            toInvoiceAmount: 1350,
            currency: "EUR",
            endDate: "2027-03-31",
            custom: {},
          },
        ],
      },
    },
  },
});

export type ProjectListRequestOutput = typeof GET.types.RequestOutput;
export type ProjectListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
