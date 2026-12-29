/**
 * Cortex File History Definition
 * GET the stored versions of one cortex file (revisions: ../revert/revisions.ts).
 * View one: ./view, bring one back: ./restore.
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

import { resolveCortexIcon, shownPath } from "../_shared/roots";
import { CORTEX_HISTORY_ALIAS } from "../constants";
import { firstChangeSchema } from "./constants";
import {
  CortexRevisionOperation,
  CortexRevisionOperationDB,
  CortexRevisionOperationOptions,
  CortexRevisionSource,
  CortexRevisionSourceDB,
  CortexRevisionSourceOptions,
} from "./enum";
import { scopedTranslation } from "./i18n";

const CortexHistoryWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexHistoryWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "cortex", "revisions"],
  aliases: [CORTEX_HISTORY_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  cli: { firstCliArgKey: "path" },

  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  dynamicTitle: ({ request }) => {
    if (request?.path) {
      return {
        message: "list.dynamicTitle" as const,
        messageParams: { path: shownPath(request.path) },
      };
    }
    return undefined;
  },
  statusBadge: {
    loading: {
      label: "list.status.loading" as const,
      color: "bg-blue-500/10 text-blue-500",
    },
    done: {
      label: "list.status.done" as const,
      color: "bg-green-500/10 text-green-500",
    },
  },
  icon: "history",
  dynamicIcon: ({ request }) => resolveCortexIcon(request?.path),
  category: "cortex",
  tags: ["tags.cortex" as const],
  defaultExpanded: true,

  fields: customWidgetObject({
    render: CortexHistoryWidget,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST ===
      path: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.path.label" as const,
        description: "fields.path.description" as const,
        placeholder: "fields.path.placeholder" as const,
        columns: 12,
        schema: z.string().min(1),
        // One history per file: pushed history views never share a cache entry.
        includeInCacheKey: true,
      }),

      // === RESPONSE ===
      responsePath: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.path.content" as const,
        schema: z.string(),
        fieldName: "path",
      }),
      fileExists: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "response.fileExists.text" as const,
        schema: z.boolean(),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "response.total.text" as const,
        schema: z.number(),
      }),
      revisions: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          columns: 12,
          usage: { response: true },
          children: {
            revisionId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.revisionId.content" as const,
              schema: z.uuid(),
            }),
            createdAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.createdAt.content" as const,
              schema: dateSchema,
            }),
            // Null on revisions stored before sources were recorded.
            source: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              enumOptions: CortexRevisionSourceOptions,
              schema: z.enum(CortexRevisionSourceDB).nullable(),
            }),
            operation: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              enumOptions: CortexRevisionOperationOptions,
              schema: z.enum(CortexRevisionOperationDB).nullable(),
            }),
            // Where the file was after this change, and before it if it moved.
            path: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.path.content" as const,
              schema: z.string(),
            }),
            previousPath: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.previousPath.content" as const,
              schema: z.string().nullable(),
            }),
            // Null when the version is too big to count lines in a list.
            added: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.added.content" as const,
              schema: z.number().nullable(),
            }),
            removed: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.removed.content" as const,
              schema: z.number().nullable(),
            }),
            // Null when nothing in the text changed, or it is too big.
            firstChange: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.firstChange.content" as const,
              schema: firstChangeSchema.nullable(),
            }),
            size: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.size.content" as const,
              schema: z.number(),
            }),
            isCurrent: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "response.isCurrent.text" as const,
              schema: z.boolean(),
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
    title: "list.success.title" as const,
    description: "list.success.description" as const,
  },

  examples: {
    requests: {
      default: { path: "/memories/identity/name.md" },
    },
    responses: {
      default: {
        responsePath: "/memories/identity/name.md",
        fileExists: true,
        total: 2,
        revisions: [
          {
            revisionId: "9d2e4f6a-1b3c-4d5e-8f7a-2b4c6d8e0f1a",
            createdAt: "2026-04-17T15:05:00Z",
            source: CortexRevisionSource.USER,
            operation: CortexRevisionOperation.RESTORE,
            path: "/memories/identity/name.md",
            previousPath: null,
            added: 1,
            removed: 1,
            firstChange: { text: "Marta", removed: false },
            size: 42,
            isCurrent: true,
          },
          {
            revisionId: "4f9c2b1e-7a3d-4c8e-9b2a-1d5e6f7a8b9c",
            createdAt: "2026-04-17T14:58:00Z",
            source: CortexRevisionSource.AI,
            operation: CortexRevisionOperation.EDIT,
            path: "/memories/identity/name.md",
            previousPath: null,
            added: 1,
            removed: 1,
            firstChange: { text: "Ms Lindner", removed: false },
            size: 41,
            isCurrent: false,
          },
        ],
      },
      empty: {
        responsePath: "/memories/identity/name.md",
        fileExists: true,
        total: 0,
        revisions: [],
      },
    },
  },
});

export type CortexRevisionsListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET };
export default definitions;
