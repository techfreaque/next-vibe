/**
 * Cortex Dream Definition
 * GET what the last nightly memory run read, changed and left to the person.
 * POST is that run. Only its task starts it.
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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { CORTEX_LAST_DREAM_ALIAS } from "../constants";
import { CORTEX_DREAM_RUN_ALIAS, memoryRunSchema } from "./constants";
import { scopedTranslation } from "./i18n";

const CortexDreamWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexDreamWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "cortex", "dream"],
  aliases: [CORTEX_LAST_DREAM_ALIAS] as const,
  // It repeats what mails and pages said: for the person, not for a model.
  allowedRoles: [
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
  ] as const,

  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  icon: "moon",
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

  fields: customWidgetObject({
    render: CortexDreamWidget,
    usage: { response: true } as const,
    children: {
      last: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.last.content" as const,
        // Null until a run had something to read.
        schema: z
          .object({
            at: dateSchema,
            text: z.string().nullable(),
            credits: z.number().nullable(),
            run: memoryRunSchema,
          })
          .nullable(),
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
    responses: {
      default: {
        last: {
          at: "2026-12-28T02:00:41.000Z",
          text: "Your appointment is now noted for 11 January, 9:30.",
          credits: 4.2,
          run: {
            changeId: "9e304119-0f41-4ac9-9cd2-bc28e61fb173",
            messages: 12,
            files: 1,
            changed: ["/memories/health/appointments.md"],
            more: false,
          },
        },
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "dream"],
  aliases: [CORTEX_DREAM_RUN_ALIAS] as const,
  // The handler refuses every call without a task. WEB_OFF would not do: it
  // takes the whole route file off the web, and with it the GET above.
  allowedRoles: [
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.CLI_OFF,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ] as const,
  admin: { role: "automation", hidden: true },

  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  icon: "moon",
  category: "cortex",
  tags: ["get.tags.cortex" as const],
  timeoutMs: 0,

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true } as const,
    children: {
      favoriteId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.favoriteId" as const,
        schema: z.string().optional(),
      }),
      subFolderId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.subFolderId" as const,
        schema: z.uuid().optional(),
      }),
      // The task history and the receipt read these three by their names.
      text: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.text" as const,
        schema: z.string().nullable(),
      }),
      creditCost: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.creditCost" as const,
        schema: z.number().nullable(),
      }),
      memoryRun: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.memoryRun" as const,
        hidden: true,
        schema: memoryRunSchema,
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title" as const,
      description: "post.failed" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title" as const,
      description: "post.failed" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title" as const,
      description: "post.failed" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title" as const,
      description: "post.taskOnly" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title" as const,
      description: "post.failed" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title" as const,
      description: "post.failed" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title" as const,
      description: "post.failed" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title" as const,
      description: "post.failed" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title" as const,
      description: "post.failed" as const,
    },
  },

  successTypes: {
    title: "post.done" as const,
    description: "post.done" as const,
  },

  examples: {
    requests: { default: {} },
    responses: {
      default: {
        text: "Your appointment is now noted for 11 January, 9:30.",
        creditCost: 4.2,
        memoryRun: {
          changeId: "9e304119-0f41-4ac9-9cd2-bc28e61fb173",
          messages: 12,
          files: 1,
          changed: ["/memories/health/appointments.md"],
          more: false,
        },
      },
    },
  },
});

export type CortexDreamResponseOutput = typeof GET.types.ResponseOutput;
export type LastMemoryRun = NonNullable<CortexDreamResponseOutput["last"]>;

export type DreamRunRequestOutput = typeof POST.types.RequestOutput;
export type DreamRunResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { GET, POST };
export default definitions;
