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
import { scopedTranslation } from "../i18n";
import {
  providerChangeRoles,
  providerErrorTypes,
  providerRoles,
} from "../shared";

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
    import("../definition"),
  ]);
  await apiClient.refetchEndpointVariants(providers.default.GET, logger);
  await apiClient.refetchEndpointVariants(GET, logger);
}

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "ai-providers", "accounts"],
  aliases: ["agent-accounts", "coding-agent-accounts"],
  title: "accounts.title",
  titleShort: "accounts.title",
  description: "accounts.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["tags.providers"],
  icon: "users",
  allowedRoles: providerRoles,
  streamTimeoutMs: 65_000,
  fields: customWidgetObject({
    render: ClaudeAccountsWidget,
    usage: { request: "data", response: true },
    children: {
      refresh: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "accounts.refresh",
        description: "accounts.refreshDescription",
        schema: z.boolean().optional(),
      }),
      accounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "accounts.title",
        schema: z.array(claudeAccountUsageSchema),
      }),
    },
  }),
  errorTypes: providerErrorTypes,
  successTypes: {
    title: "accounts.title",
    description: "accounts.description",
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
  path: ["vibe", "agent", "ai-providers", "accounts"],
  aliases: ["agent-account-sign-in", "coding-agent-account-sign-in"],
  title: "accounts.signIn.title",
  titleShort: "accounts.signIn.title",
  description: "accounts.signIn.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["tags.providers"],
  icon: "user-plus",
  allowedRoles: providerChangeRoles,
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
        label: "accounts.signIn.provider",
        description: "accounts.signIn.providerDescription",
        options: SUBSCRIPTIONS.map((provider) => ({
          value: provider,
          label: `accounts.providers.${provider}` as const,
        })),
        schema: subscriptionSchema.optional(),
      }),
      finish: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "accounts.signIn.finish",
        description: "accounts.signIn.finishDescription",
        schema: z.boolean().optional(),
      }),
      account: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "accounts.account",
        description: "accounts.signIn.accountDescription",
        schema: z.string().optional(),
      }),
      code: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "accounts.signIn.code",
        description: "accounts.signIn.codeDescription",
        // One line: it is typed into the login's terminal input.
        schema: z
          .string()
          .regex(/^\s*\S*\s*$/)
          .max(2000)
          .optional(),
      }),
      accountOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "accounts.account",
        schema: z.string(),
      }),
      url: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "accounts.signIn.openLink",
        schema: z.string().nullable(),
      }),
      userCode: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "accounts.signIn.userCode",
        schema: z.string().nullable(),
      }),
      email: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "accounts.email",
        schema: z.string().nullable(),
      }),
    },
  }),
  errorTypes: providerErrorTypes,
  successTypes: {
    title: "accounts.signIn.title",
    description: "accounts.signIn.description",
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
  path: ["vibe", "agent", "ai-providers", "accounts"],
  aliases: ["agent-account-remove", "coding-agent-account-remove"],
  title: "accounts.remove.title",
  titleShort: "accounts.remove.title",
  description: "accounts.remove.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["tags.providers"],
  icon: "trash",
  allowedRoles: providerChangeRoles,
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
        label: "accounts.account",
        description: "accounts.remove.accountDescription",
        schema: z.string().min(1),
      }),
      removed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "accounts.remove.done",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: providerErrorTypes,
  successTypes: {
    title: "accounts.remove.title",
    description: "accounts.remove.done",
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
