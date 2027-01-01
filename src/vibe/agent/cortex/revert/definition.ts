/**
 * Cortex Revert Definition
 * POST endpoint that undoes one cortex-edit / cortex-write by restoring the
 * file to the version before that change (revisions: ./revisions.ts).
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

import { cortexDiffSchema } from "../_shared/content-diff";
import { resolveCortexIcon } from "../_shared/roots";
import { CORTEX_REVERT_ALIAS } from "../constants";
import { scopedTranslation } from "./i18n";

const CortexRevertWidget = lazyWidget(() =>
  import("./widget/widget").then((m) => ({ default: m.CortexRevertWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "revert"],
  aliases: [CORTEX_REVERT_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,

  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  dynamicTitle: ({ response }) => {
    if (response?.responsePath) {
      return {
        message: "post.dynamicTitle" as const,
        messageParams: { path: response.responsePath },
      };
    }
    return undefined;
  },
  statusBadge: {
    loading: {
      label: "post.status.loading" as const,
      color: "bg-amber-500/10 text-amber-500",
    },
    done: {
      label: "post.status.done" as const,
      color: "bg-green-500/10 text-green-500",
    },
  },
  icon: "rotate-ccw",
  dynamicIcon: ({ response }) => resolveCortexIcon(response?.responsePath),
  resultFiles: ({ response: { responsePath: path } }) => [
    path ? { path } : undefined,
  ],
  category: "cortex",
  tags: ["post.tags.cortex" as const],
  defaultExpanded: false,

  options: {
    mutationOptions: {
      // The change is stored as a new version: an open history or file view
      // would keep showing the state from before it.
      onSuccess: async (data) => {
        const [historyDef, readDef] = await Promise.all([
          import("../revisions/definition"),
          import("../read/definition"),
        ]);
        await Promise.all([
          apiClient.refetchEndpointVariants(
            historyDef.default.GET,
            data.logger,
          ),
          apiClient.refetchEndpointVariants(readDef.default.GET, data.logger),
        ]);
      },
    },
  },

  fields: customWidgetObject({
    render: CortexRevertWidget,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST ===
      revisionId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.revisionId.label" as const,
        description: "post.fields.revisionId.description" as const,
        columns: 12,
        schema: z.uuid(),
      }),
      force: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.fields.force.label" as const,
        description: "post.fields.force.description" as const,
        columns: 12,
        schema: z.boolean().optional().default(false),
      }),

      // === RESPONSE ===
      responsePath: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.path.content" as const,
        schema: z.string(),
        fieldName: "path",
      }),
      changed: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.changed.text" as const,
        schema: z.boolean(),
      }),
      forced: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.forced.text" as const,
        schema: z.boolean(),
      }),
      size: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.size.text" as const,
        schema: z.number(),
      }),
      updatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.updatedAt.content" as const,
        schema: dateSchema,
      }),
      // The revert is itself a revision: pass this id to undo the revert.
      newRevisionId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.newRevisionId.content" as const,
        schema: z.uuid().nullish(),
      }),
      diff: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.diff.content" as const,
        schema: cortexDiffSchema.nullish(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation.title" as const,
      description: "post.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.network.title" as const,
      description: "post.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.unauthorized.title" as const,
      description: "post.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title" as const,
      description: "post.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.notFound.title" as const,
      description: "post.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title" as const,
      description: "post.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown.title" as const,
      description: "post.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unsavedChanges.title" as const,
      description: "post.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.conflict.title" as const,
      description: "post.errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

  examples: {
    requests: {
      revert: {
        revisionId: "4f9c2b1e-7a3d-4c8e-9b2a-1d5e6f7a8b9c",
      },
      forceRevert: {
        revisionId: "4f9c2b1e-7a3d-4c8e-9b2a-1d5e6f7a8b9c",
        force: true,
      },
    },
    responses: {
      reverted: {
        responsePath: "/memories/identity/name.md",
        changed: true,
        forced: false,
        size: 42,
        updatedAt: "2026-04-17T15:05:00Z",
        newRevisionId: "9d2e4f6a-1b3c-4d5e-8f7a-2b4c6d8e0f1a",
        diff: {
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
      },
      alreadyReverted: {
        responsePath: "/memories/identity/name.md",
        changed: false,
        forced: false,
        size: 42,
        updatedAt: "2026-04-17T15:05:00Z",
        newRevisionId: null,
        diff: null,
      },
    },
  },
});

export type CortexRevertResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
