/**
 * Companies List API Route Definition
 * Lists company memberships or the platform directory
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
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

import companyDetail from "../[companyId]/get/definition";
import {
  CompanyMemberRole,
  CompanyMemberRoleOptions,
  CompanyType,
  CompanyTypeOptions,
} from "../enum";
import { COMPANIES_LIST_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const CompanyListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CompanyListContainer })),
);

const CompanyListControlsLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CompanyListControls })),
);

const fields = customWidgetObject({
  usage: { request: "data", response: true },
  render: CompanyListWidget,
  children: {
    includeAll: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "get.includeAll.label",
      description: "get.includeAll.description",
      hidden: true,
      includeInCacheKey: true,
      schema: z.boolean().optional(),
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "get.widget.searchPlaceholder",
      placeholder: "get.widget.searchPlaceholder",
      includeInCacheKey: true,
      schema: z.string().trim().max(120).optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "get.page.label",
      includeInCacheKey: true,
      description: "get.page.description",
      schema: z.number().int().min(1).optional(),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "get.pageSize.label",
      includeInCacheKey: true,
      description: "get.pageSize.description",
      schema: z.number().int().min(1).max(100).optional(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.total",
      schema: z.number(),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number(),
    }),
    companies: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID_2_COLUMNS,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.id",
            hidden: true,
            schema: z.uuid(),
          }),
          profileCompanyId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          name: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.name",
            schema: z.string(),
          }),
          type: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "get.response.type",
            enumOptions: CompanyTypeOptions,
            schema: z.enum(CompanyType),
          }),
          role: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "get.response.role",
            enumOptions: CompanyMemberRoleOptions,
            schema: z.enum(CompanyMemberRole).nullable(),
          }),
          isActive: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.isActive",
            schema: z.boolean(),
          }),
          country: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.country",
            schema: z.string().nullable(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.currency",
            schema: z.string().nullable(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["companies", "list"],
  aliases: [COMPANIES_LIST_ALIAS] as const,
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  category: "companies",
  subCategory: "Company Management",
  tags: ["tags.companies", "tags.list"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ],
  defaultWebPinned: [UserRole.CUSTOMER, UserRole.ADMIN],
  icon: "building",

  fields,
  ui: {
    kind: "collection",
    recordOf: "company",
    scope: "self",
    view: {
      rows: "companies",
      identity: "id",
      title: "name",
      columns: ["name", "role", "type", "country", "currency", "isActive"],
      filters: ["search"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
        appliedPageSize: "pageSizeApplied",
      },
      create: false,
      empty: { title: "get.widget.empty.title", hint: "get.widget.empty.hint" },
      open: resourceViewRef(fields, "companies", companyDetail.GET, {
        urlPathParams: { companyId: { row: "profileCompanyId" } },
      }),
      controls: CompanyListControlsLazy,
    },
  },

  options: { formOptions: { autoSubmit: true, debounceMs: 0 } },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title",
      description: "get.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title",
      description: "get.errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title",
      description: "get.errors.unsavedChanges.description",
    },
  },

  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },

  examples: {
    requests: {
      default: {
        page: 1,
        pageSize: 20,
      },
    },
    responses: {
      default: {
        total: 1,
        pageSizeApplied: 20,
        companies: [
          {
            id: "123e4567-e89b-12d3-a456-426614174000",
            profileCompanyId: "123e4567-e89b-12d3-a456-426614174000",
            name: "Acme GmbH",
            type: CompanyType.B2B,
            role: CompanyMemberRole.OWNER,
            isActive: true,
            country: "DE",
            currency: "EUR",
          },
        ],
      },
    },
  },
});

export type CompanyListGetResponseOutput = typeof GET.types.ResponseOutput;
export type CompanyListGetRequestOutput = typeof GET.types.RequestOutput;

const definitions = {
  GET,
} as const;
export default definitions;
