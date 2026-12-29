/**
 * Cortex Changes Definition
 * GET what was changed lately, one entry per request: everything the assistant
 * did for one message of the user. ../undo takes one back.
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
import { z } from "zod";

import { CORTEX_CHANGES_ALIAS } from "../../constants";
import {
  CortexRevisionOperation,
  CortexRevisionOperationDB,
  CortexRevisionOperationOptions,
  CortexRevisionSource,
  CortexRevisionSourceDB,
  CortexRevisionSourceOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";

const CortexChangesWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexChangesWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "cortex", "revisions", "changes"],
  aliases: [CORTEX_CHANGES_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,

  title: "changes.title" as const,
  titleShort: "changes.titleShort" as const,
  description: "changes.description" as const,
  statusBadge: {
    loading: {
      label: "changes.status.loading" as const,
      color: "bg-blue-500/10 text-blue-500",
    },
    done: {
      label: "changes.status.done" as const,
      color: "bg-green-500/10 text-green-500",
    },
  },
  icon: "history",
  category: "cortex",
  tags: ["tags.cortex" as const],
  defaultExpanded: true,

  fields: customWidgetObject({
    render: CortexChangesWidget,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST ===
      changeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.onlyChange.label" as const,
        description: "fields.onlyChange.description" as const,
        columns: 12,
        schema: z.uuid().optional(),
        includeInCacheKey: true,
      }),
      limit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.limit.label" as const,
        description: "fields.limit.description" as const,
        columns: 12,
        schema: z.coerce.number().int().min(1).max(50).optional().default(10),
        includeInCacheKey: true,
      }),

      // === RESPONSE ===
      changes: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          columns: 12,
          usage: { response: true },
          children: {
            changeId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.changeId.content" as const,
              schema: z.uuid(),
            }),
            changedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.createdAt.content" as const,
              schema: dateSchema,
            }),
            source: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              enumOptions: CortexRevisionSourceOptions,
              schema: z.enum(CortexRevisionSourceDB).nullable(),
            }),
            chatTitle: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.chatTitle.content" as const,
              schema: z.string().nullable(),
            }),
            taskName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.taskName.content" as const,
              schema: z.string().nullable(),
            }),
            fileCount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.fileCount.content" as const,
              schema: z.number(),
            }),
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
                  previousPath: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "response.previousPath.content" as const,
                    schema: z.string().nullable(),
                  }),
                  operation: responseField(scopedTranslation, {
                    type: WidgetType.BADGE,
                    enumOptions: CortexRevisionOperationOptions,
                    schema: z.enum(CortexRevisionOperationDB),
                  }),
                  revisionId: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "response.revisionId.content" as const,
                    schema: z.uuid(),
                  }),
                },
              }),
            }),
          },
        }),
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
    title: "changes.success.title" as const,
    description: "changes.success.description" as const,
  },

  examples: {
    requests: { default: { limit: 10 } },
    responses: {
      default: {
        changes: [
          {
            changeId: "4f9c2b1e-7a3d-4c8e-9b2a-1d5e6f7a8b9c",
            changedAt: "2026-12-27T15:05:00Z",
            source: CortexRevisionSource.AI,
            chatTitle: "Trip to Lisbon",
            taskName: null,
            fileCount: 2,
            files: [
              {
                path: "/documents/lisbon/plan.md",
                previousPath: null,
                operation: CortexRevisionOperation.EDIT,
                revisionId: "9d2e4f6a-1b3c-4d5e-8f7a-2b4c6d8e0f1a",
              },
              {
                path: "/documents/lisbon/old-plan.md",
                previousPath: null,
                operation: CortexRevisionOperation.DELETE,
                revisionId: "4f9c2b1e-7a3d-4c8e-9b2a-1d5e6f7a8b9d",
              },
            ],
          },
        ],
      },
    },
  },
});

export type CortexChangesResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET };
export default definitions;
