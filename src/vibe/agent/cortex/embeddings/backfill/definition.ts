/**
 * Cortex Embedding Backfill Definition
 * Counts or adds missing search rows and vectors, within a cost limit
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

import {
  CortexBackfillAction,
  CortexBackfillActionDB,
  CortexBackfillActionOptions,
} from "./enum";
import { scopedTranslation } from "./i18n";

const CortexBackfillWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexBackfillWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "embeddings", "backfill"],
  aliases: ["cortex-embed-backfill"] as const,
  allowedRoles: [UserRole.ADMIN] as const,

  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  icon: "cpu",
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
    render: CortexBackfillWidget,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST ===
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.fields.action.label" as const,
        description: "post.fields.action.description" as const,
        options: CortexBackfillActionOptions,
        schema: z
          .enum(CortexBackfillActionDB)
          .default(CortexBackfillAction.STATUS),
      }),
      maxCostUsd: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.fields.maxCostUsd.label" as const,
        description: "post.fields.maxCostUsd.description" as const,
        schema: z.coerce.number().min(0).max(100).optional().default(1),
      }),
      force: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.fields.force.label" as const,
        description: "post.fields.force.description" as const,
        schema: z.boolean().optional().default(false),
      }),

      // === RESPONSE ===
      state: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.state" as const,
        schema: z.enum(["none", "running", "done", "stopped", "costLimit"]),
      }),
      filled: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.filled" as const,
        schema: z.boolean(),
      }),
      accounts: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.accounts" as const,
        schema: z.number(),
      }),
      accountsTotal: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.accountsTotal" as const,
        schema: z.number(),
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
      searches: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.searches" as const,
        schema: z.number(),
      }),
      gens: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.gens" as const,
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
      vectors: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.vectors" as const,
        schema: z.number(),
      }),
      copiedText: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.copiedText" as const,
        schema: z.number(),
      }),
      failed: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.failed" as const,
        schema: z.number(),
      }),
      costUsd: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.costUsd" as const,
        schema: z.number(),
      }),
      limitUsd: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.limitUsd" as const,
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
      count: { action: CortexBackfillAction.COUNT },
      fill: { action: CortexBackfillAction.FILL, maxCostUsd: 1 },
    },
    responses: {
      count: {
        state: "done",
        filled: false,
        accounts: 12_000,
        accountsTotal: 12_000,
        chats: 2400,
        uploads: 4200,
        searches: 4600,
        gens: 2900,
        skills: 90,
        tasks: 0,
        vectors: 120,
        copiedText: 9000,
        failed: 0,
        costUsd: 0.4,
        limitUsd: 1,
      },
    },
  },
});

export type CortexBackfillRequestOutput = typeof POST.types.RequestOutput;
export type CortexBackfillResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
