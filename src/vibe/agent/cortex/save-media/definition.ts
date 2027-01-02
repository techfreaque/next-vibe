/**
 * Cortex Save Media Definition
 * POST endpoint that keeps a generated or uploaded file independent of its
 * chat: copies it into its own storage object and writes a Cortex file under
 * /documents (or /memories) that points to it.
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

import { CORTEX_SAVE_MEDIA_ALIAS } from "../constants";
import { togetherSchema } from "../revisions/constants";
import { scopedTranslation } from "./i18n";

const CortexSaveMediaWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexSaveMediaWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "save-media"],
  aliases: [CORTEX_SAVE_MEDIA_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,

  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  aiDescription: "post.aiDescription" as const,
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
  icon: "save",
  resultFiles: ({ response: { responsePath: path } }) => [
    path ? { path } : undefined,
  ],
  unsavedFiles: ({ request: { path }, response }) => [
    !response && path ? { path } : undefined,
  ],
  category: "cortex",
  tags: ["post.tags.cortex" as const],
  defaultExpanded: false,

  fields: customWidgetObject({
    render: CortexSaveMediaWidget,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST ===
      source: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.source.label" as const,
        description: "post.fields.source.description" as const,
        placeholder: "post.fields.source.placeholder" as const,
        columns: 12,
        schema: z.string().trim().min(1).max(2048),
      }),
      path: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.path.label" as const,
        description: "post.fields.path.description" as const,
        placeholder: "post.fields.path.placeholder" as const,
        columns: 12,
        schema: z.string().trim().max(1024).optional(),
      }),
      title: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.title.label" as const,
        description: "post.fields.title.description" as const,
        columns: 12,
        schema: z.string().trim().max(200).optional(),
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
      link: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.link.content" as const,
        schema: z.string().optional(),
      }),
      mediaUrl: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.mediaUrl.content" as const,
        schema: z.string(),
      }),
      mimeType: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.mimeType.content" as const,
        schema: z.string(),
      }),
      size: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.size.text" as const,
        schema: z.number(),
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
      fromGens: {
        source:
          "/gens/images/2026-12/red-fox-in-snow-6f1d2c3b-8a4e-4b7f-9c2d-1e3f5a7b9c0d.md",
      },
      fromUploadToFolder: {
        source:
          "/uploads/audio/podcast-intro-0b6e8f2a-4c1d-4e9f-8a7b-3c5d7e9f1a2b/intro-mp3.md",
        path: "/documents/podcast/intro.md",
        title: "Podcast intro",
      },
    },
    responses: {
      saved: {
        responsePath: "/documents/media/red-fox-in-snow-4f9c2b1e.md",
        mediaUrl: "https://example.com/red-fox-in-snow.png",
        mimeType: "image/png",
        size: 482133,
      },
    },
  },
});

export type CortexSaveMediaRequestOutput = typeof POST.types.RequestOutput;
export type CortexSaveMediaResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
