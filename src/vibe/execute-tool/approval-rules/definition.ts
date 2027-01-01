import { z } from "zod";

import { createEndpoint } from "../../core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "../../core/definition/enums";
import { AUDIENCE_ROLES } from "../../identity/roles/audience";
import { UserPermissionRole, UserRole } from "../../identity/roles/enum";
import { lazyWidget } from "../../unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "../../unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "../../unified-ui/_shared/utils-i18n";
import { APPROVAL_RULES_ALIAS, APPROVAL_RULES_SAVE_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const ApprovalRulesWidget = lazyWidget(() =>
  import("./widget").then(({ ApprovalRules }) => ({ default: ApprovalRules })),
);

const rolesSchema = z.array(z.enum(AUDIENCE_ROLES));

const state = {
  rules: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "list.title",
    schema: z.array(
      z.object({
        tool: z.string(),
        /** Null: the tool was removed since. */
        name: z.string().nullable(),
        /** Empty: everybody. */
        roles: rolesSchema,
      }),
    ),
  }),
  audiences: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "list.everyone",
    schema: rolesSchema,
  }),
};

const base = {
  scopedTranslation,
  path: ["vibe", "execute-tool", "approval-rules"],
  category: "ai",
  subCategory: "Tools",
  icon: "shield",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE],
  successTypes: { title: "title", description: "saved" },
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.invalid",
      description: "errors.invalid",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.failed",
      description: "errors.failed",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.adminsOnly",
      description: "errors.adminsOnly",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.adminsOnly",
      description: "errors.adminsOnly",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.invalid",
      description: "errors.invalid",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.failed",
      description: "errors.failed",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.failed",
      description: "errors.failed",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.failed",
      description: "errors.failed",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.failed",
      description: "errors.failed",
    },
  },
} as const;

const example = {
  rules: [
    { tool: "mail-send", name: "Send email", roles: [] },
    {
      tool: "cortex-delete",
      name: "Delete file",
      roles: [UserPermissionRole.CUSTOMER],
    },
  ],
  audiences: [UserPermissionRole.CUSTOMER, UserPermissionRole.ADMIN],
};

const { GET } = createEndpoint({
  ...base,
  method: Methods.GET,
  aliases: [APPROVAL_RULES_ALIAS],
  title: "title",
  titleShort: "title",
  description: "description",
  fields: customWidgetObject({
    render: ApprovalRulesWidget,
    usage: { response: true },
    children: state,
  }),
  examples: { responses: { default: example } },
});

const { PATCH } = createEndpoint({
  ...base,
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE, UserRole.AI_TOOL_OFF],
  method: Methods.PATCH,
  aliases: [APPROVAL_RULES_SAVE_ALIAS],
  title: "save.title",
  titleShort: "save.title",
  description: "save.description",
  fields: customWidgetObject({
    render: ApprovalRulesWidget,
    usage: { request: "data", response: true },
    children: {
      ...state,
      tool: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "add.label",
        description: "save.tool",
        schema: z.string().trim().min(1).max(300),
      }),
      asks: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "title",
        description: "save.asks",
        schema: z.boolean(),
      }),
      roles: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT_ARRAY,
        label: "list.everyone",
        description: "save.roles",
        schema: rolesSchema.default([]),
      }),
    },
  }),
  examples: {
    requests: { default: { tool: "mail-send", asks: true, roles: [] } },
    responses: { default: example },
  },
});

export type ApprovalRulesResponse = typeof GET.types.ResponseOutput;
export type ApprovalRuleSaveRequest = typeof PATCH.types.RequestOutput;
export default { GET, PATCH };
