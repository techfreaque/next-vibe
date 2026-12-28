/**
 * Cortex Protect Definition
 * POST endpoint for setting AI write protection mode on a Cortex file or folder.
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
import { z } from "zod";

import { resolveCortexIcon, shownPath } from "../_shared/roots";
import { CORTEX_PROTECT_ALIAS } from "../constants";
import { CortexProtectionMode, CortexProtectionModeDB } from "../enum";
import { togetherSchema } from "../revisions/constants";
import { scopedTranslation } from "./i18n";

const CortexProtectWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexProtectWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "protect"],
  aliases: [CORTEX_PROTECT_ALIAS] as const,
  // The assistant may add protection when the user asks for it; the store lets
  // nobody but the user loosen one.
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  cli: { firstCliArgKey: "path" },
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  dynamicTitle: ({ request }) => {
    if (request?.path) {
      return {
        message: "post.dynamicTitle" as const,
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
  icon: "shield",
  dynamicIcon: ({ request }) => resolveCortexIcon(request?.path),
  category: "cortex",
  tags: ["post.tags.cortex" as const],

  fields: customWidgetObject({
    render: CortexProtectWidget,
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
      protectionMode: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.fields.protectionMode.label" as const,
        description: "post.fields.protectionMode.description" as const,
        options: [
          {
            value: CortexProtectionMode.NONE,
            label: "post.modes.none" as const,
          },
          {
            value: CortexProtectionMode.CONFIRM,
            label: "post.modes.confirm" as const,
          },
          {
            value: CortexProtectionMode.BLOCK,
            label: "post.modes.block" as const,
          },
        ],
        columns: 12,
        schema: z.enum(CortexProtectionModeDB),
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
      responseProtectionMode: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.protectionMode.text" as const,
        schema: z.enum(CortexProtectionModeDB),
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
      blockFolder: {
        path: "/documents/rules",
        protectionMode: CortexProtectionMode.BLOCK,
      },
      confirmFile: {
        path: "/memories/context/constraints.md",
        protectionMode: CortexProtectionMode.CONFIRM,
      },
      clear: {
        path: "/documents/rules",
        protectionMode: CortexProtectionMode.NONE,
      },
    },
    responses: {
      blockFolder: {
        responsePath: "/documents/rules",
        responseProtectionMode: CortexProtectionMode.BLOCK,
      },
    },
  },
});

export type CortexProtectRequestInput = typeof POST.types.RequestInput;
export type CortexProtectResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
