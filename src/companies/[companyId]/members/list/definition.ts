/**
 * Company Members List API Route Definition
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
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
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { CompanyMemberRole, CompanyMemberRoleOptions } from "../../../enum";
import memberDetail from "../[memberId]/definition";
import removeMember from "../[memberId]/remove/definition";
import changeRole from "../[memberId]/update-role/definition";
import { COMPANY_MEMBERS_LIST_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const MembersListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MembersListWidget })),
);

const MembersListControlsLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MembersListControls })),
);

const fields = customWidgetObject({
  usage: { request: "data&urlPathParams", response: true },
  render: MembersListWidgetLazy,
  children: {
    companyId: requestUrlPathParamsField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "get.companyId.label",
      description: "get.companyId.description",
      hidden: true,
      schema: z.uuid(),
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),

    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "get.search",
      placeholder: "get.search",
      schema: z.string().trim().max(120).optional(),
    }),
    userId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.UUID,
      hidden: true,
      schema: z.uuid().optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      schema: z.number().int().min(1).optional(),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      schema: z.number().int().min(1).max(100).optional(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number(),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number(),
    }),
    members: responseArrayField(scopedTranslation, {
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
          companyId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.uuid(),
          }),
          userId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.userId",
            hidden: true,
            schema: z.uuid(),
          }),
          email: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.email",
            schema: z.string().nullable(),
          }),
          name: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.name",
            schema: z.string().nullable(),
          }),
          role: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "get.response.role",
            enumOptions: CompanyMemberRoleOptions,
            schema: z.enum(CompanyMemberRole),
          }),
          isActive: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.isActive",
            schema: z.boolean(),
          }),
          joinedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.joinedAt",
            fieldType: FieldDataType.DATE,
            schema: z.coerce.date(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["companies", "[companyId]", "members", "list"],
  aliases: [COMPANY_MEMBERS_LIST_ALIAS] as const,
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  category: "companies",
  subCategory: "Company Members",
  tags: ["tags.companies", "tags.members", "tags.list"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  icon: "users",

  fields,
  ui: {
    kind: "collection",
    recordOf: "company-member",
    scope: "company",
    view: {
      rows: "members",
      identity: "id",
      title: "name",
      presentation: { priority: ["role", "isActive", "email", "joinedAt"] },
      columns: ["name", "email", "role", "joinedAt", "isActive"],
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
      open: resourceViewRef(fields, "members", memberDetail.GET, {
        urlPathParams: { companyId: "companyId", memberId: "id" },
      }),
      actions: [
        resourceViewRef(
          fields,
          "members",
          changeRole.PATCH,
          {
            urlPathParams: { companyId: "companyId", memberId: "id" },
          },
          { ask: ["role"], openForm: true },
        ),
        resourceViewRef(
          fields,
          "members",
          removeMember.POST,
          {
            urlPathParams: { companyId: "companyId", memberId: "id" },
          },
          { openForm: true },
        ),
      ],
      controls: MembersListControlsLazy,
    },
  },

  options: { formOptions: { persistForm: false } },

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
    requests: { default: {} },
    urlPathParams: {
      default: {
        companyId: "123e4567-e89b-12d3-a456-426614174000",
      },
    },
    responses: {
      default: {
        total: 1,
        pageSizeApplied: 1,
        members: [
          {
            id: "456e7890-e89b-12d3-a456-426614174001",
            companyId: "123e4567-e89b-12d3-a456-426614174000",
            userId: "789e0123-e89b-12d3-a456-426614174002",
            email: "owner@example.com",
            name: "Jane Owner",
            role: CompanyMemberRole.OWNER,
            isActive: true,
            joinedAt: new Date("2024-01-01T00:00:00.000Z"),
          },
        ],
      },
    },
  },
});

export type MembersListGetRequestOutput = typeof GET.types.RequestOutput;
export type MembersListGetResponseOutput = typeof GET.types.ResponseOutput;

const definitions = {
  GET,
} as const;
export default definitions;
