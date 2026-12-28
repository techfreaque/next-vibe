/**
 * Client Error Log API Definition
 * POST endpoint for client-side components to report errors/warnings for DB persistence.
 * Public - client-side code can call this even when unauthenticated.
 */

import { z } from "zod";

import { createEndpoint } from "../../../core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "../../../core/definition/enums";
import { WidgetDataSchema } from "../../../core/utils/json";
import { UserRole } from "../../../identity/roles/enum";
import { lazyWidget } from "../../../unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "../../../unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "../../../unified-ui/_shared/utils-i18n";
import { CLIENT_LOG_PATH } from "./constants";
import { scopedTranslation } from "./i18n";

const ClientErrorReportWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.ClientErrorReportWidget,
  })),
);

export const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  // Own guard: rows group by fingerprint (a repeat bumps occurrences), and
  // client logs must not depend on the claim table to be recorded.
  idempotencyKey: false,
  path: CLIENT_LOG_PATH,
  aliases: ["report-client-error"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "devTools",
  subCategory: "tasksMonitoring",
  icon: "alert-triangle",
  tags: ["post.tags.monitoring" as const],
  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ],

  fields: customWidgetObject({
    render: ClientErrorReportWidget,
    usage: { request: "data", response: true },
    children: {
      level: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.fields.level.label" as const,
        description: "post.fields.level.description" as const,
        options: [
          {
            value: "error",
            label: "enums.level.error",
          },
          {
            value: "warn",
            label: "enums.level.warn",
          },
        ],
        schema: z.enum(["error", "warn"]),
      }),
      message: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.message.label" as const,
        description: "post.fields.message.description" as const,
        placeholder: "post.fields.message.placeholder" as const,
        schema: z.string().min(1).max(500),
      }),
      metadata: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.metadata.label" as const,
        description: "post.fields.metadata.description" as const,
        // Machine-supplied context (tab id, error details) — no text box can produce it
        hidden: true,
        schema: z.array(WidgetDataSchema).optional(),
      }),
      ok: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.ok.title" as const,
        schema: z.boolean(),
      }),
      // For the person whose page broke: the server found that a file of the
      // page did not arrive as we sent it (release-file.ts).
      notice: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.notice.title" as const,
        schema: z.string().optional(),
      }),
      noticeClose: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.noticeClose.title" as const,
        hidden: true,
        schema: z.string().optional(),
      }),
    },
  }),

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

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
      title: "post.errors.unsavedChanges.titleChanges" as const,
      description: "post.errors.unsavedChanges.titleChanges" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.conflict.title" as const,
      description: "post.errors.conflict.description" as const,
    },
  },

  examples: {
    requests: {
      default: {
        level: "error" as const,
        message: "Unhandled promise rejection",
      },
    },
    responses: {
      default: {
        ok: true,
      },
    },
  },
});

export type ClientLogRequestOutput = typeof POST.types.RequestOutput;
export type ClientLogResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { POST };
export default endpoints;
