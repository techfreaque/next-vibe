/**
 * Cortex Propose Definition
 * The list of files an assistant wants to change, for the user to approve on
 * the confirmation card before anything is changed.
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

import { CORTEX_PROPOSE_ALIAS } from "../constants";
import { scopedTranslation } from "./i18n";

const CortexProposeWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexProposeWidget })),
);

const actionSchema = z.enum(["change", "move", "delete"]);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "propose"],
  aliases: [CORTEX_PROPOSE_ALIAS] as const,
  // Only a chat has a card to approve it on.
  allowedRoles: [
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.CLI_OFF,
    UserRole.MCP_OFF,
  ] as const,
  requiresConfirmation: true,

  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  icon: "file-text",
  dynamicTitle: ({ request, done }) =>
    request?.changes
      ? {
          message: done
            ? ("post.dynamicTitle" as const)
            : ("post.plannedTitle" as const),
          messageParams: { count: request.changes.length },
        }
      : undefined,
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
  defaultExpanded: true,

  fields: customWidgetObject({
    render: CortexProposeWidget,
    usage: { request: "data", response: true } as const,
    children: {
      changes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "post.fields.changes.label" as const,
        description: "post.fields.changes.description" as const,
        columns: 12,
        schema: z
          .array(
            z.object({
              path: z.string().min(1),
              action: actionSchema,
              what: z.string().max(300),
            }),
          )
          .min(1)
          .max(500),
      }),

      // === RESPONSE ===
      approved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.approved.content" as const,
        schema: z.array(z.object({ path: z.string(), action: actionSchema })),
      }),
      note: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.note.content" as const,
        schema: z.string(),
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
      tidy: {
        changes: [
          {
            path: "/documents/plan.md",
            action: "change",
            what: "New title, dates sorted",
          },
          {
            path: "/documents/plan-old.md",
            action: "delete",
            what: "Same text as plan.md",
          },
        ],
      },
    },
    responses: {
      tidy: {
        approved: [
          { path: "/documents/plan.md", action: "change" },
          { path: "/documents/plan-old.md", action: "delete" },
        ],
        note: "The user approved these files. Make the changes now.",
      },
    },
  },
});

export type CortexProposeRequestOutput = typeof POST.types.RequestOutput;
export type CortexProposeResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
