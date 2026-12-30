import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole, type UserRoleValue } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const render = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.PublicDocumentWidget,
  })),
);

const fields = {
  locale: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "locale",
    schema: z.string().optional(),
  }),
  body: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "body",
    schema: z.string(),
  }),
};

const documentFields = customWidgetObject({
  render,
  usage: { request: "data", response: true },
  children: fields,
});

const sitemapFields = customWidgetObject({
  render,
  usage: { request: "data", response: true },
  children: {
    ...fields,
    type: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "section",
      schema: z.string().optional(),
    }),
  },
});

const allowedRoles: readonly UserRoleValue[] = [
  UserRole.PUBLIC,
  UserRole.CUSTOMER,
  UserRole.ADMIN,
];

type PublicDocumentDefinition = ReturnType<
  typeof createEndpoint<
    Methods.GET,
    typeof allowedRoles,
    typeof scopedTranslation.ScopedTranslationKey,
    typeof documentFields | typeof sitemapFields
  >
>;

export function createPublicDocument(config: {
  path: string;
  title: "sitemap" | "llms" | "llmsFull" | "changelog" | "diary";
  alias: string;
  contentType: string;
  cacheControl: string;
  supportsSections?: boolean;
}): PublicDocumentDefinition {
  const error = { title: config.title, description: "error" } satisfies {
    title: typeof scopedTranslation.ScopedTranslationKey;
    description: typeof scopedTranslation.ScopedTranslationKey;
  };
  return createEndpoint({
    method: Methods.GET,
    path: [config.path],
    http: {
      mount: "root",
      text: {
        contentType: config.contentType,
        cacheControl: config.cacheControl,
      },
    },
    title: config.title,
    titleShort: config.title,
    description: "description",
    tags: [config.title],
    category: "publishing",
    icon: "book-open",
    aliases: [config.alias],
    allowedRoles,
    scopedTranslation,
    fields: config.supportsSections ? sitemapFields : documentFields,
    errorTypes: {
      [EndpointErrorTypes.VALIDATION_FAILED]: error,
      [EndpointErrorTypes.NETWORK_ERROR]: error,
      [EndpointErrorTypes.UNAUTHORIZED]: error,
      [EndpointErrorTypes.FORBIDDEN]: error,
      [EndpointErrorTypes.NOT_FOUND]: {
        title: config.title,
        description: "notFound",
      },
      [EndpointErrorTypes.SERVER_ERROR]: error,
      [EndpointErrorTypes.UNKNOWN_ERROR]: error,
      [EndpointErrorTypes.UNSAVED_CHANGES]: error,
      [EndpointErrorTypes.CONFLICT]: error,
    },
    successTypes: { title: config.title, description: "description" },
    examples: {
      requests: { default: {} },
      responses: { default: { body: "" } },
    },
  });
}
