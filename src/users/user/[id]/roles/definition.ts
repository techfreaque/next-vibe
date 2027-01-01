/**
 * User Role Management API Endpoint Definition
 * Add or remove roles from a specific user (admin only)
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  UserPermissionRole,
  UserPermissionRoleOptions,
  UserRole,
  UserRoleDB,
} from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
  responseField,
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { USER_ROLE_ADD_ALIAS, USER_ROLE_REMOVE_ALIAS } from "../constants";
import { scopedTranslation } from "./i18n";

const UserRoleAddContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.UserRoleAddContainer })),
);
const UserRoleRemoveContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.UserRoleRemoveContainer })),
);

/**
 * Add Role Endpoint Definition (POST)
 */
const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["users", "user", "[id]", "roles"],
  aliases: [USER_ROLE_ADD_ALIAS] as const,
  title: "roles.post.title" as const,
  titleShort: "roles.post.titleShort" as const,
  description: "roles.post.description" as const,
  icon: "shield" as const,
  category: "account",
  subCategory: "manageUsers",
  tags: ["category" as const],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF] as const,

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        // The admin user detail lists roles: refresh it
        const [{ apiClient }, viewDefinition] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../../../view/definition"),
        ]);
        await apiClient.refetchEndpoint(viewDefinition.GET, data.logger, {
          requestData: { userId: data.pathParams.id },
        });
      },
    },
  },

  fields: customWidgetObject({
    render: UserRoleAddContainer,
    usage: { request: "data&urlPathParams", response: true } as const,
    children: {
      // === URL PARAMS ===
      id: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async () =>
          (await import("@/users/list/definition")).default.GET,
        labelField: "email",
        label: "roles.post.id.label" as const,
        description: "roles.post.id.description" as const,
        placeholder: "roles.post.id.placeholder" as const,
        columns: 12,
        schema: z.uuid(),
      }),

      // === REQUEST BODY ===
      role: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "roles.post.role.label" as const,
        description: "roles.post.role.description" as const,
        placeholder: "roles.post.role.placeholder" as const,
        columns: 12,
        options: UserPermissionRoleOptions,
        schema: z.enum(UserRoleDB),
      }),

      submitButton: submitButton(scopedTranslation, {
        label: "roles.post.submit.label" as const,
        inline: true,
        usage: { request: "data" },
      }),

      // === RESPONSE ===
      roleId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "roles.post.response.roleId.content" as const,
        schema: z.string().uuid().describe("Role assignment ID"),
      }),
      userId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "roles.post.response.userId.content" as const,
        schema: z.string().uuid().describe("User ID"),
      }),
      assignedRole: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "roles.post.response.assignedRole.content" as const,
        schema: z.string().describe("Assigned role"),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "roles.post.errors.unauthorized.title" as const,
      description: "roles.post.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "roles.post.errors.validation.title" as const,
      description: "roles.post.errors.validation.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "roles.post.errors.forbidden.title" as const,
      description: "roles.post.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "roles.post.errors.notFound.title" as const,
      description: "roles.post.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "roles.post.errors.conflict.title" as const,
      description: "roles.post.errors.conflict.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "roles.post.errors.network.title" as const,
      description: "roles.post.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "roles.post.errors.unsavedChanges.title" as const,
      description: "roles.post.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "roles.post.errors.server.title" as const,
      description: "roles.post.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "roles.post.errors.unknown.title" as const,
      description: "roles.post.errors.unknown.description" as const,
    },
  },

  successTypes: {
    title: "roles.post.success.title" as const,
    description: "roles.post.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: {
        id: "123e4567-e89b-12d3-a456-426614174000",
      },
      customer: {
        id: "123e4567-e89b-12d3-a456-426614174000",
      },
    },
    requests: {
      default: {
        role: UserPermissionRole.ADMIN,
      },
      customer: {
        role: UserPermissionRole.CUSTOMER,
      },
    },
    responses: {
      default: {
        roleId: "550e8400-e29b-41d4-a716-446655440001",
        userId: "123e4567-e89b-12d3-a456-426614174000",
        assignedRole: UserPermissionRole.ADMIN,
      },
    },
  },
});

/**
 * Remove Role Endpoint Definition (DELETE)
 */
const { DELETE } = createEndpoint({
  scopedTranslation,
  method: Methods.DELETE,
  path: ["users", "user", "[id]", "roles"],
  aliases: [USER_ROLE_REMOVE_ALIAS] as const,
  title: "roles.delete.title",
  titleShort: "roles.delete.titleShort" as const,
  description: "roles.delete.description" as const,
  icon: "shield" as const,
  category: "account",
  subCategory: "manageUsers",
  tags: ["category" as const],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF] as const,

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        // The admin user detail lists roles: refresh it
        const [{ apiClient }, viewDefinition] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../../../view/definition"),
        ]);
        await apiClient.refetchEndpoint(viewDefinition.GET, data.logger, {
          requestData: { userId: data.pathParams.id },
        });
      },
    },
  },

  fields: customWidgetObject({
    render: UserRoleRemoveContainer,
    usage: { request: "data&urlPathParams", response: true } as const,
    children: {
      // === URL PARAMS ===
      id: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async () =>
          (await import("@/users/list/definition")).default.GET,
        labelField: "email",
        label: "roles.delete.id.label" as const,
        description: "roles.delete.id.description" as const,
        placeholder: "roles.delete.id.placeholder" as const,
        columns: 12,
        schema: z.uuid(),
      }),

      // === REQUEST BODY ===
      role: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "roles.delete.role.label" as const,
        description: "roles.delete.role.description" as const,
        placeholder: "roles.delete.role.placeholder" as const,
        columns: 12,
        options: UserPermissionRoleOptions,
        schema: z.enum(UserRoleDB),
      }),

      submitButton: submitButton(scopedTranslation, {
        label: "roles.delete.submit.label" as const,
        inline: true,
        usage: { request: "data" },
      }),

      // === RESPONSE ===
      success: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "roles.delete.response.success.content" as const,
        schema: z.boolean().describe("Whether the role was removed"),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "roles.delete.errors.unauthorized.title" as const,
      description: "roles.delete.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "roles.delete.errors.validation.title" as const,
      description: "roles.delete.errors.validation.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "roles.delete.errors.forbidden.title" as const,
      description: "roles.delete.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "roles.delete.errors.notFound.title" as const,
      description: "roles.delete.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "roles.delete.errors.conflict.title" as const,
      description: "roles.delete.errors.conflict.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "roles.delete.errors.network.title" as const,
      description: "roles.delete.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "roles.delete.errors.unsavedChanges.title" as const,
      description: "roles.delete.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "roles.delete.errors.server.title" as const,
      description: "roles.delete.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "roles.delete.errors.unknown.title" as const,
      description: "roles.delete.errors.unknown.description" as const,
    },
  },

  successTypes: {
    title: "roles.delete.success.title" as const,
    description: "roles.delete.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: {
        id: "123e4567-e89b-12d3-a456-426614174000",
      },
    },
    requests: {
      default: {
        role: UserPermissionRole.ADMIN,
      },
    },
    responses: {
      default: {
        success: true,
      },
    },
  },
});

export type UserRolePostRequestOutput = typeof POST.types.RequestOutput;
export type UserRolePostResponseOutput = typeof POST.types.ResponseOutput;
export type UserRolePostUrlParamsOutput = typeof POST.types.UrlVariablesOutput;

export type UserRoleDeleteRequestOutput = typeof DELETE.types.RequestOutput;
export type UserRoleDeleteResponseOutput = typeof DELETE.types.ResponseOutput;
export type UserRoleDeleteUrlParamsOutput =
  typeof DELETE.types.UrlVariablesOutput;

const definitions = {
  POST,
  DELETE,
} as const;

export default definitions;
