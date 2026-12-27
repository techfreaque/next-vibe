/**
 * Cortex Search Clean-Up Definition
 * POST endpoint that counts or removes search rows without a source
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

import { scopedTranslation } from "./i18n";

const CortexCleanUpWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexCleanUpWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "embeddings", "clean-up"],
  aliases: ["cortex-search-clean-up"] as const,
  allowedRoles: [UserRole.ADMIN] as const,

  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  icon: "trash",
  statusBadge: {
    loading: {
      label: "post.status.loading" as const,
      color: "bg-purple-500/10 text-purple-500",
    },
    done: {
      label: "post.status.done" as const,
      color: "bg-green-500/10 text-green-500",
    },
  },
  category: "cortex",
  tags: ["post.tags.cortex" as const],
  defaultExpanded: false,

  fields: customWidgetObject({
    render: CortexCleanUpWidget,
    usage: { request: "data", response: true } as const,
    children: {
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.fields.dryRun.label" as const,
        description: "post.fields.dryRun.description" as const,
        schema: z.boolean().optional().default(true),
      }),

      done: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.done" as const,
        schema: z.boolean(),
      }),
      chats: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.chats" as const,
        schema: z.number(),
      }),
      uploads: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.uploads" as const,
        schema: z.number(),
      }),
      results: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.results" as const,
        schema: z.number(),
      }),
      skills: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.skills" as const,
        schema: z.number(),
      }),
      tasks: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.tasks" as const,
        schema: z.number(),
      }),
      renamed: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.renamed" as const,
        schema: z.number(),
      }),
      earlierNames: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.earlierNames" as const,
        schema: z.number(),
      }),
      unsure: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.unsure" as const,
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
    requests: { count: { dryRun: true }, remove: { dryRun: false } },
    responses: {
      count: {
        done: false,
        chats: 60,
        uploads: 128,
        results: 0,
        skills: 5705,
        tasks: 0,
        renamed: 40,
        earlierNames: 4700,
        unsure: 33,
      },
    },
  },
});

export type CortexCleanUpResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
