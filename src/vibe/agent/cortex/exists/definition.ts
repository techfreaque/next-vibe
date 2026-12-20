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

import { CORTEX_MAX_PATH_LENGTH } from "../constants";
import { scopedTranslation } from "./i18n";

export const CORTEX_EXISTS_MAX_PATHS = 32;

const CortexExistsWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexExistsWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "exists"],
  aliases: ["cortex-exists"],
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN],
  title: "post.title",
  titleShort: "post.title",
  description: "post.description",
  icon: "file-text",
  category: "cortex",
  tags: ["tags.cortex"],

  fields: customWidgetObject({
    render: CortexExistsWidget,
    usage: { request: "data", response: true },
    children: {
      paths: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT_ARRAY,
        label: "post.paths",
        schema: z
          .array(z.string().min(1).max(CORTEX_MAX_PATH_LENGTH))
          .min(1)
          .max(CORTEX_EXISTS_MAX_PATHS),
      }),
      results: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.array(
          z.discriminatedUnion("exists", [
            z.object({ path: z.string(), exists: z.literal(false) }),
            z.object({
              path: z.string(),
              exists: z.literal(true),
              resolvedPath: z.string(),
            }),
          ]),
        ),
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
      check: {
        paths: ["/documents/notes/meeting.md", "/documents/missing.md"],
      },
    },
    responses: {
      check: {
        results: [
          {
            path: "/documents/notes/meeting.md",
            exists: true,
            resolvedPath: "/documents/notes/meeting.md",
          },
          { path: "/documents/missing.md", exists: false },
        ],
      },
    },
  },
});

export type CortexExistsRequest = typeof POST.types.RequestOutput;
export type CortexExistsResponse = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
