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

import { ChatModelId } from "../../../ai-stream/models";
import {
  SUBSCRIPTIONS,
  subscriptionSchema,
  subscriptionStateSchema,
} from "../../../ai-stream/providers/native-agent/accounts/schema";
import {
  NATIVE_REASONING_EFFORTS,
  NATIVE_SANDBOX_MODES,
  nativeCwdSchema,
  nativeReasoningEffortSchema,
  nativeSandboxModeSchema,
} from "../../../ai-stream/providers/native-agent/options/schema";
import { vibeCoderSkill } from "../../default-skills/vibe-coder/skill";
import { scopedTranslation } from "./i18n";

const CodingAgentWidget = lazyWidget(() =>
  import("./widget").then((module) => ({ default: module.CodingAgentWidget })),
);
const CodingAgentSavedWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.CodingAgentSavedWidget,
  })),
);

/** The coder variant saved for one subscription. */
const savedAgentSchema = z.object({
  id: z.string(),
  name: z.string(),
  skillId: z.string(),
  modelId: z.enum(ChatModelId),
  cwd: z.string().nullable(),
  sandbox: nativeSandboxModeSchema.nullable(),
  effort: nativeReasoningEffortSchema.nullable(),
});
export type SavedCodingAgent = z.infer<typeof savedAgentSchema>;

/** What is left of the quota a run would spend. */
const codingQuotaSchema = z.object({
  /** Null: nothing current is known. */
  weeklyLeftPercent: z.number().nullable(),
  /** Set while a window is used up. */
  exhaustedUntil: z.string().nullable(),
});
export type CodingQuota = z.infer<typeof codingQuotaSchema>;

const codingAccountSchema = z.object({
  id: z.string(),
  email: z.string().nullable(),
  signedIn: z.boolean(),
  /** The account the next run uses. */
  next: z.boolean(),
  quota: codingQuotaSchema,
});
export type CodingAccount = z.infer<typeof codingAccountSchema>;

const codingSubscriptionSchema = subscriptionStateSchema.extend({
  model: z.string(),
  /** What this CLI can be limited to on this computer. */
  sandboxes: z.array(nativeSandboxModeSchema),
  efforts: z.array(nativeReasoningEffortSchema),
  /** Every model of the subscription. Two of one can spend different quotas. */
  models: z.array(
    z.object({
      id: z.enum(ChatModelId),
      quota: codingQuotaSchema.nullable(),
    }),
  ),
  /** The sign-ins behind the subscription, where there can be several. */
  accounts: z.array(codingAccountSchema),
  agent: savedAgentSchema.nullable(),
});
export type CodingSubscription = z.infer<typeof codingSubscriptionSchema>;

const errorTypes = {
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
    title: "errors.server.title",
    description: "errors.server.description",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title",
    description: "errors.unknown.description",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsaved.title",
    description: "errors.unsaved.description",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title",
    description: "errors.conflict.description",
  },
} as const;

const exampleAgent = {
  id: "claude",
  name: "Claude",
  skillId: vibeCoderSkill.id,
  modelId: ChatModelId.NATIVE_CLAUDE_SONNET_56,
  cwd: "/home/me/projects/shop",
  sandbox: "workspace-write",
  effort: null,
} as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "skills", "favorites", "coding-agent"],
  aliases: ["coding-agent-setup"],
  title: "get.title",
  titleShort: "get.title",
  description: "get.description",
  category: "ai",
  subCategory: "chatFavorites",
  tags: ["tags.setup"],
  icon: "terminal",
  allowedRoles: [UserRole.ADMIN] as const,
  fields: customWidgetObject({
    render: CodingAgentWidget,
    usage: { response: true },
    children: {
      subscriptions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.provider.label",
        schema: z.array(codingSubscriptionSchema),
      }),
      suggestedFolder: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.cwd.label",
        schema: z.string(),
      }),
    },
  }),
  errorTypes,
  successTypes: { title: "get.title", description: "get.description" },
  examples: {
    responses: {
      default: {
        subscriptions: [
          {
            provider: "claude-code",
            installed: true,
            signedIn: true,
            email: "me@example.com",
            model: "Claude Sonnet 5.6",
            sandboxes: ["read-only", "workspace-write", "danger-full-access"],
            efforts: ["low", "medium", "high"],
            models: [
              {
                id: ChatModelId.NATIVE_CLAUDE_SONNET_56,
                quota: { weeklyLeftPercent: 62, exhaustedUntil: null },
              },
            ],
            accounts: [
              {
                id: "main",
                email: "me@example.com",
                signedIn: true,
                next: true,
                quota: { weeklyLeftPercent: 62, exhaustedUntil: null },
              },
            ],
            agent: exampleAgent,
          },
        ],
        suggestedFolder: "/home/me/projects/shop",
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "skills", "favorites", "coding-agent"],
  aliases: ["coding-agent-save"],
  title: "post.title",
  titleShort: "post.title",
  description: "post.description",
  category: "ai",
  subCategory: "chatFavorites",
  tags: ["tags.setup"],
  icon: "terminal",
  allowedRoles: [UserRole.ADMIN] as const,
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
        await apiClient.refetchEndpointVariants(GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: CodingAgentSavedWidget,
    usage: { request: "data", response: true },
    children: {
      provider: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.provider.label",
        description: "fields.provider.description",
        options: SUBSCRIPTIONS.map((provider) => ({
          value: provider,
          label: `subscriptions.${provider}.name` as const,
        })),
        schema: subscriptionSchema,
      }),
      cwd: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.cwd.label",
        description: "fields.cwd.description",
        schema: nativeCwdSchema,
      }),
      sandbox: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.sandbox.label",
        description: "fields.sandbox.description",
        options: NATIVE_SANDBOX_MODES.map((mode) => ({
          value: mode,
          label: `access.${mode}.label` as const,
        })),
        schema: nativeSandboxModeSchema.default("workspace-write"),
      }),
      effort: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.effort.label",
        description: "fields.effort.description",
        options: NATIVE_REASONING_EFFORTS.map((effort) => ({
          value: effort,
          label: `effort.${effort}` as const,
        })),
        schema: nativeReasoningEffortSchema.optional(),
      }),
      agent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.title",
        schema: savedAgentSchema,
      }),
    },
  }),
  errorTypes,
  successTypes: { title: "post.saved", description: "post.description" },
  examples: {
    requests: {
      default: {
        provider: "claude-code",
        cwd: "/home/me/projects/shop",
        sandbox: "workspace-write",
      },
    },
    responses: { default: { agent: exampleAgent } },
  },
});

export type CodingAgentSetupResponse = typeof GET.types.ResponseOutput;
export type CodingAgentSaveRequest = typeof POST.types.RequestOutput;
export type CodingAgentSaveResponse = typeof POST.types.ResponseOutput;

export default { GET, POST } as const;
