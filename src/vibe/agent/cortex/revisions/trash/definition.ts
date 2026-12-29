/**
 * Cortex Trash Definition
 * GET the deleted files (cortex-restore puts one back) and DELETE them for
 * good, which only the user in person can do.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { z } from "zod";

import { CORTEX_TRASH_ALIAS, CORTEX_TRASH_DELETE_ALIAS } from "../../constants";
import {
  CortexRevisionSource,
  CortexRevisionSourceDB,
  CortexRevisionSourceOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";

const CortexTrashWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexTrashWidget })),
);

const CortexTrashDeleteWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexTrashDeleteWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "cortex", "revisions", "trash"],
  aliases: [CORTEX_TRASH_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,

  title: "trash.title" as const,
  titleShort: "trash.titleShort" as const,
  description: "trash.description" as const,
  statusBadge: {
    loading: {
      label: "trash.status.loading" as const,
      color: "bg-blue-500/10 text-blue-500",
    },
    done: {
      label: "trash.status.done" as const,
      color: "bg-green-500/10 text-green-500",
    },
  },
  icon: "trash",
  category: "cortex",
  tags: ["tags.cortex" as const],
  defaultExpanded: true,

  fields: customWidgetObject({
    render: CortexTrashWidget,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST ===
      limit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.limit.label" as const,
        description: "fields.limit.description" as const,
        columns: 12,
        schema: z.coerce.number().int().min(1).max(200).optional().default(50),
        includeInCacheKey: true,
      }),

      // === RESPONSE ===
      files: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          columns: 12,
          usage: { response: true },
          children: {
            path: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.path.content" as const,
              schema: z.string(),
            }),
            title: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.title.content" as const,
              schema: z.string().optional(),
            }),
            // Restore it with cortex-restore and beforeChange true.
            revisionId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.revisionId.content" as const,
              schema: z.uuid(),
            }),
            deletedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.deletedAt.content" as const,
              schema: dateSchema,
            }),
            source: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              enumOptions: CortexRevisionSourceOptions,
              schema: z.enum(CortexRevisionSourceDB).nullable(),
            }),
            size: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.size.content" as const,
              schema: z.number(),
            }),
          },
        }),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "response.deletedTotal.text" as const,
        schema: z.number(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title" as const,
      description: "errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "trash.success.title" as const,
    description: "trash.success.description" as const,
  },

  examples: {
    requests: { default: { limit: 50 } },
    responses: {
      default: {
        files: [
          {
            path: "/documents/lisbon/old-plan.md",
            revisionId: "9d2e4f6a-1b3c-4d5e-8f7a-2b4c6d8e0f1a",
            deletedAt: "2026-12-27T15:05:00Z",
            source: CortexRevisionSource.AI,
            size: 812,
          },
        ],
        total: 1,
      },
    },
  },
});

const { DELETE } = createEndpoint({
  scopedTranslation,
  method: Methods.DELETE,
  path: ["vibe", "agent", "cortex", "revisions", "trash"],
  aliases: [CORTEX_TRASH_DELETE_ALIAS] as const,
  allowedRoles: [
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
  ] as const,

  title: "trashDelete.title" as const,
  titleShort: "trashDelete.titleShort" as const,
  description: "trashDelete.description" as const,
  statusBadge: {
    loading: {
      label: "trashDelete.status.loading" as const,
      color: "bg-red-500/10 text-red-500",
    },
    done: {
      label: "trashDelete.status.done" as const,
      color: "bg-green-500/10 text-green-500",
    },
  },
  icon: "trash",
  category: "cortex",
  tags: ["tags.cortex" as const],
  defaultExpanded: false,

  options: {
    mutationOptions: {
      // Every open view of the files, their history and the trash is stale.
      onSuccess: async (data) => {
        const [historyDef, changesDef] = await Promise.all([
          import("../definition"),
          import("../changes/definition"),
        ]);
        await Promise.all([
          apiClient.refetchEndpointVariants(GET, data.logger),
          apiClient.refetchEndpointVariants(
            historyDef.default.GET,
            data.logger,
          ),
          apiClient.refetchEndpointVariants(
            changesDef.default.GET,
            data.logger,
          ),
        ]);
      },
    },
  },

  fields: customWidgetObject({
    render: CortexTrashDeleteWidget,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST ===
      revisionId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.revisionId.label" as const,
        description: "fields.revisionId.description" as const,
        columns: 12,
        schema: z.uuid().optional(),
      }),
      everything: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.everything.label" as const,
        description: "fields.everything.description" as const,
        columns: 12,
        schema: z.boolean().optional(),
      }),

      // === RESPONSE ===
      erased: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "response.erased.text" as const,
        schema: z.number(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title" as const,
      description: "errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "trashDelete.success.title" as const,
    description: "trashDelete.success.description" as const,
  },

  examples: {
    requests: {
      default: { revisionId: "9d2e4f6a-1b3c-4d5e-8f7a-2b4c6d8e0f1a" },
    },
    responses: { default: { erased: 1 } },
  },
});

export type CortexTrashListResponseOutput = typeof GET.types.ResponseOutput;
export type CortexTrashEmptyResponseOutput = typeof DELETE.types.ResponseOutput;

const definitions = { GET, DELETE };
export default definitions;
