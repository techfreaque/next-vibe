/**
 * Cortex List Definition
 * GET endpoint for listing directory contents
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

import { coverageSchema } from "../_shared/coverage-schema";
import { resolveCortexIcon, shownPath } from "../_shared/roots";
import { CORTEX_COLLECTION, CORTEX_LIST_ALIAS } from "../constants";
import { CortexProtectionModeDB } from "../enum";
import { lastChangeSchema } from "../revisions/constants";
import { scopedTranslation } from "./i18n";
import { overviewFileSchema } from "./overview/definition";

const CortexListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexListWidget })),
);

const insideSchema = z.object({
  files: z.number().int(),
  updatedAt: dateSchema,
  newest: z.array(z.object({ path: z.string(), title: z.string().optional() })),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "cortex", "list"],
  options: { accountCollection: CORTEX_COLLECTION },
  aliases: [CORTEX_LIST_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  defaultAiPinned: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  defaultWebPinned: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  cli: { firstCliArgKey: "path" },
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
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
  icon: "folder-open",
  dynamicIcon: ({ request, response }) =>
    resolveCortexIcon(response?.responsePath ?? request?.path),
  category: "cortex",
  tags: ["get.tags.cortex" as const],
  defaultExpanded: true,

  fields: customWidgetObject({
    render: CortexListWidget,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST ===
      path: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.path.label" as const,
        description: "get.fields.path.description" as const,
        columns: 12,
        schema: z.string().optional().default("/"),
        includeInCacheKey: true,
      }),

      // === RESPONSE ===
      responsePath: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.path.content" as const,
        schema: z.string(),
        fieldName: "path",
      }),
      writable: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.writable.text" as const,
        schema: z.boolean(),
      }),
      protectionMode: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.writable.text" as const,
        schema: z.enum(CortexProtectionModeDB).optional(),
      }),
      entries: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          columns: 12,
          usage: { response: true },
          children: {
            name: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.entries.name.content" as const,
              schema: z.string(),
            }),
            entryPath: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.entries.path.content" as const,
              schema: z.string(),
              fieldName: "path",
            }),
            // Only for people, like lastChange: a chat or skill by its real name,
            // and how the text of a file begins.
            title: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.entries.name.content" as const,
              schema: z.string().optional(),
            }),
            excerpt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.entries.excerpt.content" as const,
              schema: z.string().optional(),
            }),
            // What a folder holds, all the way down, and the newest of it.
            inside: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.entries.excerpt.content" as const,
              schema: insideSchema.optional(),
            }),
            nodeType: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "get.response.entries.nodeType.text" as const,
              schema: z.string(),
            }),
            size: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "get.response.entries.size.text" as const,
              schema: z.number().nullable(),
            }),
            // Only for people: a model would pay for it on every line.
            lastChange: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.entries.lastChange.content" as const,
              schema: lastChangeSchema.optional(),
            }),
            updatedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.entries.updatedAt.content" as const,
              // Missing where there is no real date: top folders, empty templates.
              schema: dateSchema.optional(),
            }),
            protectionMode: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "get.response.writable.text" as const,
              schema: z.enum(CortexProtectionModeDB).optional(),
            }),
            // Memory files only: a rule in every chat, and whether it all fits.
            pinned: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "get.response.entries.pinned.text" as const,
              schema: z.boolean().optional(),
            }),
            pinFits: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "get.response.entries.pinFits.text" as const,
              schema: z.boolean().optional(),
            }),
          },
        }),
      }),
      // Only for people: the newest files in the folders of this folder.
      recent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "overview.recent" as const,
        schema: z.array(overviewFileSchema).optional(),
      }),
      // AI runs only: how much of the folder this conversation has read.
      coverage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.coverage.content" as const,
        schema: coverageSchema.optional(),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.total.text" as const,
        schema: z.number(),
      }),
      complete: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.complete.text" as const,
        schema: z.boolean().optional(),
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
      root: { path: "/" },
      documents: { path: "/documents" },
      threads: { path: "/threads/private" },
    },
    responses: {
      root: {
        responsePath: "/",
        writable: false,
        entries: [
          {
            name: "documents",
            entryPath: "/documents",
            nodeType: "dir",
            size: null,
          },
          {
            name: "threads",
            entryPath: "/threads",
            nodeType: "dir",
            size: null,
          },
          {
            name: "memories",
            entryPath: "/memories",
            nodeType: "dir",
            size: null,
          },
        ],
        total: 3,
        complete: true,
      },
    },
  },
});

export type CortexListRequestInput = typeof GET.types.RequestInput;
export type CortexListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET };
export default definitions;
