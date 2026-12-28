/**
 * Cortex Dream Definition
 * GET what the last nightly memory run read, changed and left to the person.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { CORTEX_LAST_DREAM_ALIAS } from "../constants";
import { memoryRunSchema } from "./constants";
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

export type CortexDreamResponseOutput = typeof GET.types.ResponseOutput;
export type LastMemoryRun = NonNullable<CortexDreamResponseOutput["last"]>;

const definitions = { GET };
export default definitions;
