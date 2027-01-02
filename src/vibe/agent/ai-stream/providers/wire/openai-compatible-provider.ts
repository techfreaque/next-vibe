/**
 * Shared factory for OpenAI-compatible providers that emulate tool calling via
 * prompt engineering (FreedomGPT, Gab AI, Venice.ai). Each such provider wraps
 * OpenAI's internal chat model with a custom fetch that:
 *   1. converts developer→system and tool→user messages,
 *   2. injects tool instructions into the prompt (native tool calling unsupported),
 *   3. strips tools/tool_choice from the outgoing body,
 *   4. routes streaming responses through the shared tool-call processor.
 *
 * Providers differ only in name/url/key, log tags, whether to wait for usage
 * data, and an optional request-body transform (Venice adds venice_parameters).
 */

import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

import { OpenAIChatLanguageModel } from "@ai-sdk/openai/internal";
import {
  type MetadataExtractor,
  OpenAICompatibleChatLanguageModel,
} from "@ai-sdk/openai-compatible";
import { parseJsonData } from "next-vibe/core/utils/json";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { z } from "zod";

import type { ApiProvider } from "../../../models/models";
import {
  estimateChatRequestChars,
  observeChatBody,
  type UnreportedChatAttemptRecorder,
} from "../../provider-costs/estimated-attempts";
import {
  applyClientCache,
  isJsonRecord,
  parseJsonValue,
} from "../openrouter/routing";
import type { RouteChatRequest } from "../routing/route-failover";
import { logProviderRequest } from "./debug-file-logger";
import { failOkErrorBody } from "./ok-error-body";
import type { ClientPromptCache } from "./prompt-cache";
import { markResponseFailureLogged } from "./provider-failure-receipt";
import {
  MAX_INLINE_PROVIDER_JSON_CHARS,
  processProviderJsonOffThread,
} from "./provider-request-json";
import { surfaceRefusalField } from "./refusal-field";
import { wireMediaBytes, wireMediaChars } from "./request-media";
import {
  type OpenAIResponse,
  processStreamingResponseWithToolCalls,
  type PromptResponseShape,
  RESPONSE_SHAPE_METADATA_KEY,
  streamResponseSchema,
} from "./streaming-tool-call-processor";
import { withBufferedToolCalls } from "./tool-call-delta-buffer";
import {
  convertDeveloperToSystemMessages,
  convertToolMessagesToUserMessages,
  injectToolInstructions,
  keepLastUserTurnLast,
  openAiRequestBodySchema,
} from "./tool-calling-prompt-engineering";
import { readVeniceCostUsd, upstreamCostMetadata } from "./upstream-cost";
import {
  parseContentPolicyRefusal,
  summarizeUpstreamError,
  upstreamErrorResponse,
} from "./upstream-error";

export type JSONValue =
  | string
  | number
  | boolean
  | null
  | JSONValue[]
  | { [key: string]: JSONValue };

type OpenAIRequestBody = z.infer<typeof openAiRequestBodySchema>;

export interface PromptEngineeredProviderConfig {
  clientCache?: ClientPromptCache;
  /** Human-readable label used in error/log messages (e.g. "Venice.ai"). */
  label: string;
  /** Provider slug passed to OpenAIChatLanguageModel + the AI SDK. */
  provider: string;
  /** API key for the Authorization header. */
  apiKey: string | undefined;
  /** Tag passed to logProviderRequest (e.g. "venice-ai"). */
  logTag: string;
  /** Builds the request URL from the SDK-provided path. */
  url: (params: { path: string }) => string;
  /** Whether the streaming processor should wait for usage data (token-billed). */
  waitForUsage: boolean;
  /** Models whose chat template requires the last user turn after system context. */
  placeTrailingSystemBeforeUser?: (modelId: string) => boolean;
  /**
   * Optional extra fields merged into the outgoing request body (after the base
   * `{ ...restBody, messages }`). Receives the parsed request for context.
   */
  extraBodyFields?: (
    parsedBody: OpenAIRequestBody,
  ) => Record<string, JSONValue>;
  nativeTools?: {
    supports: (modelId: string) => boolean;
    metadataExtractor: MetadataExtractor;
  };
  errorStructure?: CompatibleChatConfig["errorStructure"];
  metadataExtractor?: MetadataExtractor;
  /** A local refusal backed by a previous provider response. */
  heldResponse?: (model: string) => Response | undefined;
  /** This supplier uses Cloudflare to inspect chat request text. */
  requestTextFirewall?: boolean;
  observeHttpError?: (
    model: string,
    response: Response,
    body: string,
  ) => Record<string, string | number | null> | undefined;
  /**
   * Set when the provider reports the real cost of each call (Venice
   * `cost.usd`): the cost is attached to the call's provider metadata under
   * this key, so the call bills real cost x markup (see upstream-cost.ts).
   */
  upstreamCostProvider?: ApiProvider.VENICE_AI;
  /**
   * Records a call whose stream ended without a reported cost (cancelled,
   * cut, no usage chunk) at an estimate; see estimated-attempts.ts.
   */
  recordUnreportedAttempt?: UnreportedChatAttemptRecorder;
}

/** The real cost one model call reported, filled in by the custom fetch. */
interface UpstreamCostCapture {
  costUsd: number | null;
  /** Shape of the streamed response, read into the finish part. */
  responseShape: PromptResponseShape | null;
  promptTools: CallOptions["tools"];
  toolsDisabled: boolean;
}

/**
 * Per-call cost capture: each doGenerate/doStream runs its fetch inside its
 * own store, so concurrent calls on one model never mix their costs.
 */
const upstreamCostCalls = new AsyncLocalStorage<UpstreamCostCapture>();

type ChatConfig = ConstructorParameters<typeof OpenAIChatLanguageModel>[1];
type CompatibleChatConfig = ConstructorParameters<
  typeof OpenAICompatibleChatLanguageModel
>[1];
type CallOptions = Parameters<OpenAICompatibleChatLanguageModel["doStream"]>[0];
type GenerateResult = Awaited<
  ReturnType<OpenAICompatibleChatLanguageModel["doGenerate"]>
>;
type StreamResult = Awaited<
  ReturnType<OpenAICompatibleChatLanguageModel["doStream"]>
>;
type StreamPart =
  StreamResult["stream"] extends ReadableStream<infer Part> ? Part : never;

function preparePromptEngineeredCall(options: CallOptions): {
  capture: UpstreamCostCapture;
  sdkOptions: CallOptions;
} {
  // Venice sees function schemas in its prompt. The SDK's native tool
  // serialization would strip properties such as dictionary key constraints.
  return {
    capture: {
      costUsd: null,
      responseShape: null,
      promptTools: options.tools,
      toolsDisabled: options.toolChoice?.type === "none",
    },
    sdkOptions: {
      ...options,
      tools: options.tools?.filter((tool) => tool.type !== "function"),
      toolChoice: undefined,
    },
  };
}

/**
 * OpenAI-compatible chat model that attaches the call's reported upstream cost
 * to the result / finish part provider metadata and surfaces reasoning deltas
 * (`delta.reasoning_content` / `delta.reasoning`, which OpenAI's own chat model
 * drops). The response schema strips unknown fields (like Venice's `cost`), so
 * the custom fetch captures it on the side.
 */
class UpstreamCostChatModel extends OpenAICompatibleChatLanguageModel {
  private readonly costProvider: ApiProvider.VENICE_AI;

  constructor(
    modelId: string,
    chatConfig: CompatibleChatConfig,
    costProvider: ApiProvider.VENICE_AI,
  ) {
    super(modelId, chatConfig);
    this.costProvider = costProvider;
  }

  override async doGenerate(options: CallOptions): Promise<GenerateResult> {
    const { capture, sdkOptions } = preparePromptEngineeredCall(options);
    const result = await upstreamCostCalls.run(capture, () =>
      super.doGenerate(sdkOptions),
    );
    const costMetadata = upstreamCostMetadata(
      this.costProvider,
      capture.costUsd,
    );
    return costMetadata
      ? {
          ...result,
          providerMetadata: { ...result.providerMetadata, ...costMetadata },
        }
      : result;
  }

  override async doStream(options: CallOptions): Promise<StreamResult> {
    const { capture, sdkOptions } = preparePromptEngineeredCall(options);
    const result = await upstreamCostCalls.run(capture, () =>
      super.doStream(sdkOptions),
    );
    const costProvider = this.costProvider;
    return {
      ...result,
      stream: result.stream.pipeThrough(
        new TransformStream<StreamPart, StreamPart>({
          transform(part, controller): void {
            // The cost chunk precedes the finish part (the tool-call
            // processor holds the finish until usage arrives).
            const costMetadata =
              part.type === "finish"
                ? upstreamCostMetadata(costProvider, capture.costUsd)
                : undefined;
            const shapeMetadata =
              part.type === "finish" && capture.responseShape
                ? { [RESPONSE_SHAPE_METADATA_KEY]: capture.responseShape }
                : undefined;
            controller.enqueue(
              (costMetadata || shapeMetadata) && part.type === "finish"
                ? {
                    ...part,
                    providerMetadata: {
                      ...part.providerMetadata,
                      ...costMetadata,
                      ...shapeMetadata,
                    },
                  }
                : part,
            );
          },
        }),
      ),
    };
  }
}

/** Venice names writes differently. The OpenAI SDK only retains cache_write_tokens. */
function normalizeVeniceWrites(body: OpenAIResponse): void {
  const details = body.usage?.prompt_tokens_details;
  if (
    details &&
    details.cache_write_tokens === undefined &&
    typeof details.cache_creation_input_tokens === "number"
  ) {
    details.cache_write_tokens = details.cache_creation_input_tokens;
  }
}

/**
 * Create an OpenAI-compatible provider that emulates tool calling via prompt
 * engineering. Returns the `{ chat }` shape the ProviderFactory expects.
 */
export function createPromptEngineeredProvider(
  logger: EndpointLogger,
  // Explicit fetch — the fixture engine binds record/replay per execution
  // chain (createFixtureFetch); plain live fetch otherwise. Never global.
  fetchImpl: typeof globalThis.fetch,
  config: PromptEngineeredProviderConfig,
): {
  chat: (modelId: string) => OpenAIChatLanguageModel;
  compatibleChat: (modelId: string) => OpenAICompatibleChatLanguageModel;
  chatCompletionRequest: RouteChatRequest;
} {
  const customFetch = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    if (typeof init?.body !== "string") {
      logger.error(`[${config.label}] No request body provided`);
      return new Response(
        JSON.stringify({ error: "No request body provided" }),
        { status: 400 },
      );
    }

    // Capture the current call before dispatching any work.
    const costCapture = config.upstreamCostProvider
      ? upstreamCostCalls.getStore()
      : undefined;
    const offThread = init.body.length > MAX_INLINE_PROVIDER_JSON_CHARS;
    const rawValue = offThread
      ? await processProviderJsonOffThread(
          { kind: "parse", json: init.body },
          init.signal,
        )
      : parseJsonValue(init.body);
    if (!isJsonRecord(rawValue)) {
      logger.error(`[${config.label}] Invalid request body`);
      return new Response(JSON.stringify({ error: "Invalid request body" }), {
        status: 400,
      });
    }
    if (config.clientCache) {
      applyClientCache(rawValue, config.clientCache);
    }
    // Function tools bypass the SDK's native normalization while Venice's
    // response still uses its billing parser.
    const promptTools = costCapture?.promptTools
      ?.filter((tool) => tool.type === "function")
      .map((tool) => ({
        type: tool.type,
        function: {
          name: tool.name,
          description: tool.description,
          parameters: tool.inputSchema,
        },
      }));
    // Captured tools bypass SDK serialization. Apply the same JSON encoding
    // before validating so omitted schema properties stay omitted on the wire.
    const parsedRequest = openAiRequestBodySchema.safeParse(
      promptTools
        ? { ...rawValue, tools: parseJsonData(JSON.stringify(promptTools)) }
        : rawValue,
    );
    if (!parsedRequest.success) {
      logger.error(`[${config.label}] Invalid request body`);
      return new Response(JSON.stringify({ error: "Invalid request body" }), {
        status: 400,
      });
    }
    const parsedBody = parsedRequest.data;
    const heldResponse = config.heldResponse?.(parsedBody.model);
    if (heldResponse) {
      return heldResponse;
    }
    const nativeTools = config.nativeTools?.supports(parsedBody.model) === true;
    // A model without native tools reads them in its prompt instead.
    const { tools, tool_choice, messages, ...restBody } = parsedBody;
    const allowTools =
      !nativeTools &&
      !costCapture?.toolsDisabled &&
      tool_choice !== "none" &&
      Boolean(tools && tools.length > 0);

    // Convert developer→system, tool→user, then inject tool instructions only
    // when tool calls are allowed on this step (tool_choice !== "none").
    let modifiedMessages = convertDeveloperToSystemMessages(messages);
    modifiedMessages = convertToolMessagesToUserMessages(modifiedMessages);
    if (config.placeTrailingSystemBeforeUser?.(parsedBody.model)) {
      modifiedMessages = keepLastUserTurnLast(modifiedMessages);
    }
    if (allowTools && tools) {
      modifiedMessages = injectToolInstructions(
        modifiedMessages,
        tools,
        config.clientCache?.tools,
      );
    }

    const nativeBody = config.placeTrailingSystemBeforeUser?.(parsedBody.model)
      ? { ...rawValue, messages: keepLastUserTurnLast(messages) }
      : rawValue;
    const requestBody = {
      ...(nativeTools
        ? nativeBody
        : { ...restBody, messages: modifiedMessages }),
      ...(config.extraBodyFields?.(parsedBody) ?? {}),
    };

    const bodyString = offThread
      ? await processProviderJsonOffThread(
          { kind: "encode", body: requestBody },
          init.signal,
        )
      : JSON.stringify(requestBody);
    if (typeof bodyString !== "string") {
      return Promise.reject(
        new Error("Provider JSON worker did not encode the request"),
      );
    }
    logProviderRequest(config.logTag, bodyString);

    const requestStartedAt = new Date();
    // A cancel before response headers is recorded for every provider by
    // the factory's fetch (provider-costs/cancelled-before-headers.ts).
    const fetched = await fetchImpl(input, { ...init, body: bodyString });
    // A model's `refusal` field (dropped by the SDK) ends as the
    // content-filter refusal it is (refusal-field.ts).
    // A 200 with an error body (invalid key, "Login required") is a provider
    // failure, never an empty answer.
    const response = await surfaceRefusalField(await failOkErrorBody(fetched), {
      logger,
      provider: config.label,
      model: parsedBody.model,
    });

    if (!response.ok) {
      const errorBody = await response.text();
      const observedFailure = config.observeHttpError?.(
        parsedBody.model,
        response,
        errorBody,
      );
      const upstreamError = summarizeUpstreamError(
        config.label,
        response.status,
        response.headers,
        errorBody,
        config.requestTextFirewall,
      );
      const imageParts = modifiedMessages.flatMap((message) =>
        Array.isArray(message.content)
          ? message.content.filter((part) => part.type === "image_url")
          : [],
      );
      const imageSources = imageParts.reduce(
        (counts, part) => {
          const image = part["image_url"];
          const url =
            image && typeof image === "object" && !Array.isArray(image)
              ? image["url"]
              : null;
          if (
            typeof url === "string" &&
            /^data:image\/[^;,]+;base64,/i.test(url)
          ) {
            counts.inline += 1;
            counts.longestInlineChars = Math.max(
              counts.longestInlineChars,
              wireMediaChars(url),
            );
          } else if (typeof url === "string" && /^https?:\/\//i.test(url)) {
            counts.remote += 1;
          } else {
            counts.other += 1;
          }
          return counts;
        },
        { inline: 0, remote: 0, other: 0, longestInlineChars: 0 },
      );
      const contentPolicyRefusal = parseContentPolicyRefusal(
        response.status,
        upstreamError.body,
      );
      if (contentPolicyRefusal) {
        // Explicit upstream content-policy refusal before any output (prod
        // 2026-12-14 07:34 UTC, Venice.ai 422 "Your prompt violates the
        // content policy of Venice.ai or the model provider"). The refusal
        // reaches the caller untouched: the chat turn maps it to the
        // content-filter bubble (UNBILLED_CONTENT_FILTER_REFUSAL before any
        // output, an error once a step was billed). Matches NanoGPT 9zjBx4.
        logger.info(OperationalOutcome.PROVIDER_CONTENT_POLICY_REFUSAL, {
          provider: config.label,
          status: response.status,
          model: parsedBody.model,
          providerRequestId:
            contentPolicyRefusal.providerRequestId ??
            response.headers.get("x-request-id"),
          inferenceRequestId: contentPolicyRefusal.inferenceRequestId,
          cfRay: upstreamError.cfRay,
          imageSources,
        });
        return upstreamErrorResponse(response, upstreamError);
      }
      logger.error(`[${config.label}] API Error`, {
        status: response.status,
        statusText: response.statusText,
        body: upstreamError.summary,
        cfRay: upstreamError.cfRay,
        upstreamResponseKind: upstreamError.isHtmlPage ? "edge-html" : "api",
        model: parsedBody.model,
        ...(response.status === 403 &&
          upstreamError.isHtmlPage &&
          upstreamError.cfRay &&
          /^[a-f0-9]{16,32}-[A-Z]{3}$/.test(upstreamError.cfRay) && {
            occurrenceEvidence: {
              model: parsedBody.model,
              cfRay: upstreamError.cfRay,
            },
          }),
        ...(observedFailure && {
          occurrenceEvidence: { model: parsedBody.model, ...observedFailure },
        }),
        requestChars: wireMediaChars(bodyString),
        providerStepEvidence: {
          requestBytes: wireMediaBytes(bodyString),
          imageSources,
        },
      });
      // The SDK builds another error from this response. Preserve the marker
      // so the turn reports this provider's receipt only once.
      return markResponseFailureLogged(
        upstreamErrorResponse(response, upstreamError),
      );
    }

    if (nativeTools && parsedBody.stream !== true) {
      return response;
    }

    if (parsedBody.stream !== true) {
      // Non-streaming: pass the JSON body through unchanged.
      const rawText = await response.text();
      const parsedResponse = streamResponseSchema.safeParse(
        JSON.parse(rawText),
      );
      if (parsedResponse.success) {
        const jsonResponse = parsedResponse.data;
        if (costCapture) {
          normalizeVeniceWrites(jsonResponse);
          costCapture.costUsd = readVeniceCostUsd(jsonResponse);
        }
        return new Response(JSON.stringify(jsonResponse), {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
        });
      }
      return new Response(rawText, {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });
    }

    const recordUnreported = config.recordUnreportedAttempt;
    const startedAt = requestStartedAt;
    const observedResponse =
      recordUnreported && response.body
        ? new Response(
            observeChatBody(response.body, {
              signal: init?.signal,
              onUnreported: (end): void =>
                recordUnreported({
                  ...end,
                  requestChars: estimateChatRequestChars(
                    bodyString.length,
                    nativeTools ? parsedBody.messages : modifiedMessages,
                  ),
                  startedAt,
                }),
            }),
            {
              status: response.status,
              statusText: response.statusText,
              headers: response.headers,
            },
          )
        : response;

    if (nativeTools) {
      return withBufferedToolCalls(observedResponse, {
        provider: config.label,
        providerModel: parsedBody.model,
        callerSignal: init?.signal,
        requestBody: init?.body,
        logger,
      });
    }

    return processStreamingResponseWithToolCalls(
      observedResponse,
      logger,
      config.label,
      config.waitForUsage,
      costCapture
        ? (chunk): void => {
            normalizeVeniceWrites(chunk);
            costCapture.costUsd =
              readVeniceCostUsd(chunk) ?? costCapture.costUsd;
          }
        : undefined,
      allowTools,
      tools,
      parsedBody.model,
      undefined,
      costCapture
        ? (shape): void => {
            const lastWireConversationIndex = modifiedMessages.findLastIndex(
              ({ role }) => role !== "system",
            );
            costCapture.responseShape = {
              ...shape,
              requestToolResultCount: messages.filter(
                ({ role }) => role === "tool",
              ).length,
              requestUserMessageCount: messages.filter(
                ({ role }) => role === "user",
              ).length,
              requestLastRole: messages.at(-1)?.role ?? null,
              wireLastRole: modifiedMessages.at(-1)?.role ?? null,
              wireLastConversationRole:
                modifiedMessages[lastWireConversationIndex]?.role ?? null,
              wireTrailingSystemMessageCount:
                modifiedMessages.length - lastWireConversationIndex - 1,
              requestToolsEnabled: allowTools,
            };
          }
        : undefined,
      {
        requestMaxTokens:
          "max_tokens" in requestBody &&
          typeof requestBody.max_tokens === "number"
            ? requestBody.max_tokens
            : null,
        requestMaxCompletionTokens:
          "max_completion_tokens" in requestBody &&
          typeof requestBody.max_completion_tokens === "number"
            ? requestBody.max_completion_tokens
            : null,
      },
      init?.signal,
    );
  };

  const headers = (): Record<string, string> => ({
    "Content-Type": "application/json",
    // eslint-disable-next-line i18next/no-literal-string
    Authorization: `Bearer ${config.apiKey}`,
  });
  const chatConfig: ChatConfig = {
    provider: config.provider,
    headers,
    url: config.url,
    fetch: Object.assign(customFetch, { preconnect: fetchImpl.preconnect }),
  };
  const costProvider = config.upstreamCostProvider;
  const compatibleConfig: CompatibleChatConfig = {
    provider: chatConfig.provider,
    headers: chatConfig.headers,
    url: chatConfig.url,
    fetch: chatConfig.fetch,
    includeUsage: true,
    errorStructure: config.errorStructure,
    metadataExtractor: config.metadataExtractor,
  };
  return {
    chat: (modelId: string): OpenAIChatLanguageModel =>
      new OpenAIChatLanguageModel(modelId, chatConfig),
    chatCompletionRequest: (...[, body, signal]) =>
      customFetch(config.url({ path: "/chat/completions" }), {
        method: "POST",
        headers: headers(),
        body,
        signal,
      }),
    compatibleChat: (modelId: string): OpenAICompatibleChatLanguageModel =>
      config.nativeTools?.supports(modelId)
        ? new OpenAICompatibleChatLanguageModel(modelId, {
            ...compatibleConfig,
            metadataExtractor: config.nativeTools.metadataExtractor,
          })
        : costProvider
          ? new UpstreamCostChatModel(modelId, compatibleConfig, costProvider)
          : new OpenAICompatibleChatLanguageModel(modelId, compatibleConfig),
  };
}
