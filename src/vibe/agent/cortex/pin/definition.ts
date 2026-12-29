/**
 * Cortex Pin Definition
 * Make a memory file a rule in every chat, or stop that, without a header line.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { z } from "zod";

import { pinDetailSchema } from "../_shared/pin-note";
import { resolveCortexIcon, shownPath } from "../_shared/roots";
import { CORTEX_PIN_ALIAS } from "../constants";
import { togetherSchema } from "../revisions/constants";
import { scopedTranslation } from "./i18n";

const CortexPinWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexPinWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "pin"],
  aliases: [CORTEX_PIN_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  cli: { firstCliArgKey: "path" },
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  dynamicTitle: ({ request }) => {
    if (request?.path) {
      return {
        message:
          request.pinned === false
            ? ("post.unpinTitle" as const)
            : ("post.dynamicTitle" as const),
        messageParams: { path: shownPath(request.path) },
      };
    }
    return undefined;
  },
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
  icon: "pin",
  dynamicIcon: ({ request }) => resolveCortexIcon(request?.path),
  category: "cortex",
  tags: ["post.tags.cortex" as const],

  options: {
    mutationOptions: {
      // An open file, folder or history shows whether the file is a rule.
      onSuccess: async (data) => {
        const definitions = await Promise.all([
          import("../read/definition"),
          import("../list/definition"),
          import("../revisions/definition"),
          import("../rules/definition"),
        ]);
        await Promise.all(
          definitions.map((definition) =>
            apiClient.refetchEndpointVariants(
              definition.default.GET,
              data.logger,
            ),
          ),
        );
      },
    },
  },

  fields: customWidgetObject({
    render: CortexPinWidget,
    usage: { request: "data", response: true } as const,
    children: {
      path: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.path.label" as const,
        description: "post.fields.path.description" as const,
        placeholder: "post.fields.path.placeholder" as const,
        columns: 12,
        schema: z.string().min(1),
      }),
      pinned: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.fields.pinned.label" as const,
        description: "post.fields.pinned.description" as const,
        columns: 12,
        schema: z.boolean().optional().default(true),
      }),

      changeId: requestField(scopedTranslation, {
        hidden: true,
        hiddenForPlatforms: [Platform.AI, Platform.MCP],
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        schema: togetherSchema,
      }),

      responsePath: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.path.content" as const,
        schema: z.string(),
        fieldName: "path",
      }),
      responsePinned: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.pinned.text" as const,
        schema: z.boolean(),
      }),
      pinFits: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.pinFits.text" as const,
        schema: z.boolean().optional(),
      }),
      note: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.note.content" as const,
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
      pin: { path: "/memories/context/preferences.md" },
      unpin: { path: "/memories/context/preferences.md", pinned: false },
    },
    responses: {
      pin: {
        responsePath: "/memories/context/preferences.md",
        responsePinned: true,
        pinFits: true,
        note: "Rule: this file is loaded in every chat.",
      },
    },
  },
});

export type CortexPinRequestInput = typeof POST.types.RequestInput;
export type CortexPinResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
