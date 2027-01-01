/**
 * Platform catalog sync - Definition
 * POST (daily task, admin): write every plan and credit pack from the pricing
 * config into catalog_products with one price per currency. Idempotent by SKU.
 * Client+server safe. No server imports.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  responseField,
  widgetField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const PlatformCatalogSyncWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PlatformCatalogSyncWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["products", "catalog", "platform-sync"],
  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  icon: "refresh-cw",
  category: "products",
  subCategory: "Catalog Management",
  tags: ["tags.products", "tags.admin"],
  aliases: ["products-platform-sync"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],

  fields: customWidgetObject({
    render: PlatformCatalogSyncWidget,
    usage: { request: "data", response: true } as const,
    children: {
      formAlert: widgetField(scopedTranslation, {
        type: WidgetType.FORM_ALERT,
        usage: { request: "data" },
      }),
      companies: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.companies",
        schema: z.coerce.number(),
      }),
      created: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.created",
        schema: z.coerce.number(),
      }),
      updated: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.updated",
        schema: z.coerce.number(),
      }),
      prices: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.prices",
        schema: z.coerce.number(),
      }),
      deactivated: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.deactivated",
        schema: z.coerce.number(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title",
      description: "errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title",
      description: "errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title",
      description: "errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title",
      description: "errors.notFound.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title",
      description: "errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title",
      description: "errors.server.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title",
      description: "errors.network.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title",
      description: "errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title",
      description: "errors.unsavedChanges.description",
    },
  },
  successTypes: {
    title: "success.title",
    description: "success.description",
  },
  examples: {
    responses: {
      default: {
        companies: 1,
        created: 0,
        updated: 2,
        prices: 24,
        deactivated: 1,
      },
    },
  },
});

export type PlatformCatalogSyncResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
