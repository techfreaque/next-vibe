/**
 * POST /v1/chat/completions - OpenAI-compatible chat completions.
 * Served at /api/<locale>/v1/chat/completions, authenticated by API key only.
 * The handler answers with the raw OpenAI body (JSON or SSE); the declared
 * response is nominal.
 */

import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { cacheControlSchema } from "next-vibe/agent/ai-stream/providers/wire/prompt-cache";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../i18n";
import { V1_CHAT_COMPLETIONS_ALIAS } from "../../shared/constants";
import { V1_ERROR_TYPES } from "../../shared/error-types";

const contentPartSchema = z.union([
  z.object({
    type: z.literal("text"),
    text: z.string(),
    cache_control: cacheControlSchema.optional(),
  }),
  z.object({
    type: z.literal("image_url"),
    cache_control: cacheControlSchema.optional(),
    image_url: z.union([z.string(), z.object({ url: z.string() })]),
  }),
]);

const toolCallSchema = z.object({
  cache_control: cacheControlSchema.optional(),
  id: z.string().min(1),
  type: z.literal("function"),
  function: z.object({ name: z.string().min(1), arguments: z.string() }),
});

export const openAiMessageSchema = z.object({
  cache_control: cacheControlSchema.optional(),
  role: z.enum(["system", "developer", "user", "assistant", "tool"]),
  content: z
    .union([z.string(), z.array(contentPartSchema)])
    .nullable()
    .optional(),
  name: z.string().optional(),
  /** assistant messages: the calls the model made in an earlier turn */
  tool_calls: z.array(toolCallSchema).optional(),
  /** tool messages: which call this result answers */
  tool_call_id: z.string().optional(),
});

/** OpenAI function tool: { type: "function", function: { name, description, parameters } } */
export const openAiToolSchema = z.object({
  cache_control: cacheControlSchema.optional(),
  type: z.literal("function"),
  function: z.object({
    name: z
      .string()
      .min(1)
      .max(64)
      .regex(/^[a-zA-Z0-9_-]+$/),
    description: z.string().optional(),
    parameters: z.record(z.string(), z.json()).optional(),
    strict: z.boolean().nullable().optional(),
  }),
});

export const openAiToolChoiceSchema = z.union([
  z.enum(["none", "auto", "required"]),
  z.object({
    type: z.literal("function"),
    function: z.object({ name: z.string().min(1) }),
  }),
]);

export type OpenAiTool = z.infer<typeof openAiToolSchema>;
export type OpenAiToolChoice = z.infer<typeof openAiToolChoiceSchema>;

export type OpenAiMessage = z.infer<typeof openAiMessageSchema>;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["v1", "chat", "completions"],
  aliases: [V1_CHAT_COMPLETIONS_ALIAS] as const,
  title: "completions.post.title",
  titleShort: "completions.post.titleShort",
  description: "completions.post.description",
  icon: "message-square",
  category: "ai",
  subCategory: "Inference",
  tags: ["tags.api"],
  // PUBLIC is allowed so the handler can answer unauthenticated calls with the
  // OpenAI 401 body; it authenticates by API key only (see api-keys/auth.ts).
  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
    UserRole.CLI_OFF,
    UserRole.AI_TOOL_OFF,
    UserRole.SKILL_OFF,
  ] as const,
  timeoutMs: 0,
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "completions.post.title",
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { request: "data", response: true } as const,
    children: {
      cache_control: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "promptCache.label",
        description: "promptCache.description",
        schema: cacheControlSchema.optional(),
      }),
      model: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "completions.post.fields.model.label",
        description: "completions.post.fields.model.description",
        schema: z.string().min(1),
      }),
      messages: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "completions.post.fields.messages.label",
        description: "completions.post.fields.messages.description",
        schema: z.array(openAiMessageSchema).min(1),
      }),
      stream: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "completions.post.fields.stream.label",
        description: "completions.post.fields.stream.description",
        schema: z.boolean().nullish(),
      }),
      stream_options: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "completions.post.fields.streamOptions.label",
        description: "completions.post.fields.streamOptions.description",
        schema: z.object({ include_usage: z.boolean().nullish() }).nullish(),
      }),
      max_tokens: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "completions.post.fields.maxTokens.label",
        description: "completions.post.fields.maxTokens.description",
        schema: z.number().int().positive().nullish(),
      }),
      max_completion_tokens: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "completions.post.fields.maxCompletionTokens.label",
        description: "completions.post.fields.maxCompletionTokens.description",
        schema: z.number().int().positive().nullish(),
      }),
      temperature: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "completions.post.fields.temperature.label",
        description: "completions.post.fields.temperature.description",
        schema: z.number().min(0).max(2).nullish(),
      }),
      top_p: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "completions.post.fields.topP.label",
        description: "completions.post.fields.topP.description",
        schema: z.number().min(0).max(1).nullish(),
      }),
      stop: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "completions.post.fields.stop.label",
        description: "completions.post.fields.stop.description",
        schema: z.union([z.string(), z.array(z.string())]).nullish(),
      }),
      n: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "completions.post.fields.n.label",
        description: "completions.post.fields.n.description",
        schema: z.number().int().positive().nullish(),
      }),
      tools: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "completions.post.fields.tools.label",
        description: "completions.post.fields.tools.description",
        schema: z.array(openAiToolSchema).nullish(),
      }),
      tool_choice: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "completions.post.fields.toolChoice.label",
        description: "completions.post.fields.toolChoice.description",
        schema: openAiToolChoiceSchema.nullish(),
      }),
      parallel_tool_calls: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "completions.post.fields.parallelToolCalls.label",
        description: "completions.post.fields.parallelToolCalls.description",
        schema: z.boolean().nullish(),
      }),
      safety_identifier: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "media.fields.user.label",
        description: "media.fields.user.description",
        schema: z.string().nullish(),
      }),
      user: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "media.fields.user.label",
        description: "media.fields.user.description",
        schema: z.string().nullish(),
      }),
      object: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "completions.post.response.object",
        schema: z.string(),
      }),
    },
  }),
  errorTypes: V1_ERROR_TYPES,
  successTypes: {
    title: "completions.post.success.title",
    description: "completions.post.success.description",
  },
  examples: {
    requests: {
      default: {
        model: ChatModelId.KIMI_K3,
        messages: [{ role: "user", content: "Say hello in five words." }],
      },
    },
    responses: { default: { object: "chat.completion" } },
  },
});

const v1ChatCompletionsEndpoints = { POST } as const;
export default v1ChatCompletionsEndpoints;

export type V1ChatCompletionsPostRequestOutput =
  typeof POST.types.RequestOutput;
export type V1ChatCompletionsPostResponseOutput =
  typeof POST.types.ResponseOutput;
