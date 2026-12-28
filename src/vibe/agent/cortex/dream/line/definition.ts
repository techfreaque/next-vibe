/**
 * Cortex Dream Line Definition
 * A nightly memory run keeps what others wrote as "According to ...". Here the
 * person says it is so, or removes it.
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

import { CORTEX_DREAM_LINE_ALIAS } from "../../constants";
import { DREAM_LINE_STATES } from "../constants";
import { scopedTranslation } from "./i18n";

const CortexDreamLineWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexDreamLineWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "dream", "line"],
  aliases: [CORTEX_DREAM_LINE_ALIAS] as const,
  // Only the person: an assistant that read a planted line must not be able to
  // confirm it.
  allowedRoles: [
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.CLI_OFF,
  ] as const,

  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  icon: "check",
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
    render: CortexDreamLineWidget,
    usage: { request: "data", response: true } as const,
    children: {
      id: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.id.label" as const,
        columns: 12,
        schema: z.uuid(),
      }),
      choice: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.fields.choice.label" as const,
        columns: 12,
        options: [
          { value: "fact", label: "post.choices.fact" as const },
          { value: "deleted", label: "post.choices.deleted" as const },
          { value: "open", label: "post.choices.open" as const },
        ],
        // Open takes a removal back.
        schema: z.enum(DREAM_LINE_STATES),
      }),
      state: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.state.content" as const,
        schema: z.enum(DREAM_LINE_STATES),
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
      default: { id: "4f9c2b1e-7a3d-4c8e-9b2a-1d5e6f7a8b9c", choice: "fact" },
    },
    responses: { default: { state: "fact" } },
  },
});

export type CortexDreamLineRequestOutput = typeof POST.types.RequestOutput;
export type CortexDreamLineResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
