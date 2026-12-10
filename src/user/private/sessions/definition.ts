/**
 * User Session Management API Endpoint Definitions
 * Allows users to list, create, and revoke their own sessions.
 * Named sessions can be used as long-lived tokens for programmatic access (agents).
 */

import {
  dateSchema,
  translatedValueSchema,
} from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { USER_SESSIONS_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const UserSessionsContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.UserSessionsContainer })),
);

const ALLOWED_ROLES = [
  UserRole.CUSTOMER,
  UserRole.ADMIN,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
  UserRole.AI_TOOL_OFF,
] as const;

// ── Shared error types ──────────────────────────────────────────────────────
const SESSION_ERROR_TYPES = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "create.errors.validation.title",
    description: "create.errors.validation.description",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "create.errors.unauthorized.title",
    description: "create.errors.unauthorized.description",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "create.errors.server.title",
    description: "create.errors.server.description",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "create.errors.unknown.title",
    description: "create.errors.unknown.description",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "create.errors.network.title",
    description: "create.errors.network.description",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "create.errors.forbidden.title",
    description: "create.errors.forbidden.description",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "create.errors.notFound.title",
    description: "create.errors.notFound.description",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "create.errors.conflict.title",
    description: "create.errors.conflict.description",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "create.errors.conflict.title",
    description: "create.errors.conflict.description",
  },
} as const;

// ── GET /user/private/sessions - list sessions ──────────────────────────────
const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["user", "private", "sessions"],
  aliases: [USER_SESSIONS_ALIAS] as const,
  title: "list.title",
  titleShort: "list.titleShort",
  description: "list.description",
  icon: "key",
  category: "account",
  tags: ["list.tag"],
  // Own data: listed in Settings for every signed-in user.
  ui: { scope: "self" },
  allowedRoles: ALLOWED_ROLES,
  defaultWebPinned: ALLOWED_ROLES,
  fields: customWidgetObject({
    render: UserSessionsContainer,
    usage: { response: true } as const,
    children: {
      sessions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.sessions",
        schema: z.array(
          z.object({
            id: z.string().uuid(),
            name: z.string().nullable(),
            createdAt: dateSchema,
            expiresAt: dateSchema,
            isCurrentSession: z.boolean(),
          }),
        ),
      }),
    },
  }),
  errorTypes: SESSION_ERROR_TYPES,
  successTypes: {
    title: "list.success.title",
    description: "list.success.description",
  },
  examples: {
    responses: {
      default: {
        sessions: [],
      },
    },
  },
});

// ── POST /user/private/sessions - create named session ──────────────────────
const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["user", "private", "sessions"],
  title: "create.title",
  titleShort: "create.titleShort",
  description: "create.description",
  icon: "key",
  category: "account",
  tags: ["create.tag"],
  allowedRoles: ALLOWED_ROLES,
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "create.title",
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { request: "data", response: true } as const,
    children: {
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "create.form.name",
        description: "create.form.namePlaceholder",
        schema: z.string().min(1).max(100),
      }),
      token: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.token",
        schema: z.string(),
      }),
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.id",
        schema: z.string().uuid(),
      }),
      sessionName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.name",
        schema: z.string(),
      }),
      message: responseField(scopedTranslation, {
        type: WidgetType.ALERT,
        label: "create.response.message",
        schema: translatedValueSchema,
      }),
    },
  }),
  errorTypes: SESSION_ERROR_TYPES,
  successTypes: {
    title: "create.success.title",
    description: "create.success.description",
  },
  examples: {
    requests: {
      default: { name: "My agent bot" },
    },
    responses: {
      default: {
        token: "eyJ...",
        id: "00000000-0000-0000-0000-000000000000",
        sessionName: "My agent bot",
        message: "create.response.message",
      },
    },
  },
});

const sessionsEndpoints = { GET, POST } as const;
export default sessionsEndpoints;

export type SessionsGetRequestInput = typeof GET.types.RequestInput;
export type SessionsGetRequestOutput = typeof GET.types.RequestOutput;
export type SessionsGetResponseInput = typeof GET.types.ResponseInput;
export type SessionsGetResponseOutput = typeof GET.types.ResponseOutput;

export type SessionsPostRequestInput = typeof POST.types.RequestInput;
export type SessionsPostRequestOutput = typeof POST.types.RequestOutput;
export type SessionsPostResponseInput = typeof POST.types.ResponseInput;
export type SessionsPostResponseOutput = typeof POST.types.ResponseOutput;
