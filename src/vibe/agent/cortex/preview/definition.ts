/**
 * Cortex Preview Definition
 * What an edit, write, delete or move would do to the files as they are now,
 * without doing it. The approval card of those tools shows it, so nobody
 * approves a change they have not seen.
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

import { cortexDiffSchema } from "../_shared/content-diff";
import { CORTEX_PREVIEW_ALIAS } from "../constants";
import { scopedTranslation } from "./i18n";

const CortexPreviewWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexPreviewWidget })),
);

/** Why approving a change would leave the files as they are. */
export const CORTEX_CHANGE_PROBLEMS = [
  "missing",
  "invalidPath",
  "root",
  "readOnly",
  "alreadyDeleted",
  "ambiguousMedia",
  "mount",
  "noMatch",
  "notUnique",
  "needsRecursive",
  "targetTaken",
  /** The files are on another instance, and it did not answer. */
  "unreachable",
] as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "preview"],
  aliases: [CORTEX_PREVIEW_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,

  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  icon: "eye",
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
  category: "cortex",
  tags: ["post.tags.cortex" as const],

  fields: customWidgetObject({
    render: CortexPreviewWidget,
    usage: { request: "data", response: true } as const,
    children: {
      change: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.fields.change.label" as const,
        options: [
          { value: "edit", label: "post.modes.edit" as const },
          { value: "write", label: "post.modes.write" as const },
          { value: "delete", label: "post.modes.delete" as const },
          { value: "move", label: "post.modes.move" as const },
        ],
        columns: 12,
        includeInCacheKey: true,
        schema: z.enum(["edit", "write", "delete", "move"]),
      }),
      path: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.path.label" as const,
        description: "post.fields.path.description" as const,
        columns: 12,
        includeInCacheKey: true,
        schema: z.string().min(1),
      }),
      to: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.to.label" as const,
        columns: 12,
        includeInCacheKey: true,
        schema: z.string().optional(),
      }),
      find: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.find.label" as const,
        columns: 12,
        includeInCacheKey: true,
        schema: z.string().optional(),
      }),
      replace: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.replace.label" as const,
        columns: 12,
        includeInCacheKey: true,
        schema: z.string().optional(),
      }),
      replaceAll: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.fields.replaceAll.label" as const,
        columns: 12,
        includeInCacheKey: true,
        schema: z.boolean().optional(),
      }),
      content: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "post.fields.content.label" as const,
        columns: 12,
        includeInCacheKey: true,
        schema: z.string().optional(),
      }),
      recursive: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.fields.recursive.label" as const,
        columns: 12,
        includeInCacheKey: true,
        schema: z.boolean().optional(),
      }),
      instanceId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.instanceId.label" as const,
        columns: 6,
        includeInCacheKey: true,
        schema: z.string().optional(),
      }),
      threadId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.threadId.label" as const,
        columns: 6,
        includeInCacheKey: true,
        schema: z.uuid().optional(),
      }),

      responsePath: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.path.content" as const,
        schema: z.string(),
        fieldName: "path",
      }),
      files: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.files.content" as const,
        schema: z.array(z.string()),
      }),
      fileCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.fileCount.content" as const,
        schema: z.number(),
      }),
      isNew: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.isNew.content" as const,
        schema: z.boolean(),
      }),
      diff: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.diff.content" as const,
        schema: cortexDiffSchema.nullable(),
      }),
      problem: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.problem.content" as const,
        schema: z.enum(CORTEX_CHANGE_PROBLEMS).nullable(),
      }),
      deleteEligibility: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.eligibility.content" as const,
        schema: z
          .object({
            status: z.enum([
              "eligible",
              "confirmationRequired",
              "confirmationUnavailable",
              "blocked",
              "needsProposal",
            ]),
            protection: z
              .object({
                path: z.string(),
                mode: z.enum(["confirm", "block"]),
              })
              .optional(),
          })
          .optional(),
      }),
      responseInstance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.instance.content" as const,
        schema: z.string().optional(),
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
      edit: {
        change: "edit",
        path: "/memories/identity/name.md",
        find: "Sam",
        replace: "Alex",
      },
      savedMedia: {
        change: "delete",
        path: "cortex:4f9c2b1e-7a3d-4c8e-9b2a-1d5e6f7a8b9c",
      },
      deleteFolder: {
        change: "delete",
        path: "/documents/drafts",
        recursive: true,
      },
    },
    responses: {
      edit: {
        responsePath: "/memories/identity/name.md",
        files: ["/memories/identity/name.md"],
        fileCount: 1,
        isNew: false,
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
        problem: null,
      },
      deleteFolder: {
        responsePath: "/documents/drafts",
        files: ["/documents/drafts/a.md", "/documents/drafts/b.md"],
        fileCount: 2,
        isNew: false,
        diff: null,
        problem: null,
        deleteEligibility: { status: "eligible" },
      },
    },
  },
});

export type CortexPreviewRequestOutput = typeof POST.types.RequestOutput;
export type CortexPreviewResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
