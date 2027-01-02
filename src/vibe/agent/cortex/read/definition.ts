/**
 * Cortex Read Definition
 * GET endpoint for reading file content from the virtual filesystem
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
import { z } from "zod";

import { coverageSchema, readPageSchema } from "../_shared/coverage-schema";
import { resolveCortexIcon, shownPath } from "../_shared/roots";
import { CORTEX_READ_ALIAS } from "../constants";
import { CortexProtectionModeDB } from "../enum";
import { lastChangeSchema } from "../revisions/constants";
import { scopedTranslation } from "./i18n";

const CortexReadWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexReadWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "cortex", "read"],
  aliases: [CORTEX_READ_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  defaultAiPinned: [UserRole.CUSTOMER, UserRole.ADMIN] as const,

  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  aiDescription: "get.aiDescription" as const,
  dynamicTitle: ({ request }) => {
    if (request?.path) {
      return {
        message: "get.dynamicTitle" as const,
        messageParams: { path: shownPath(request.path) },
      };
    }
    return undefined;
  },
  statusBadge: {
    loading: {
      label: "get.status.loading" as const,
      color: "bg-blue-500/10 text-blue-500",
    },
    done: {
      label: "get.status.done" as const,
      color: "bg-green-500/10 text-green-500",
    },
  },
  icon: "file-text",
  dynamicIcon: ({ request }) => resolveCortexIcon(request?.path),
  resultSummary: ({ response }) => ({ filesRead: [response.responsePath] }),
  category: "cortex",
  tags: ["get.tags.cortex" as const],
  cli: {
    firstCliArgKey: "path",
  },
  defaultExpanded: true,
  // No `queryOptions.enabled: false` here: the read is opened via
  // navigation.push({ path }) from the list/search widgets, which never
  // submits, so a disabled query left the viewer blank. An empty path is
  // already held back by the query's request-validity gate.
  options: {
    formOptions: {
      autoSubmit: false,
    },
  },

  fields: customWidgetObject({
    render: CortexReadWidget,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST ===
      path: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.path.label" as const,
        description: "get.fields.path.description" as const,
        columns: 12,
        schema: z.string().min(1),
        // One read state per file: without this every pushed viewer shares a
        // single cache entry and shows the previously opened file until the
        // new read lands.
        includeInCacheKey: true,
      }),
      startLine: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.fields.startLine.label" as const,
        description: "get.fields.startLine.description" as const,
        columns: 6,
        schema: z.coerce.number().int().min(1).optional(),
        includeInCacheKey: true,
      }),
      startByte: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.fields.startByte.label" as const,
        description: "get.fields.startByte.description" as const,
        columns: 6,
        schema: z.coerce.number().int().min(0).optional(),
        includeInCacheKey: true,
      }),
      maxLines: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.fields.maxLines.label" as const,
        description: "get.fields.maxLines.description" as const,
        columns: 6,
        schema: z.coerce.number().int().min(1).max(10000).optional(),
        includeInCacheKey: true,
      }),
      // cortex-edit takes a line range as startLine..endLine; models carry that
      // shape over to reads (prod 2026-12-19: glm-5.3 and deepseek-1214 sent
      // cortex-read { path, startLine, endLine }). Same field, same meaning.
      endLine: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.fields.endLine.label" as const,
        description: "get.fields.endLine.description" as const,
        columns: 6,
        schema: z.coerce.number().int().min(1).optional(),
        includeInCacheKey: true,
      }),
      // fetch-url filters a page with `query`, and models send it for a file
      // too (prod 2026-12-30 to 2027-01-02). Same field, same meaning.
      query: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.query.label" as const,
        description: "get.fields.query.description" as const,
        columns: 12,
        schema: z.string().optional(),
        includeInCacheKey: true,
      }),
      // `?download=true` answers with the file itself, a folder as
      // a zip (see _shared/document-download.ts). A link, not a tool argument.
      download: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "get.fields.download.label" as const,
        description: "get.fields.download.description" as const,
        columns: 12,
        hiddenForPlatforms: [Platform.AI, Platform.MCP],
        schema: z.boolean().optional(),
      }),

      // === RESPONSE ===
      responsePath: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.path.content" as const,
        schema: z.string(),
        fieldName: "path",
      }),
      content: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.content.content" as const,
        schema: z.string(),
      }),
      size: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.size.text" as const,
        schema: z.number(),
      }),
      truncated: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.truncated.text" as const,
        schema: z.boolean(),
      }),
      // Lines in the whole file, so a caller paging it knows where it ends.
      totalLines: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.totalLines.text" as const,
        schema: z.number().int().optional(),
      }),
      page: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.page.content" as const,
        schema: readPageSchema.optional(),
      }),
      readonly: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.readonly.text" as const,
        schema: z.boolean(),
      }),
      protectionMode: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.readonly.text" as const,
        schema: z.enum(CortexProtectionModeDB).optional(),
      }),
      // Memory files only: a rule in every chat, and whether all of it fits.
      pinned: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.pinned.text" as const,
        schema: z.boolean().optional(),
      }),
      pinFits: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.pinFits.text" as const,
        schema: z.boolean().optional(),
      }),
      nodeType: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.nodeType.text" as const,
        schema: z.string(),
      }),
      // Set when the requested path named no file and its filename matched
      // exactly one: tells the caller which full path it got.
      note: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.note.content" as const,
        schema: z.string().optional(),
      }),
      // AI runs only: how much of the folder this conversation has read.
      coverage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.coverage.content" as const,
        schema: coverageSchema.optional(),
      }),
      // How a note points at this file, and what its own links point at.
      link: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.link.content" as const,
        schema: z.string().optional(),
      }),
      links: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.links.content" as const,
        schema: z
          .array(
            z.object({
              link: z.string(),
              path: z.string(),
              title: z.string(),
              mimeType: z.string().optional(),
              deletedRevisionId: z.string().optional(),
            }),
          )
          .optional(),
      }),
      usedIn: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.usedIn.content" as const,
        schema: z.array(z.string()).optional(),
      }),
      downloadUrl: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.downloadUrl.content" as const,
        schema: z.string().optional(),
      }),
      mediaPreview: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.content.content" as const,
        schema: z
          .object({
            url: z.string(),
            mimeType: z.string(),
            kind: z.enum(["image", "audio", "video", "pdf", "file"]),
            size: z.number().int().positive(),
          })
          .optional(),
      }),
      // Only for people: a model would pay for it on every line.
      lastChange: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.lastChange.content" as const,
        schema: lastChangeSchema.optional(),
      }),
      updatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.updatedAt.content" as const,
        schema: dateSchema,
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title" as const,
      description: "get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title" as const,
      description: "get.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title" as const,
      description: "get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title" as const,
      description: "get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title" as const,
      description: "get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title" as const,
      description: "get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title" as const,
      description: "get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title" as const,
      description: "get.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title" as const,
      description: "get.errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    requests: {
      readDocument: { path: "/documents/notes/meeting.md" },
      readExcerpt: {
        path: "/documents/notes/meeting.md",
        startLine: 3,
        maxLines: 5,
      },
      readThread: { path: "/threads/private/auth-redesign.md" },
      readMemory: { path: "/memories/3" },
    },
    responses: {
      document: {
        responsePath: "/documents/notes/meeting.md",
        content: "# Team Meeting\n\nDiscussed Cortex architecture.",
        size: 45,
        truncated: false,
        totalLines: 3,
        readonly: false,
        nodeType: "file",
        downloadUrl:
          "https://unbottled.ai/api/en-US/vibe/agent/cortex/read?download=true&path=%2Fdocuments%2Fnotes%2Fmeeting.md",
        updatedAt: "2026-04-17T14:30:00Z",
      },
    },
  },
});

export type CortexReadResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET };
export default definitions;
