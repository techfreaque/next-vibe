/**
 * Request and response fields every Projects list shares: company, search,
 * paging and the caller's write right.
 */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { ProjectsScope, ProjectsScopeDB, ProjectsScopeOptions } from "../enum";
import { scopedTranslation } from "../i18n";

export const projectsCompanyFilterField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "fields.companyId.label" as const,
  description: "fields.companyId.description" as const,
  includeInCacheKey: true,
  schema: z.uuid().optional(),
  listEndpoint: async (): Promise<CreateApiEndpointAny> =>
    (await import("@/companies/list/definition")).default.GET,
  labelField: "name",
});

export const projectsSearchField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "fields.search.label" as const,
  description: "fields.search.description" as const,
  placeholder: "fields.search.placeholder" as const,
  schema: z.string().trim().max(160).optional(),
});

export const projectsScopeField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.SELECT,
  label: "fields.scope.label" as const,
  description: "fields.scope.description" as const,
  columns: 4,
  options: ProjectsScopeOptions,
  schema: z.enum(ProjectsScopeDB).default(ProjectsScope.ALL),
});

export const projectFilterField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "fields.projectId.label" as const,
  description: "fields.projectFilter.description" as const,
  columns: 4,
  includeInCacheKey: true,
  schema: z.uuid().optional(),
  listEndpoint: async (): Promise<CreateApiEndpointAny> =>
    (await import("../project/list/definition")).default.GET,
  labelField: "name",
});

export const employeeFilterField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "fields.employeeId.label" as const,
  description: "fields.employeeFilter.description" as const,
  columns: 4,
  schema: z.uuid().optional(),
  listEndpoint: async (): Promise<CreateApiEndpointAny> =>
    (await import("@/hr/employee/list/definition")).default.GET,
  labelField: "name",
});

export const projectsPagingFields = {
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
};

export const projectsListResponseFields = {
  total: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.total" as const,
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
  canWrite: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.canWrite" as const,
    hidden: true,
    schema: z.boolean(),
  }),
};

export const PROJECTS_PAGING = {
  kind: "page",
  page: "page",
  pageSize: "pageSize",
  total: "total",
  appliedPage: "currentPage",
  appliedPageSize: "pageSizeApplied",
} as const;

export const PROJECTS_COMPANY_BINDING = {
  request: "companyId",
  response: "selectedCompanyId",
} as const;
