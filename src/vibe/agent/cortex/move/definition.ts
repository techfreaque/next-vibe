/**
 * Cortex Move Definition
 * POST endpoint for moving/renaming files and directories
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
import { CORTEX_MOVE_ALIAS } from "../constants";
import { togetherSchema } from "../revisions/constants";
import { scopedTranslation } from "./i18n";

const CortexMoveWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexMoveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "move"],
  aliases: [CORTEX_MOVE_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  defaultAiPinned: [UserRole.CUSTOMER, UserRole.ADMIN] as const,

  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  icon: "move",
  dynamicTitle: ({ request, done }) => {
    if (request?.from) {
      return {
        message: done
          ? ("post.dynamicTitle" as const)
          : ("post.plannedTitle" as const),
        messageParams: {
          from: shownPath(request.from),
          to: shownPath(request.to ?? ""),
        },
      };
    }
    return undefined;
  },
  dynamicIcon: ({ request }) => resolveCortexIcon(request?.from),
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
  resultSummary: ({ response }) => ({ moved: response.nodesAffected ?? 0 }),
  resultFiles: ({ response: { responseTo: path } }) => [
    path ? { path } : undefined,
  ],
  unsavedFiles: ({ request: { to: path }, response }) => [
    !response && path ? { path } : undefined,
  ],
  category: "cortex",
  tags: ["post.tags.cortex" as const],
  defaultExpanded: false,

  fields: customWidgetObject({
    render: CortexMoveWidget,
    usage: { request: "data", response: true } as const,
    children: {
      from: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.from.label" as const,
        description: "post.fields.from.description" as const,
        columns: 12,
        schema: z.string().min(1),
      }),
      to: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.to.label" as const,
        description: "post.fields.to.description" as const,
        columns: 12,
        schema: z.string().min(1),
      }),

      changeId: requestField(scopedTranslation, {
        hidden: true,
        hiddenForPlatforms: [Platform.AI, Platform.MCP],
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        schema: togetherSchema,
      }),

      // === RESPONSE ===
      responseFrom: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.from.content" as const,
        schema: z.string(),
        fieldName: "from",
      }),
      responseTo: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.to.content" as const,
        schema: z.string(),
        fieldName: "to",
      }),
      nodesAffected: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.nodesAffected.text" as const,
        schema: z.number(),
      }),
    },
  }),

  // This op owns its `node-moved` event. `requestFields` carry the move the user
  // submitted; the peer's onRemoteEvent re-runs moveNode. Server-only — no client
  // cache to update, so clientDelivery: false.
  events: {
    "node-moved": {
      remoteEvent: true as const,
      clientDelivery: false as const,
      allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
      requestFields: ["from", "to"] as const,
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
      renameFile: {
        from: "/documents/notes/old-name.md",
        to: "/documents/notes/new-name.md",
      },
      moveFolder: {
        from: "/documents/drafts",
        to: "/documents/archive/drafts",
      },
    },
    responses: {
      moved: {
        responseFrom: "/documents/notes/old-name.md",
        responseTo: "/documents/notes/new-name.md",
        nodesAffected: 1,
      },
    },
  },
});

export type CortexMoveResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
