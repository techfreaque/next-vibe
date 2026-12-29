/**
 * Cortex File Version Definition
 * GET one stored version of a cortex file with its diffs: what that change
 * did, and what restoring it would change in the current file.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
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
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { cortexDiffSchema } from "../../_shared/content-diff";
import { resolveCortexIcon } from "../../_shared/roots";
import { CORTEX_REVISION_ALIAS } from "../../constants";
import {
  CortexRevisionOperation,
  CortexRevisionOperationDB,
  CortexRevisionOperationOptions,
  CortexRevisionSource,
  CortexRevisionSourceDB,
  CortexRevisionSourceOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";

const CortexRevisionViewWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexRevisionViewWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "cortex", "revisions", "view"],
  aliases: [CORTEX_REVISION_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  cli: { firstCliArgKey: "revisionId" },

  title: "view.title" as const,
  titleShort: "view.titleShort" as const,
  description: "view.description" as const,
  dynamicTitle: ({ response }) => {
    if (response?.responsePath) {
      return {
        message: "view.dynamicTitle" as const,
        messageParams: { path: response.responsePath },
      };
    }
    return undefined;
  },
  statusBadge: {
    loading: {
      label: "view.status.loading" as const,
      color: "bg-blue-500/10 text-blue-500",
    },
    done: {
      label: "view.status.done" as const,
      color: "bg-green-500/10 text-green-500",
    },
  },
  icon: "history",
  dynamicIcon: ({ response }) => resolveCortexIcon(response?.responsePath),
  category: "cortex",
  tags: ["tags.cortex" as const],
  defaultExpanded: true,

  fields: customWidgetObject({
    render: CortexRevisionViewWidget,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST ===
      revisionId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.revisionId.label" as const,
        description: "fields.revisionId.description" as const,
        columns: 12,
        schema: z.uuid(),
        includeInCacheKey: true,
      }),

      // === RESPONSE ===
      responseRevisionId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.revisionId.content" as const,
        schema: z.uuid(),
      }),
      responsePath: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.path.content" as const,
        schema: z.string(),
        fieldName: "path",
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.createdAt.content" as const,
        schema: dateSchema,
      }),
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
      fileExists: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "response.fileExists.text" as const,
        schema: z.boolean(),
      }),
      isCurrent: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "response.isCurrent.text" as const,
        schema: z.boolean(),
      }),
      size: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.size.content" as const,
        schema: z.number(),
      }),
      // The file right after this change.
      content: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.content.content" as const,
        schema: z.string(),
      }),
      // Before -> after of this change.
      changeDiff: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.changeDiff.content" as const,
        schema: cortexDiffSchema.nullable(),
      }),
      // Current file -> this version: exactly what cortex-restore applies.
      currentDiff: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.currentDiff.content" as const,
        schema: cortexDiffSchema.nullable(),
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
    title: "view.success.title" as const,
    description: "view.success.description" as const,
  },

  examples: {
    requests: {
      default: { revisionId: "4f9c2b1e-7a3d-4c8e-9b2a-1d5e6f7a8b9c" },
    },
    responses: {
      default: {
        responseRevisionId: "4f9c2b1e-7a3d-4c8e-9b2a-1d5e6f7a8b9c",
        responsePath: "/memories/identity/name.md",
        createdAt: "2026-04-17T14:58:00Z",
        source: CortexRevisionSource.AI,
        operation: CortexRevisionOperation.EDIT,
        path: "/memories/identity/name.md",
        previousPath: null,
        fileExists: true,
        isCurrent: false,
        size: 41,
        content: "Name: Alex\nRole: designer\n",
        changeDiff: {
          added: 1,
          removed: 1,
          truncated: false,
          hunks: [
            {
              oldStart: 1,
              oldLines: 1,
              newStart: 1,
              newLines: 1,
              lines: ["-Name: Sam", "+Name: Alex"],
            },
          ],
        },
        currentDiff: {
          added: 1,
          removed: 1,
          truncated: false,
          hunks: [
            {
              oldStart: 2,
              oldLines: 1,
              newStart: 2,
              newLines: 1,
              lines: ["-Role: developer", "+Role: designer"],
            },
          ],
        },
      },
    },
  },
});

export type CortexRevisionViewResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET };
export default definitions;
