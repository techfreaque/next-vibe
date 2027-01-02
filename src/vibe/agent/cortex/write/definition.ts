/**
 * Cortex Write Definition
 * POST endpoint for creating or overwriting files in /documents/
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
import { Platform } from "next-vibe/platforms/platforms";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { z } from "zod";

import { cortexDiffSchema } from "../_shared/content-diff";
import { resolveCortexIcon, shownPath } from "../_shared/roots";
import { CORTEX_WRITE_ALIAS } from "../constants";
import { togetherSchema } from "../revisions/constants";
import { scopedTranslation } from "./i18n";

const CortexWriteWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexWriteWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "write"],
  aliases: [CORTEX_WRITE_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  defaultAiPinned: [UserRole.CUSTOMER, UserRole.ADMIN] as const,

  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  dynamicTitle: ({ request, done }) => {
    if (request?.path) {
      return {
        message: done
          ? ("post.dynamicTitle" as const)
          : ("post.plannedTitle" as const),
        messageParams: { path: shownPath(request.path) },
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
  icon: "edit",
  dynamicIcon: ({ request }) => resolveCortexIcon(request?.path),
  resultSummary: ({ response }) => ({ filesChanged: [response.responsePath] }),
  // A file it wrote stands open with its download.
  compactDisplay: ({ response }) => (response?.downloadUrl ? "open" : "row"),
  resultFiles: ({ response: { responsePath: path, downloadUrl } }) => [
    path ? { path, downloadUrl } : undefined,
  ],
  unsavedFiles: ({ request: { path }, response }) => [
    !response && path ? { path } : undefined,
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
    render: CortexWriteWidget,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST ===
      path: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.path.label" as const,
        description: "post.fields.path.description" as const,
        columns: 12,
        schema: z.string().min(1),
      }),
      content: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "post.fields.content.label" as const,
        description: "post.fields.content.description" as const,
        columns: 12,
        schema: z.string(),
      }),
      createParents: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.fields.createParents.label" as const,
        description: "post.fields.createParents.description" as const,
        columns: 6,
        schema: z.boolean().optional().default(true),
      }),

      changeId: requestField(scopedTranslation, {
        hidden: true,
        hiddenForPlatforms: [Platform.AI, Platform.MCP],
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        schema: togetherSchema,
      }),

      // === RESPONSE ===
      responsePath: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.path.content" as const,
        schema: z.string(),
        fieldName: "path",
      }),
      size: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.size.text" as const,
        schema: z.number(),
      }),
      created: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.created.text" as const,
        schema: z.boolean(),
      }),
      updatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.updatedAt.content" as const,
        schema: dateSchema,
      }),
      // Set only when an existing file was overwritten. Optional: tool
      // results stored before diffs existed have neither.
      revisionId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.revisionId.content" as const,
        schema: z.uuid().nullish(),
      }),
      diff: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.diff.content" as const,
        schema: cortexDiffSchema.nullish(),
      }),
      // Memory files only: whether the file is part of every prompt, whether
      // all of it fits, and which lines do not (T-243).
      pinned: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.pinned.text" as const,
        schema: z.boolean().optional(),
      }),
      pinFits: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.pinFits.text" as const,
        schema: z.boolean().optional(),
      }),
      note: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.note.content" as const,
        schema: z.string().optional(),
      }),
      // The file's stable download link, as cortex-read returns it: a coder
      // that saved a sketch had no link to hand back (T-166). Optional: older
      // results and virtual mounts have none.
      downloadUrl: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.downloadUrl.content" as const,
        schema: z.string().optional(),
      }),
    },
  }),

  // This op owns its `node-written` event. `requestFields` carry the write the
  // user submitted; the peer's onRemoteEvent re-runs writeFile. Server-only — no
  // client cache to update, so clientDelivery: false.
  events: {
    "node-written": {
      remoteEvent: true as const,
      clientDelivery: false as const,
      allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
      requestFields: ["path", "content", "createParents"] as const,
      syncDomain: "documents" as const,
    },
  },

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
      createNote: {
        path: "/documents/notes/meeting.md",
        content:
          "---\ndate: 2026-04-17\n---\n\n# Team Meeting\n\nDiscussed Cortex architecture.",
        createParents: true,
      },
      createTask: {
        path: "/documents/tasks/fix-auth.md",
        content:
          "---\nstatus: open\npriority: 3\n---\n\n# Fix Auth Bug\n\nSession tokens expire too early.",
      },
    },
    responses: {
      created: {
        responsePath: "/documents/notes/meeting.md",
        size: 78,
        created: true,
        updatedAt: "2026-04-17T14:30:00Z",
      },
      overwritten: {
        responsePath: "/documents/notes/meeting.md",
        size: 120,
        created: false,
        updatedAt: "2026-04-17T15:00:00Z",
        revisionId: "8a1d3c5e-2b4f-4d6a-8c0e-3f5a7b9c1d2e",
        diff: {
          added: 1,
          removed: 0,
          truncated: false,
          hunks: [
            {
              oldStart: 5,
              oldLines: 2,
              newStart: 5,
              newLines: 3,
              lines: [
                " # Team Meeting",
                " ",
                "+Discussed Cortex architecture.",
              ],
            },
          ],
        },
      },
    },
  },
});

export type CortexWriteResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
