import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["leads", "analytics", "visitor-facts"],
  aliases: ["visitor-facts-refresh"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "analytics",
  icon: "refresh-cw",
  tags: ["tag"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "title",
    description: "description",
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      rebuild: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "rebuild",
        description: "rebuildHint",
        schema: z.boolean().optional().default(false),
      }),
      written: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "written",
        schema: z.number().int().nonnegative(),
      }),
      removed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "removed",
        schema: z.number().int().nonnegative(),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.title",
      description: "errors.admin",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.title",
      description: "errors.admin",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.title",
      description: "errors.server",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.title",
      description: "errors.server",
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.title",
      description: "errors.input",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.title",
      description: "errors.server",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.title",
      description: "errors.server",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.title",
      description: "errors.server",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.title",
      description: "errors.server",
    },
  },
  successTypes: { title: "done", description: "description" },
  examples: {
    requests: { default: { rebuild: false } },
    responses: { default: { written: 1840, removed: 2 } },
  },
});

export type VisitorFactsRequest = typeof POST.types.RequestOutput;
export type VisitorFactsResponse = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
