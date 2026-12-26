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
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { WhopRuleChange, WhopRuleChangeDB } from "./enum";
import { scopedTranslation } from "./i18n";
import { ManagedWhopRule, WHOP_PREAUTH_RISK_CUTOFF } from "./policy";

const widget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.WhopPaymentRulesWidget,
  })),
);

export const WHOP_PAYMENT_RULES_ALIAS = "whop-payment-rules";

const ruleSchema = z.object({
  key: z.enum(ManagedWhopRule),
  name: z.string(),
  action: z.string(),
  conditions: z.string(),
  change: z.enum(WhopRuleChangeDB),
  ruleId: z.string().nullable(),
  status: z.string().nullable(),
  error: z.string().nullable(),
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "risk", "hold-review"],
  aliases: [WHOP_PAYMENT_RULES_ALIAS] as const,
  title: "title",
  titleShort: "title",
  description: "description",
  category: "payments",
  subCategory: "Providers",
  icon: "shield",
  tags: ["tag"],
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE],
  ui: { kind: "action", job: "get-paid", scope: "platform" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: widget,
    usage: { request: "data", response: true },
    children: {
      apply: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "apply",
        description: "applyHelp",
        schema: z.boolean().default(false),
      }),
      preAuthorizationOnly: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "preAuthorizationOnly",
        schema: z.boolean().default(false),
      }),
      submit: submitButton(scopedTranslation, {
        label: "submit",
        loadingText: "submit",
        usage: { request: "data" },
      }),
      environment: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "environment",
        schema: z.enum(["production", "sandbox"]),
      }),
      applied: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "applied",
        schema: z.boolean(),
      }),
      watchedEmails: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "watchedEmails",
        schema: z.number().int().nonnegative(),
      }),
      rules: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "rules",
        schema: z.array(ruleSchema),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized",
      description: "errors.unauthorized",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden",
      description: "errors.forbidden",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound",
      description: "errors.notFound",
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation",
      description: "errors.validation",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict",
      description: "errors.conflict",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server",
      description: "errors.server",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network",
      description: "errors.network",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsaved",
      description: "errors.unsaved",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown",
      description: "errors.unknown",
    },
  },
  successTypes: { title: "done", description: "done" },
  examples: {
    requests: {
      default: { apply: false, preAuthorizationOnly: false },
      apply: { apply: true, preAuthorizationOnly: true },
    },
    responses: {
      default: {
        environment: "sandbox",
        applied: false,
        watchedEmails: 2,
        rules: [
          {
            key: ManagedWhopRule.PREAUTH_RISK_BLOCK,
            name: "Block payments above the Whop risk cutoff",
            action: "block",
            conditions: `risk_score gt ${WHOP_PREAUTH_RISK_CUTOFF}`,
            change: WhopRuleChange.CREATE,
            ruleId: null,
            status: null,
            error: null,
          },
          {
            key: ManagedWhopRule.CARD_3DS,
            name: "Require 3D Secure on eligible card payments",
            action: "enforce_3ds",
            conditions: "amount_in_usd gte 0",
            change: WhopRuleChange.CREATE,
            ruleId: null,
            status: null,
            error: null,
          },
          {
            key: "avs-review",
            name: "Hold card payments with a failed address check",
            action: "review",
            conditions: "avs_check in [FAIL, PARTIAL]",
            change: WhopRuleChange.CREATE,
            ruleId: null,
            status: null,
            error: null,
          },
          {
            key: "saved-card-watch",
            name: "Hold saved-card payments of new accounts with a failed address check",
            action: "review",
            conditions: "customer_email in [2 addresses]",
            change: WhopRuleChange.CREATE,
            ruleId: null,
            status: null,
            error: null,
          },
        ],
      },
    },
  },
});

export type WhopPaymentRulesRequest = typeof POST.types.RequestOutput;
export type WhopPaymentRulesResponse = typeof POST.types.ResponseOutput;
export default { POST };
