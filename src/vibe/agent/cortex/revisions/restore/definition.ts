/**
 * Cortex Restore Version Definition
 * POST that writes a stored version of a cortex file back as its current
 * content. The restore is itself recorded as a version, so it is undoable.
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
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { z } from "zod";

import { cortexDiffSchema } from "../../_shared/content-diff";
import { resolveCortexIcon } from "../../_shared/roots";
import { CORTEX_RESTORE_ALIAS } from "../../constants";
import { scopedTranslation } from "../i18n";

const CortexRestoreWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexRestoreWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "revisions", "restore"],
  aliases: [CORTEX_RESTORE_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  cli: { firstCliArgKey: "revisionId" },

  title: "restore.title" as const,
  titleShort: "restore.titleShort" as const,
  description: "restore.description" as const,
  dynamicTitle: ({ response }) => {
    if (response?.responsePath) {
      return {
        message: "restore.dynamicTitle" as const,
        messageParams: { path: response.responsePath },
      };
    }
    return undefined;
  },
  statusBadge: {
    loading: {
      label: "restore.status.loading" as const,
      color: "bg-amber-500/10 text-amber-500",
    },
    done: {
      label: "restore.status.done" as const,
      color: "bg-green-500/10 text-green-500",
    },
  },
  icon: "rotate-ccw",
  dynamicIcon: ({ response }) => resolveCortexIcon(response?.responsePath),
  resultFiles: ({ response: { responsePath: path } }) => [
    path ? { path } : undefined,
  ],
  category: "cortex",
  tags: ["tags.cortex" as const],
  defaultExpanded: false,

  options: {
    mutationOptions: {
      // The history, every opened version and the file view now show stale
      // "current" state: refetch them all.
      onSuccess: async (data) => {
        const [historyDef, viewDef, readDef, trashDef] = await Promise.all([
          import("../definition"),
          import("../view/definition"),
          import("../../read/definition"),
          import("../trash/definition"),
        ]);
        await Promise.all([
          apiClient.refetchEndpointVariants(
            historyDef.default.GET,
            data.logger,
          ),
          apiClient.refetchEndpointVariants(viewDef.default.GET, data.logger),
          apiClient.refetchEndpointVariants(readDef.default.GET, data.logger),
          apiClient.refetchEndpointVariants(trashDef.default.GET, data.logger),
        ]);
      },
    },
  },

  fields: customWidgetObject({
    render: CortexRestoreWidget,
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
      }),
      beforeChange: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.beforeChange.label" as const,
        description: "fields.beforeChange.description" as const,
        columns: 12,
        schema: z.boolean().optional().default(false),
      }),

      // === RESPONSE ===
      responsePath: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.path.content" as const,
        schema: z.string(),
        fieldName: "path",
      }),
      changed: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "response.changed.text" as const,
        schema: z.boolean(),
      }),
      size: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.size.content" as const,
        schema: z.number(),
      }),
      updatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.updatedAt.content" as const,
        schema: dateSchema,
      }),
      // The restore is itself a version: restore this id with beforeChange
      // true (or cortex-revert it) to undo the restore.
      newRevisionId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.newRevisionId.content" as const,
        schema: z.uuid().nullable(),
      }),
      diff: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.changeDiff.content" as const,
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
    title: "restore.success.title" as const,
    description: "restore.success.description" as const,
  },

  examples: {
    requests: {
      default: { revisionId: "4f9c2b1e-7a3d-4c8e-9b2a-1d5e6f7a8b9c" },
      beforeChange: {
        revisionId: "4f9c2b1e-7a3d-4c8e-9b2a-1d5e6f7a8b9c",
        beforeChange: true,
      },
    },
    responses: {
      default: {
        responsePath: "/memories/identity/name.md",
        changed: true,
        size: 41,
        updatedAt: "2026-04-17T15:05:00Z",
        newRevisionId: "9d2e4f6a-1b3c-4d5e-8f7a-2b4c6d8e0f1a",
        diff: {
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
      alreadyCurrent: {
        responsePath: "/memories/identity/name.md",
        changed: false,
        size: 41,
        updatedAt: "2026-04-17T15:05:00Z",
        newRevisionId: null,
        diff: null,
      },
    },
  },
});

export type CortexRestoreResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
