/**
 * Cortex Rules Definition
 * Which pinned files the requests of a chat carried, and what did not fit.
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
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { pinDetailSchema } from "../_shared/pin-note";
import { CORTEX_RULES_ALIAS } from "../constants";
import { scopedTranslation } from "./i18n";

const CortexRulesWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexRulesWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "cortex", "rules"],
  aliases: [CORTEX_RULES_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  cli: { firstCliArgKey: "threadId" },
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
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
  icon: "pin",
  category: "cortex",
  tags: ["get.tags.cortex" as const],

  fields: customWidgetObject({
    render: CortexRulesWidget,
    usage: { request: "data", response: true } as const,
    children: {
      threadId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.threadId.label" as const,
        description: "get.fields.threadId.description" as const,
        columns: 12,
        includeInCacheKey: true,
        schema: z.uuid().optional(),
      }),

      answerRecord: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.threadId.label" as const,
        description: "get.fields.threadId.description" as const,
        hidden: true,
        includeInCacheKey: true,
        schema: z.union([z.uuid(), z.literal("none")]).optional(),
      }),
      // false: nothing recorded yet, this is what the next message will load.
      fromRecord: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.fromRecord.text" as const,
        schema: z.boolean(),
      }),
      recordedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.recordedAt.content" as const,
        schema: dateSchema.nullable(),
      }),
      // The next message will carry something else.
      changed: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.changed.text" as const,
        schema: z.boolean(),
      }),
      note: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.note.content" as const,
        schema: z.string(),
      }),
      rules: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true } as const,
          children: {
            path: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.path.content" as const,
              schema: z.string(),
            }),
            fits: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "get.response.fits.text" as const,
              schema: z.boolean(),
            }),
            chars: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.chars.content" as const,
              schema: z.number(),
            }),
            // The file was changed, unpinned or deleted since.
            changed: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "get.response.changed.text" as const,
              schema: z.boolean(),
            }),
            // Which lines did not go in, and why.
            note: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.note.content" as const,
              schema: z.string().optional(),
            }),
            // The note as data: a card says it in its viewer's language.
            pinDetail: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: pinDetailSchema.optional(),
            }),
          },
        }),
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
      chat: { threadId: "4f9c2b1e-7a3d-4c8e-9b2a-1d5e6f7a8b9c" },
      next: {},
    },
    responses: {
      chat: {
        fromRecord: true,
        recordedAt: "2026-04-17T14:30:00Z",
        changed: false,
        note: "This is what the last message of this chat carried.",
        rules: [
          {
            path: "/memories/context/preferences.md",
            fits: true,
            chars: 420,
            changed: false,
          },
        ],
      },
    },
  },
});

export type CortexRulesRequestInput = typeof GET.types.RequestInput;
export type CortexRulesResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET };
export default definitions;
