/**
 * Chat Folders API Definition
 * Defines endpoints for listing folders
 */

import {
  dateSchema,
  iconSchema,
} from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import {
  UserPermissionRoleOptions,
  UserRole,
  UserRoleDB,
} from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestUrlPathParamsField,
  responseArrayField,
  responseArrayOptionalField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { standardKindSchema } from "../standard-name";
import { scopedTranslation } from "./i18n";

const FoldersListContainer = lazyWidget(() =>
  import("./widget/widget").then((m) => ({ default: m.FoldersListContainer })),
);

/**
 * Get Folders List Endpoint (GET)
 * Retrieves all folders for the current user in hierarchical structure
 *
 * Note: PUBLIC role is allowed for anonymous users to access incognito folders
 * The repository layer filters results based on authentication status
 */
const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "chat", "folders", "[rootFolderId]"],
  aliases: ["folders-list", "folders"] as const,
  allowedRoles: [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN] as const,

  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,

  tags: ["tags.folders" as const],
  icon: "folder" as const,
  category: "ai",
  subCategory: "chatOrganization",

  fields: customWidgetObject({
    render: FoldersListContainer,
    noFormElement: true,
    usage: { response: true, request: "urlPathParams" } as const,
    children: {
      // === REQUEST URL PATH PARAMS ===
      rootFolderId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "get.rootFolderId.label" as const,
        description: "get.rootFolderId.description" as const,
        columns: 12,
        options: [
          {
            value: DefaultFolderId.PRIVATE,
            label: "config.folders.private" as const,
          },
          {
            value: DefaultFolderId.SHARED,
            label: "config.folders.shared" as const,
          },
          {
            value: DefaultFolderId.PUBLIC,
            label: "config.folders.public" as const,
          },
          {
            value: DefaultFolderId.BACKGROUND,
            label: "config.folders.background" as const,
          },
          {
            value: DefaultFolderId.INCOGNITO,
            label: "config.folders.incognito" as const,
          },
          {
            value: DefaultFolderId.REMOTE,
            label: "config.folders.remote" as const,
          },
        ],
        schema: z
          .enum([
            DefaultFolderId.PRIVATE,
            DefaultFolderId.SHARED,
            DefaultFolderId.PUBLIC,
            DefaultFolderId.BACKGROUND,
            DefaultFolderId.INCOGNITO,
            DefaultFolderId.REMOTE,
          ])
          .describe(
            "Root folder to filter folders (incognito routed to route-client.ts via useClientRoute)",
          ),
      }),

      // === RESPONSE ===
      // Root folder permissions - computed server-side for the requested root folder
      rootFolderPermissions: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "get.response.rootFolderPermissions.title" as const,
        description: "get.response.rootFolderPermissions.description" as const,
        layoutType: LayoutType.GRID,
        columns: 2,
        usage: { response: true },
        children: {
          canCreateThread: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            content:
              "get.response.rootFolderPermissions.canCreateThread.content" as const,
            schema: z
              .boolean()
              .describe(
                "Whether the current user can create threads in the root folder",
              ),
          }),
          canCreateFolder: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            content:
              "get.response.rootFolderPermissions.canCreateFolder.content" as const,
            schema: z
              .boolean()
              .describe(
                "Whether the current user can create folders in the root folder",
              ),
          }),
        },
      }),
      folders: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.folders.folder.id.content" as const,
              schema: z.uuid(),
            }),
            userId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.folders.folder.userId.content" as const,
              schema: z.uuid().nullable(),
            }),
            rootFolderId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              content:
                "get.response.folders.folder.rootFolderId.content" as const,
              schema: z.enum(DefaultFolderId),
            }),
            name: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.folders.folder.name.content" as const,
              schema: z.string(),
            }),
            standardKind: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              label: "get.response.folders.folder.name.content",
              schema: standardKindSchema.nullish(),
            }),
            icon: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.folders.folder.icon.content" as const,
              // Runtime: accepts any string (emoji, IconKey), Type: IconKey | null
              schema: iconSchema.nullable(),
            }),
            color: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.folders.folder.color.content" as const,
              schema: z.string().nullable(),
            }),
            parentId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.folders.folder.parentId.content" as const,
              schema: z.uuid().nullable(),
            }),
            expanded: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.folders.folder.expanded.content" as const,
              schema: z.boolean(),
            }),
            sortOrder: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.folders.folder.sortOrder.content" as const,
              schema: z.coerce.number(),
            }),
            rolesView: responseArrayOptionalField(scopedTranslation, {
              type: WidgetType.CONTAINER,
              child: responseField(scopedTranslation, {
                type: WidgetType.BADGE,
                enumOptions: UserPermissionRoleOptions,
                schema: z.enum(UserRoleDB),
              }),
            }),
            rolesManage: responseArrayOptionalField(scopedTranslation, {
              type: WidgetType.CONTAINER,
              child: responseField(scopedTranslation, {
                type: WidgetType.BADGE,
                enumOptions: UserPermissionRoleOptions,
                schema: z.enum(UserRoleDB),
              }),
            }),
            rolesCreateThread: responseArrayOptionalField(scopedTranslation, {
              type: WidgetType.CONTAINER,
              child: responseField(scopedTranslation, {
                type: WidgetType.BADGE,
                enumOptions: UserPermissionRoleOptions,
                schema: z.enum(UserRoleDB),
              }),
            }),
            rolesPost: responseArrayOptionalField(scopedTranslation, {
              type: WidgetType.CONTAINER,
              child: responseField(scopedTranslation, {
                type: WidgetType.BADGE,
                enumOptions: UserPermissionRoleOptions,
                schema: z.enum(UserRoleDB),
              }),
            }),
            rolesModerate: responseArrayOptionalField(scopedTranslation, {
              type: WidgetType.CONTAINER,
              child: responseField(scopedTranslation, {
                type: WidgetType.BADGE,
                enumOptions: UserPermissionRoleOptions,
                schema: z.enum(UserRoleDB),
              }),
            }),
            rolesAdmin: responseArrayOptionalField(scopedTranslation, {
              type: WidgetType.CONTAINER,
              child: responseField(scopedTranslation, {
                type: WidgetType.BADGE,
                enumOptions: UserPermissionRoleOptions,
                schema: z.enum(UserRoleDB),
              }),
            }),
            // Permission flags - computed server-side based on user's roles
            canManage: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.folders.folder.canManage.content" as const,
              schema: z
                .boolean()
                .describe(
                  "Whether the current user can manage (edit/rename) this folder and create subfolders",
                ),
            }),
            canCreateThread: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              content:
                "get.response.folders.folder.canCreateThread.content" as const,
              schema: z
                .boolean()
                .describe(
                  "Whether the current user can create threads in this folder",
                ),
            }),
            canModerate: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              content:
                "get.response.folders.folder.canModerate.content" as const,
              schema: z
                .boolean()
                .describe(
                  "Whether the current user can moderate/hide content in this folder",
                ),
            }),
            canDelete: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.folders.folder.canDelete.content" as const,
              schema: z
                .boolean()
                .describe("Whether the current user can delete this folder"),
            }),
            canManagePermissions: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              content:
                "get.response.folders.folder.canManagePermissions.content" as const,
              schema: z
                .boolean()
                .describe(
                  "Whether the current user can manage permissions for this folder",
                ),
            }),
            createdAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.folders.folder.createdAt.content" as const,
              schema: dateSchema,
            }),
            updatedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.folders.folder.updatedAt.content" as const,
              schema: dateSchema,
            }),
          },
        }),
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
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title",
      description: "get.errors.server.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title",
      description: "get.errors.network.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title",
      description: "get.errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
    },
  },

  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },

  useClientRoute: ({ urlPathParams }) =>
    urlPathParams.rootFolderId === DefaultFolderId.INCOGNITO,

  examples: {
    urlPathParams: {
      default: {
        rootFolderId: DefaultFolderId.PRIVATE,
      },
    },
    responses: {
      default: {
        rootFolderPermissions: {
          canCreateThread: true,
          canCreateFolder: true,
        },
        folders: [],
      },
    },
  },
});

// Extract types
export type FolderListRequestInput = typeof GET.types.RequestInput;
export type FolderListRequestOutput = typeof GET.types.RequestOutput;
export type FolderListUrlVariablesOutput = typeof GET.types.UrlVariablesOutput;
export type FolderListResponseInput = typeof GET.types.ResponseInput;
export type FolderListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
