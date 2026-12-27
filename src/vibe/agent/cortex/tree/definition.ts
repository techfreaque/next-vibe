/**
 * Cortex Tree Definition
 * GET endpoint for rendering a compact directory tree
 */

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

import { coverageSchema } from "../_shared/coverage-schema";
import { shownPath } from "../_shared/roots";
import {
  CORTEX_COLLECTION,
  CORTEX_TREE_ALIAS,
  resolveCortexIcon,
} from "../constants";
import { scopedTranslation } from "./i18n";

const CortexTreeWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexTreeWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "cortex", "tree"],
  options: { accountCollection: CORTEX_COLLECTION },
  aliases: [CORTEX_TREE_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  defaultAiPinned: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  defaultWebPinned: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  cli: {
    firstCliArgKey: "path",
  },
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  icon: "folder-tree",
  dynamicTitle: ({ request }) => {
    if (request?.path) {
      return {
        message: "get.dynamicTitle" as const,
        messageParams: { path: shownPath(request.path) },
      };
    }
    return undefined;
  },
  dynamicIcon: ({ request }) => resolveCortexIcon(request?.path),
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
  category: "cortex",
  tags: ["get.tags.cortex" as const],
  defaultExpanded: true,

  fields: customWidgetObject({
    render: CortexTreeWidget,
    usage: { request: "data", response: true } as const,
    children: {
      path: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.path.label" as const,
        description: "get.fields.path.description" as const,
        columns: 12,
        schema: z.string().optional().default("/"),
        includeInCacheKey: true,
      }),
      depth: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.fields.depth.label" as const,
        description: "get.fields.depth.description" as const,
        columns: 6,
        schema: z.coerce.number().int().min(1).max(10).optional().default(5),
        includeInCacheKey: true,
      }),

      // === RESPONSE ===
      tree: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.tree.content" as const,
        schema: z.string(),
      }),
      totalFiles: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.totalFiles.text" as const,
        schema: z.number(),
      }),
      // AI runs only: how much of the folder this conversation has read.
      coverage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.coverage.content" as const,
        schema: coverageSchema.optional(),
      }),
      totalDirs: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.totalDirs.text" as const,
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
      fullTree: { path: "/" },
      documentsOnly: { path: "/documents", depth: 3 },
    },
    responses: {
      tree: {
        tree: "/\n├── documents/ (2 files)\n│   ├── notes/\n│   │   └── meeting.md\n│   └── tasks/\n│       └── fix-auth.md\n├── memories/ (1 file)\n│   └── goals.md\n└── skills/ (1 file)\n    └── editor.md",
        totalFiles: 4,
        totalDirs: 5,
        complete: true,
      },
    },
  },
});

export type CortexTreeResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET };
export default definitions;
