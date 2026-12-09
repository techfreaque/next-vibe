import {
  dateSchema,
  iconNullishSchema,
} from "next-vibe/core/definition/common.schema";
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
  backButton,
  requestField,
  requestUrlPathParamsField,
  responseField,
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const FolderRenameContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.FolderRenameContainer })),
);

/**
 * Rename Folder Endpoint (PATCH)
 * Widget variant for the rename dialog - name + icon fields
 */
const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: [
    "vibe",
    "agent",
    "chat",
    "folders",
    "subfolders",
    "[subFolderId]",
    "rename",
  ],
  aliases: ["folder-rename"] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  // Incognito folders live in browser storage only (route-client.ts); the
  // URL carries just the id, so the local store decides. Guests have no
  // server folders and always use the client route.
  allowedClientRoles: [UserRole.PUBLIC] as const,
  useClientRoute: async ({ urlPathParams, logger }) => {
    const { isIncognitoFolderId } = await import("../repository-client");
    return isIncognitoFolderId(urlPathParams.subFolderId, logger);
  },

  title: "patch.title" as const,
  titleShort: "patch.titleShort" as const,
  description: "patch.description" as const,

  tags: ["tags.folders" as const],
  icon: "folder-pen" as const,
  category: "ai",
  subCategory: "chatOrganization",

  fields: customWidgetObject({
    render: FolderRenameContainer,
    usage: { request: "data&urlPathParams", response: true } as const,
    children: {
      subFolderId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "patch.id.label" as const,
        description: "patch.id.description" as const,
        schema: z.uuid(),
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "patch.name.label" as const,
        description: "patch.name.description" as const,
        columns: 12,
        schema: z.string().min(1).max(255).optional(),
      }),
      icon: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "patch.icon.label" as const,
        description: "patch.icon.description" as const,
        columns: 6,
        schema: iconNullishSchema,
      }),
      folderId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "patch.response.folder.id.content" as const,
        schema: z.uuid(),
      }),
      updatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "patch.response.folder.updatedAt.content" as const,
        schema: dateSchema,
      }),

      // === BUTTONS ===
      backButton: backButton(scopedTranslation, {
        label: "patch.backButton.label" as const,
        icon: "arrow-left",
        variant: "outline",
        usage: { request: "data&urlPathParams" },
      }),
      submitButton: submitButton(scopedTranslation, {
        label: "patch.submitButton.label" as const,
        loadingText: "patch.submitButton.loadingText" as const,
        icon: "folder-pen",
        variant: "primary",
        className: "w-full",
        usage: { request: "data&urlPathParams" },
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "patch.errors.validation.title",
      description: "patch.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "patch.errors.unauthorized.title",
      description: "patch.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "patch.errors.forbidden.title",
      description: "patch.errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "patch.errors.notFound.title",
      description: "patch.errors.notFound.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "patch.errors.server.title",
      description: "patch.errors.server.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "patch.errors.network.title",
      description: "patch.errors.network.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "patch.errors.unknown.title",
      description: "patch.errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "patch.errors.unsavedChanges.title",
      description: "patch.errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "patch.errors.conflict.title",
      description: "patch.errors.conflict.description",
    },
  },

  successTypes: {
    title: "patch.success.title",
    description: "patch.success.description",
  },

  examples: {
    urlPathParams: {
      default: { subFolderId: "123e4567-e89b-12d3-a456-426614174000" },
    },
    requests: { default: { name: "Personal", icon: "folder-heart" } },
    responses: {
      default: {
        folderId: "123e4567-e89b-12d3-a456-426614174000",
        updatedAt: "2024-01-15T10:00:00.000Z",
      },
    },
  },
});

export type FolderRenameRequestInput = typeof PATCH.types.RequestInput;
export type FolderRenameRequestOutput = typeof PATCH.types.RequestOutput;
export type FolderRenameResponseOutput = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
