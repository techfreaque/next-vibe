/**
 * Company Member Record API Route Definition
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { CompanyMemberRole, CompanyMemberRoleOptions } from "../../../enum";
import { scopedTranslation } from "../list/i18n";

const MemberRecordWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MemberRecordWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["companies", "[companyId]", "members", "[memberId]"],
  aliases: ["company-member"],
  title: "record.title",
  titleShort: "record.title",
  description: "record.description",
  category: "companies",
  subCategory: "Company Members",
  tags: ["tags.companies", "tags.members", "tags.list"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  icon: "user",
  ui: { kind: "record", recordOf: "company-member", scope: "company" },

  fields: customWidgetObject({
    usage: { request: "urlPathParams", response: true },
    render: MemberRecordWidgetLazy,
    children: {
      companyId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "get.companyId.label",
        hidden: true,
        schema: z.uuid(),
      }),
      memberId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "get.response.id",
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
      joinedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.joinedAt",
        fieldType: FieldDataType.DATE,
        schema: z.coerce.date(),
      }),
    },
  }),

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
      title: "record.notFound",
      description: "record.notFound",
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
    urlPathParams: {
      default: {
        companyId: "123e4567-e89b-12d3-a456-426614174000",
        memberId: "456e7890-e89b-12d3-a456-426614174001",
      },
    },
    responses: {
      default: {
        email: "owner@example.com",
        name: "Jane Owner",
        role: CompanyMemberRole.OWNER,
        joinedAt: new Date("2024-01-01T00:00:00.000Z"),
      },
    },
  },
});

export type MemberGetResponseOutput = typeof GET.types.ResponseOutput;

const definitions = {
  GET,
} as const;
export default definitions;
