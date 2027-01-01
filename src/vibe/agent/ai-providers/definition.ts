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

import { subscriptionStateSchema } from "../ai-stream/providers/native-agent/accounts/schema";
import {
  claudeAccountUsageSchema,
  providerPolicySummarySchema,
  quotaProbeErrorSchema,
  quotaProviderSchema,
  quotaWindowSchema,
} from "../ai-stream/providers/native-agent/quota/schema";
import { providerFactsSchema } from "./facts/schema";
import { scopedTranslation } from "./i18n";
import { ownServerSchema } from "./own-servers/schema";
import { providerBalanceSchema, providerKeyStatusSchema } from "./schema";
import {
  providerChangeRoles,
  providerErrorTypes,
  providerRoles,
} from "./shared";

const AiProvidersWidget = lazyWidget(() =>
  import("./widget").then((module) => ({ default: module.AiProvidersWidget })),
);
const AiProviderKeyWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.AiProviderKeyWidget,
  })),
);
const AiProviderKeyRemoveWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.AiProviderKeyRemoveWidget,
  })),
);

async function refetchProviders(logger: EndpointLogger): Promise<void> {
  const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
  await apiClient.refetchEndpointVariants(GET, logger);
}

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "ai-providers"],
  aliases: ["ai-providers"],
  title: "list.title",
  titleShort: "list.title",
  description: "list.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["tags.providers"],
  icon: "key",
  allowedRoles: providerRoles,
  streamTimeoutMs: 90_000,
  fields: customWidgetObject({
    render: AiProvidersWidget,
    usage: { request: "data", response: true },
    children: {
      refresh: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "list.refresh",
        description: "list.refreshDescription",
        schema: z.boolean().optional(),
      }),
      subscriptions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.subscriptions",
        schema: z.array(subscriptionStateSchema),
      }),
      quotas: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.quotas",
        schema: z.array(
          z.object({
            provider: quotaProviderSchema,
            capturedAt: z.string().nullable(),
            snapshotAgeHours: z.number().nonnegative().nullable(),
            stale: z.boolean(),
            weekly: quotaWindowSchema.nullable(),
            fiveHour: quotaWindowSchema.nullable(),
            probeError: quotaProbeErrorSchema.nullable().optional(),
            policy: providerPolicySummarySchema.optional(),
            accounts: z.array(claudeAccountUsageSchema).optional(),
          }),
        ),
      }),
      keys: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.keys",
        schema: z.array(providerKeyStatusSchema),
      }),
      servers: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.servers",
        schema: z.array(ownServerSchema),
      }),
      facts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.facts",
        schema: z.array(providerFactsSchema),
      }),
      writable: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.writable",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: providerErrorTypes,
  successTypes: { title: "list.title", description: "list.description" },
  examples: {
    requests: { default: {}, refresh: { refresh: true } },
    responses: {
      default: {
        subscriptions: [
          {
            provider: "claude-code",
            installed: true,
            signedIn: true,
            email: "first@example.com",
          },
          { provider: "codex", installed: true, signedIn: false, email: null },
        ],
        quotas: [
          {
            provider: "claude-code",
            capturedAt: "2026-12-05T06:00:00Z",
            snapshotAgeHours: 0.2,
            stale: false,
            weekly: {
              usedPercent: 62,
              resetsAt: "2026-12-08T18:00:00Z",
              targetPercent: 50,
            },
            fiveHour: null,
          },
        ],
        keys: [
          {
            envKey: "OPENROUTER_API_KEY",
            name: "OpenRouter",
            group: "chat",
            accountUrl: "https://openrouter.ai/keys",
            state: "low",
            balance: {
              amount: 3.2,
              unit: "usd",
              lowBelow: 5,
              readAt: "2026-12-05T06:00:00Z",
            },
            pausedUntil: null,
            detail: null,
          },
        ],
        servers: [
          {
            id: "5f0c7a52-6f0e-4d2b-8a55-0c1b1f7f3a10",
            name: "Server in the basement",
            baseUrl: "http://192.0.2.10:8000/v1",
            hasKey: false,
            models: [],
          },
        ],
        facts: [
          {
            provider: "OPENROUTER_API_KEY",
            country: "US",
            agreement: "requested",
            agreementDate: null,
            agreementUrl: null,
            note: null,
          },
        ],
        writable: true,
      },
    },
  },
});

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["vibe", "agent", "ai-providers"],
  aliases: ["ai-provider-key"],
  title: "key.title",
  titleShort: "key.title",
  description: "key.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["tags.providers"],
  icon: "key",
  allowedRoles: providerChangeRoles,
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: ({ logger }) => refetchProviders(logger),
    },
  },
  fields: customWidgetObject({
    render: AiProviderKeyWidget,
    usage: { request: "data", response: true },
    children: {
      envKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "key.envKey",
        description: "key.envKeyDescription",
        schema: z.string().min(1),
      }),
      apiKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.PASSWORD,
        label: "key.apiKey",
        description: "key.apiKeyDescription",
        schema: z
          .string()
          .regex(/^\s*\S+\s*$/)
          .max(4000),
      }),
      name: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "key.provider",
        schema: z.string(),
      }),
      checked: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "key.checked",
        schema: z.boolean(),
      }),
      balance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "key.balance",
        schema: providerBalanceSchema.nullable(),
      }),
    },
  }),
  errorTypes: providerErrorTypes,
  successTypes: { title: "key.title", description: "key.saved" },
  examples: {
    requests: {
      default: { envKey: "OPENROUTER_API_KEY", apiKey: "your-api-key" },
    },
    responses: {
      default: { name: "OpenRouter", checked: true, balance: null },
    },
  },
});

const { DELETE } = createEndpoint({
  scopedTranslation,
  method: Methods.DELETE,
  path: ["vibe", "agent", "ai-providers"],
  aliases: ["ai-provider-key-remove"],
  title: "key.remove.title",
  titleShort: "key.remove.title",
  description: "key.remove.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["tags.providers"],
  icon: "trash",
  allowedRoles: providerChangeRoles,
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: ({ logger }) => refetchProviders(logger),
    },
  },
  fields: customWidgetObject({
    render: AiProviderKeyRemoveWidget,
    usage: { request: "data", response: true },
    children: {
      envKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "key.envKey",
        description: "key.envKeyDescription",
        schema: z.string().min(1),
      }),
      name: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "key.provider",
        schema: z.string(),
      }),
    },
  }),
  errorTypes: providerErrorTypes,
  successTypes: { title: "key.remove.title", description: "key.remove.done" },
  examples: {
    requests: { default: { envKey: "OPENROUTER_API_KEY" } },
    responses: { default: { name: "OpenRouter" } },
  },
});

export type AiProvidersRequest = typeof GET.types.RequestOutput;
export type AiProvidersResponse = typeof GET.types.ResponseOutput;
export type AiProviderKeyRequest = typeof PATCH.types.RequestOutput;
export type AiProviderKeyResponse = typeof PATCH.types.ResponseOutput;
export type AiProviderKeyRemoveRequest = typeof DELETE.types.RequestOutput;
export type AiProviderKeyRemoveResponse = typeof DELETE.types.ResponseOutput;
export default { GET, PATCH, DELETE };
