/**
 * Sign in to a site in the shared browser
 *
 * Only a person signs in. This opens the page for them and tells when it is done.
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

import { scopedTranslation } from "../i18n";
import { browserInstanceIdField } from "../shared/instance-id-field";

const BrowserWidget = lazyWidget(() =>
  import("../shared/widget").then((m) => ({ default: m.BrowserToolWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["browser", "sign-in"],
  aliases: ["browser-sign-in"] as const,
  title: "sign-in.title",
  titleShort: "sign-in.titleShort",
  description: "sign-in.description",
  category: "ai",
  subCategory: "Browser",
  icon: "log-in",
  tags: ["tags.browserAutomation", "tags.navigationAutomation"],

  allowedRoles: [UserRole.ADMIN, UserRole.PRODUCTION_OFF],

  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: BrowserWidget,
    children: {
      url: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "sign-in.form.url.label",
        description: "sign-in.form.url.description",
        placeholder: "sign-in.form.url.placeholder",
        columns: 12,
        schema: z
          .url({ protocol: /^https?$/ })
          .describe(
            "The site's sign-in page, for example https://github.com/login. A page that leads on after the sign-in shows best whether the login is there.",
          ),
      }),

      instanceId: browserInstanceIdField,

      // Response fields
      success: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.boolean().describe("Whether the call succeeded"),
      }),
      result: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z
          .array(
            z.object({
              type: z.string().describe("Content type (text or image)"),
              text: z.string().optional().describe("Text content"),
              data: z.string().optional().describe("Base64 encoded data"),
              mimeType: z.string().optional().describe("MIME type for data"),
            }),
          )
          .optional()
          .describe("MCP content blocks returned by the tool"),
      }),
      signedIn: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z
          .boolean()
          .describe(
            "True: the shared browser is signed in to the site. False: the sign-in page is open in a window and waits for a person. Call again afterwards.",
          ),
      }),
    },
  }),
  examples: {
    requests: {
      default: { url: "https://github.com/login" },
    },
    responses: {
      default: {
        success: true,
        signedIn: false,
        result: [
          {
            type: "text",
            text: "Not signed in. The sign-in page is open in the browser window: Sign in to GitHub (https://github.com/login).",
          },
        ],
      },
    },
  },
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title",
      description: "errors.validation.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title",
      description: "errors.network.description",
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
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.serverError.title",
      description: "errors.serverError.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title",
      description: "errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title",
      description: "errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title",
      description: "errors.conflict.description",
    },
  },
  successTypes: {
    title: "success.title",
    description: "success.description",
  },
});

export type BrowserSignInRequestInput = typeof POST.types.RequestInput;
export type BrowserSignInRequestOutput = typeof POST.types.RequestOutput;
export type BrowserSignInResponseInput = typeof POST.types.ResponseInput;
export type BrowserSignInResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { POST };
export default endpoints;
