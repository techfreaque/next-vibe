import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import type { EndpointLogger } from "next-vibe/logger/types";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  SUBSCRIPTIONS,
  subscriptionSchema,
} from "../../ai-stream/providers/native-agent/accounts/schema";
import { claudeAccountUsageSchema } from "../../ai-stream/providers/native-agent/quota/schema";
import { codingAgentErrorTypes, codingAgentRoles } from "../fields";
import { scopedTranslation } from "../i18n";

const ClaudeAccountsWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.ClaudeAccountsWidget,
  })),
);
const ClaudeAccountSignInWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.ClaudeAccountSignInWidget,
  })),
);
const ClaudeAccountRemoveWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.ClaudeAccountRemoveWidget,
  })),
);

async function refetchAccounts(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, providers] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../../ai-providers/definition"),
  ]);
  await apiClient.refetchEndpointVariants(providers.default.GET, logger);
  await apiClient.refetchEndpointVariants(GET, logger);
}

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "coding-agent", "accounts"],
  aliases: ["coding-agent-accounts"],
  title: "codingAgent.accounts.title",
  titleShort: "codingAgent.accounts.title",
  description: "codingAgent.accounts.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["codingAgent.tags.tasks"],
  icon: "users",
  allowedRoles: codingAgentRoles,
  streamTimeoutMs: 65_000,
  fields: customWidgetObject({
    render: ClaudeAccountsWidget,
    usage: { request: "data", response: true },
    children: {
      refresh: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "codingAgent.accounts.refresh",
        description: "codingAgent.accounts.refreshDescription",
        schema: z.boolean().optional(),
      }),
      accounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "codingAgent.accounts.title",
        schema: z.array(claudeAccountUsageSchema),
      }),
    },
  }),
  errorTypes: codingAgentErrorTypes,
  successTypes: {
    title: "codingAgent.accounts.title",
    description: "codingAgent.accounts.description",
  },
  examples: {
    requests: { default: {} },
    responses: {
      default: {
        accounts: [
          {
            id: "main",
            email: "first@example.com",
            signedIn: true,
            next: false,
            weekly: {
              usedPercent: 62,
              resetsAt: "2026-12-08T18:00:00Z",
              targetPercent: 50,
            },
            fiveHour: null,
            capturedAt: "2026-12-05T06:00:00Z",
            stale: false,
            probeError: null,
            reason: "pace",
          },
          {
            id: "2",
            email: "second@example.com",
            signedIn: true,
            next: true,
            weekly: {
              usedPercent: 30,
              resetsAt: "2026-12-07T18:00:00Z",
              targetPercent: 64.29,
            },
            fiveHour: null,
            capturedAt: "2026-12-05T06:00:00Z",
            stale: false,
            probeError: null,
            reason: null,
          },
        ],
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "coding-agent", "accounts"],
  aliases: ["coding-agent-account-sign-in"],
  title: "codingAgent.accounts.signIn.title",
  titleShort: "codingAgent.accounts.signIn.title",
  description: "codingAgent.accounts.signIn.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["codingAgent.tags.tasks"],
  icon: "user-plus",
  allowedRoles: codingAgentRoles,
  streamTimeoutMs: 125_000,
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: ({ logger }) => refetchAccounts(logger),
    },
  },
  fields: customWidgetObject({
    render: ClaudeAccountSignInWidget,
    usage: { request: "data", response: true },
    children: {
      provider: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "codingAgent.accounts.signIn.provider",
        description: "codingAgent.accounts.signIn.providerDescription",
        options: SUBSCRIPTIONS.map((provider) => ({
          value: provider,
          label: `codingAgent.accounts.providers.${provider}` as const,
        })),
        schema: subscriptionSchema.optional(),
      }),
      finish: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "codingAgent.accounts.signIn.finish",
        description: "codingAgent.accounts.signIn.finishDescription",
        schema: z.boolean().optional(),
      }),
      account: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "codingAgent.accounts.account",
        description: "codingAgent.accounts.signIn.accountDescription",
        schema: z.string().optional(),
      }),
      code: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "codingAgent.accounts.signIn.code",
        description: "codingAgent.accounts.signIn.codeDescription",
        // One line: it is typed into the login's terminal input.
        schema: z
          .string()
          .regex(/^\s*\S*\s*$/)
          .max(2000)
          .optional(),
      }),
      accountOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "codingAgent.accounts.account",
        schema: z.string(),
      }),
      url: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "codingAgent.accounts.signIn.openLink",
        schema: z.string().nullable(),
      }),
      userCode: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "codingAgent.accounts.signIn.userCode",
        schema: z.string().nullable(),
      }),
      email: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "codingAgent.accounts.email",
        schema: z.string().nullable(),
      }),
    },
  }),
  errorTypes: codingAgentErrorTypes,
  successTypes: {
    title: "codingAgent.accounts.signIn.title",
    description: "codingAgent.accounts.signIn.description",
  },
  examples: {
    requests: {
      default: {},
      finish: { account: "2", code: "code-from-the-browser" },
      codex: { provider: "codex" },
      finishCodex: { provider: "codex", finish: true },
    },
    responses: {
      default: {
        accountOut: "2",
        url: "https://claude.ai/oauth/authorize?example",
        userCode: null,
        email: null,
      },
      finish: {
        accountOut: "2",
        url: null,
        userCode: null,
        email: "second@example.com",
      },
      codex: {
        accountOut: "codex",
        url: "https://auth.openai.com/codex/device",
        userCode: "ABCD-12345",
        email: null,
      },
      finishCodex: {
        accountOut: "codex",
        url: null,
        userCode: null,
        email: null,
      },
    },
  },
});

const { DELETE } = createEndpoint({
  scopedTranslation,
  method: Methods.DELETE,
  path: ["vibe", "agent", "coding-agent", "accounts"],
  aliases: ["coding-agent-account-remove"],
  title: "codingAgent.accounts.remove.title",
  titleShort: "codingAgent.accounts.remove.title",
  description: "codingAgent.accounts.remove.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["codingAgent.tags.tasks"],
  icon: "trash",
  allowedRoles: codingAgentRoles,
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: ({ logger }) => refetchAccounts(logger),
    },
  },
  fields: customWidgetObject({
    render: ClaudeAccountRemoveWidget,
    usage: { request: "data", response: true },
    children: {
      account: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "codingAgent.accounts.account",
        description: "codingAgent.accounts.remove.accountDescription",
        schema: z.string().min(1),
      }),
      removed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "codingAgent.accounts.remove.done",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: codingAgentErrorTypes,
  successTypes: {
    title: "codingAgent.accounts.remove.title",
    description: "codingAgent.accounts.remove.done",
  },
  examples: {
    requests: { default: { account: "2" } },
    responses: { default: { removed: true } },
  },
});

export type ClaudeAccountsResponse = typeof GET.types.ResponseOutput;
export type ClaudeAccountSignInRequest = typeof POST.types.RequestOutput;
export type ClaudeAccountSignInResponse = typeof POST.types.ResponseOutput;
export type ClaudeAccountRemoveRequest = typeof DELETE.types.RequestOutput;
export type ClaudeAccountRemoveResponse = typeof DELETE.types.ResponseOutput;
export default { GET, POST, DELETE };
