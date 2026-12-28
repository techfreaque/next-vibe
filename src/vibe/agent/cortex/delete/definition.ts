/**
 * Cortex Delete Definition
 * DELETE endpoint for removing files and directories
 */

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
import { z } from "zod";

import { resolveCortexIcon, shownPath } from "../_shared/roots";
import { CORTEX_DELETE_ALIAS } from "../constants";
import { togetherSchema } from "../revisions/constants";
import { scopedTranslation } from "./i18n";

const CortexDeleteWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexDeleteWidget })),
);

const { DELETE } = createEndpoint({
  scopedTranslation,
  method: Methods.DELETE,
  path: ["vibe", "agent", "cortex", "delete"],
  aliases: [CORTEX_DELETE_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  defaultAiPinned: [UserRole.CUSTOMER, UserRole.ADMIN] as const,

  title: "delete.title" as const,
  titleShort: "delete.titleShort" as const,
  description: "delete.description" as const,
  statusBadge: {
    loading: {
      label: "delete.status.loading" as const,
      color: "bg-red-500/10 text-red-500",
    },
    done: {
      label: "delete.status.done" as const,
      color: "bg-red-500/10 text-red-500",
    },
  },
  icon: "trash",
  dynamicTitle: ({ request, done }) => {
    if (request?.path) {
      return {
        message: done
          ? ("delete.dynamicTitle" as const)
          : ("delete.plannedTitle" as const),
        messageParams: { path: shownPath(request.path) },
      };
    }
    return undefined;
  },
  dynamicIcon: ({ request }) => resolveCortexIcon(request?.path),
  resultSummary: ({ response }) => ({ deleted: response.nodesDeleted ?? 0 }),
  category: "cortex",
  tags: ["delete.tags.cortex" as const],
  defaultExpanded: false,

  fields: customWidgetObject({
    render: CortexDeleteWidget,
    usage: { request: "data", response: true } as const,
    children: {
      path: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "delete.fields.path.label" as const,
        description: "delete.fields.path.description" as const,
        columns: 12,
        schema: z.string().min(1),
      }),
      recursive: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "delete.fields.recursive.label" as const,
        description: "delete.fields.recursive.description" as const,
        columns: 6,
        schema: z.boolean().optional().default(false),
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
        label: "delete.response.path.content" as const,
        schema: z.string(),
        fieldName: "path",
      }),
      usedIn: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "delete.response.usedIn.content" as const,
        schema: z.array(z.string()).optional(),
      }),
      nodesDeleted: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "delete.response.nodesDeleted.text" as const,
        schema: z.number(),
      }),
    },
  }),

  // This op owns its `node-deleted` event. `requestFields` carry the delete the
  // user submitted; the peer's onRemoteEvent re-runs deleteNode. Server-only — no
  // client cache to update, so clientDelivery: false.
  events: {
    "node-deleted": {
      remoteEvent: true as const,
      clientDelivery: false as const,
      allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
      requestFields: ["path", "recursive"] as const,
      syncDomain: "documents" as const,
    },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "delete.errors.validation.title" as const,
      description: "delete.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "delete.errors.network.title" as const,
      description: "delete.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "delete.errors.unauthorized.title" as const,
      description: "delete.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "delete.errors.forbidden.title" as const,
      description: "delete.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "delete.errors.notFound.title" as const,
      description: "delete.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "delete.errors.server.title" as const,
      description: "delete.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "delete.errors.unknown.title" as const,
      description: "delete.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "delete.errors.unsavedChanges.title" as const,
      description: "delete.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "delete.errors.conflict.title" as const,
      description: "delete.errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "delete.success.title" as const,
    description: "delete.success.description" as const,
  },

  examples: {
    requests: {
      deleteFile: { path: "/documents/notes/old.md" },
      deleteFolder: { path: "/documents/archive", recursive: true },
    },
    responses: {
      deleted: { responsePath: "/documents/notes/old.md", nodesDeleted: 1 },
      deletedFolder: { responsePath: "/documents/archive", nodesDeleted: 5 },
    },
  },
});

export type CortexDeleteResponseOutput = typeof DELETE.types.ResponseOutput;

const definitions = { DELETE };
export default definitions;
