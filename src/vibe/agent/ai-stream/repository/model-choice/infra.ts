/**
 * AI provider factory — resolves the correct provider client for a model,
 * binding the fixture record/replay fetch and injecting Anthropic prompt-cache
 * breakpoints on the OpenRouter path.
 * (Client-safe constants stay in ../run-state/constants.ts — widgets import them.)
 */

import "server-only";

import type { LanguageModelV4 } from "@ai-sdk/provider";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import { agentEnv } from "../../../env";
import { mediaToolProgress } from "../../../media/shared/media-tool-timing";
import { ApiProvider, type ModelOptionBase } from "../../../models/models";
import { withCancelledBeforeHeadersEstimate } from "../../provider-costs/cancelled-before-headers";
import { createUnreportedChatAttemptRecorder } from "../../provider-costs/estimated-attempts";
import {
  type AbsorbedChargeRecorder,
  createDbGenerationAttemptRecorder,
  recordAbsorbedProviderCharge,
} from "../../provider-costs/recorder";
import { createAimlApi } from "../../providers/aiml-api";
import { createComputeCheap } from "../../providers/compute-cheap";
import { createFreedomGPT } from "../../providers/freedomgpt";
import { createGabAI } from "../../providers/gab-ai/gab-ai";
import { createNanoGPT } from "../../providers/nano-gpt/nano-gpt";
import type { NativeRunMeterPort } from "../../providers/native-agent/billing/native-run-meter";
import type { ResolvedNativeRunPolicy } from "../../providers/native-agent/options/policy";
import { nativeWorkspaceRoot } from "../../providers/native-agent/paths";
import { createNativeAgent } from "../../providers/native-agent/provider";
import type { NativeTurnSession } from "../../providers/native-agent/session";
import {
  applyExpectedCostRouting,
  withVerifiedEndpointDispatch,
} from "../../providers/openrouter/expected-cost";
import { OpenRouterGenerationAttempts } from "../../providers/openrouter/generation-attempts";
import {
  applyPriceLimit,
  withGoneEndpointFallback,
  withPriceLimitFallback,
} from "../../providers/openrouter/price-limit";
import {
  ATTEMPT_REPLACE_HEADER,
  fetchWithReplacement,
  withoutReplaceHeader,
} from "../../providers/openrouter/replacement-attempts";
import {
  applyClientCache,
  applyPriceRouting,
  isChatCompletionBody,
  isJsonArray,
  isJsonRecord,
  type JsonRecord,
  parseJsonValue,
  recordOpenRouterHostStall,
  withIgnoredProvider,
} from "../../providers/openrouter/routing";
import { createOpenUncensored } from "../../providers/openuncensored/openuncensored";
import { createOwnServer } from "../../providers/own-server";
import { bindRouteStallRequester } from "../../providers/routing/route-stall-breaker";
import type { NextRoute } from "../../providers/routing/shown-price";
import {
  createUncensoredAI,
  createUncensoredAiRejectionRecorder,
} from "../../providers/uncensored-ai/uncensored-ai";
import { createVeniceAI } from "../../providers/venice-ai";
import { isVeniceReasoningClaude } from "../../providers/wire/claude-reasoning";
import { withContextOverflowRetry } from "../../providers/wire/context-overflow-retry";
import { logProviderRequest } from "../../providers/wire/debug-file-logger";
import type { ClientPromptCache } from "../../providers/wire/prompt-cache";
import { withProviderFailureDetail } from "../../providers/wire/provider-failure-detail";
import {
  surfaceRefusalField,
  surfaceStreamRefusal,
} from "../../providers/wire/refusal-field";
import { RequestMedia } from "../../providers/wire/request-media";
import { withoutNulCharacters } from "../../providers/wire/request-text";
import {
  bindProviderRequestBody,
  waitForProviderResponse,
  waitForProviderStream,
} from "../../providers/wire/stream-transport";
import {
  preserveMalformedOpenRouterToolInput,
  requestOwesNoAnswer,
  withBufferedToolCalls,
} from "../../providers/wire/tool-call-delta-buffer";
import {
  createFixtureFetch,
  fixtureScopeOf,
  isFixtureReplayOnly,
} from "../../testing/fetch-cache";
import { withProviderRequestBudget } from "../billing/provider-request-budget";
import { sortObjectKeysPreservingStrings } from "../loop/helpers";
import type { TurnTiming } from "../timing/turn-timing";

/** Body to wire text with a stable key order, so caches and fixtures match. */
function serializeSorted(body: JsonRecord): string {
  return JSON.stringify(sortObjectKeysPreservingStrings(body));
}

export class ProviderFactory {
  static getProviderForModel(
    modelOption: ModelOptionBase,
    logger: EndpointLogger,
    /**
     * Fixture record/replay context of the execution chain (tests only) —
     * bound ONCE here into the provider's fetch. Absent = plain live fetch.
     */
    toolExecutionContext: ToolExecutionContext,
    /** API clients control their own cache boundaries. The SDK omits tool markers. */
    clientCache?: ClientPromptCache,
    /**
     * "chat-stream": chat turns (stream timing, no idle deadline on streams).
     * "api": v1 callers hold the request open themselves; no idle deadline
     * on any completion POST, streaming or not.
     * "bridge": gap-fill media bridges (handlers/bridge-call.ts) and the
     * describe-image/video/audio tools (vision-describe.ts), a
     * non-streaming call its caller holds open; same transport as "api".
     */
    mode?: "chat-stream" | "api" | "bridge",
    timing?: TurnTiming,
    /**
     * Chat turns: the model's next route, for a mid-stream failover when the
     * first route drops the stream before any answer (OpenUncensored ->
     * NanoGPT) or reports a malformed tool call or busy on both attempts
     * (NanoGPT -> OpenUncensored or AI/ML API; route-failover.ts).
     * NanoGPT bridges: another eligible provider the bridge can call on overload.
     */
    failoverRoute?: NextRoute,
    /** Native agent turn: the loop's usage meter (grant, billing, stop). */
    nativeMeter: NativeRunMeterPort | null = null,
    nativeSession?: NativeTurnSession,
    nativeRepository?: string,
    nativePolicy?: ResolvedNativeRunPolicy,
  ):
    | ReturnType<
        | typeof createUncensoredAI
        | typeof createFreedomGPT
        | typeof createGabAI
        | typeof createVeniceAI
        | typeof createNanoGPT
        | typeof createOpenUncensored
        | typeof createAimlApi
        | typeof createComputeCheap
        | typeof createOwnServer
        | typeof createNativeAgent
      >
    | {
        chat: (modelId: string) => LanguageModelV4;
        /** Every OpenRouter HTTP attempt of this provider (ids, streamed cost). */
        generationAttempts: OpenRouterGenerationAttempts;
      } {
    // Stall evidence from this request names its requester, so a failure of
    // one request never holds the route for everyone (route-stall-breaker).
    bindRouteStallRequester(
      logger,
      toolExecutionContext.threadId ??
        toolExecutionContext.parentThreadId ??
        `request:${crypto.randomUUID()}`,
    );
    // Every HTTP attempt of this provider (and of the routes its client
    // fails over to): a cancel before response headers is stored as an
    // estimated attempt (cancelled-before-headers.ts).
    // A refused request keeps the provider's reason (provider-failure-detail.ts).
    // Inline media stays out of the request JSON until the last fetch.
    // The chat and our own tools send as many pictures as the route takes.
    const media = new RequestMedia(
      mode === "api" ? null : modelOption,
      failoverRoute,
    );
    const rawFetchImpl = withProviderRequestBudget(
      withProviderFailureDetail(
        withCancelledBeforeHeadersEstimate(
          withoutNulCharacters(
            media.fetch(
              withoutReplaceHeader(
                createFixtureFetch(toolExecutionContext, logger),
              ),
            ),
          ),
          [modelOption, failoverRoute],
          logger,
          {
            threadId: toolExecutionContext.threadId,
            messageId: toolExecutionContext.aiMessageId,
          },
        ),
      ),
      modelOption,
      failoverRoute,
    );
    // Requests a provider billed that no wallet pays (rejections, provider
    // cuts) are stored as absorbed provider cost.
    const recordAbsorbedCharge: AbsorbedChargeRecorder = (charge) =>
      recordAbsorbedProviderCharge(charge, logger);
    const bridge =
      mode === "bridge"
        ? {
            progress: mediaToolProgress(toolExecutionContext),
            route: `${modelOption.apiProvider}:${modelOption.providerModel}`,
          }
        : undefined;
    // Chat turns: a provider's context-window 400 with its own token count
    // is re-sent once with older turns dropped (context-overflow-retry.ts).
    const fetchImpl =
      mode === "chat-stream"
        ? withContextOverflowRetry(
            waitForProviderStream(
              rawFetchImpl,
              timing,
              modelOption.apiProvider,
            ),
            logger,
            modelOption.apiProvider,
            modelOption.apiProvider === ApiProvider.UNCENSORED_AI
              ? createUncensoredAiRejectionRecorder(
                  modelOption,
                  recordAbsorbedCharge,
                )
              : undefined,
          )
        : mode === "api" || mode === "bridge"
          ? waitForProviderResponse(rawFetchImpl, bridge)
          : rawFetchImpl;
    switch (modelOption.apiProvider) {
      case ApiProvider.CLAUDE_CODE:
      case ApiProvider.NATIVE_AGENT:
        return createNativeAgent(logger, toolExecutionContext, {
          meter: nativeMeter,
          session: nativeSession,
          repository: nativeRepository,
          policy: nativePolicy,
          workspaceRoot: nativeWorkspaceRoot(
            agentEnv.NATIVE_AGENT_WORKSPACE_ROOT,
          ),
        });

      case ApiProvider.UNCENSORED_AI:
        return media.provider(
          createUncensoredAI(
            logger,
            fetchImpl,
            modelOption,
            recordAbsorbedCharge,
          ),
        );

      case ApiProvider.FREEDOMGPT:
        return media.provider(createFreedomGPT(logger, fetchImpl));

      case ApiProvider.GAB_AI:
        return media.provider(createGabAI(logger, fetchImpl));

      case ApiProvider.VENICE_AI:
        return media.provider(
          createVeniceAI(
            logger,
            fetchImpl,
            clientCache,
            createUnreportedChatAttemptRecorder(modelOption, logger, {
              threadId: toolExecutionContext.threadId,
              messageId: toolExecutionContext.aiMessageId,
            }),
          ),
        );

      case ApiProvider.NANO_GPT: {
        if (mode === "bridge") {
          return media.provider(
            createNanoGPT(
              logger,
              fetchImpl,
              clientCache,
              modelOption.id,
              undefined,
              failoverRoute !== undefined,
              toolExecutionContext.aimlapiSafetyIdentifier,
            ),
          );
        }
        const destinations = (
          failoverRoute
            ? [failoverRoute, ...(failoverRoute.fallbackRoutes ?? [])]
            : []
        ).flatMap((route) => {
          const send =
            route.apiProvider === ApiProvider.COMPUTE_CHEAP
              ? createComputeCheap(logger, fetchImpl).chatCompletionRequest
              : route.apiProvider === ApiProvider.OPENUNCENSORED
                ? createOpenUncensored(
                    logger,
                    fetchImpl,
                    undefined,
                    route,
                    rawFetchImpl,
                  ).chatCompletionRequest
                : route.apiProvider === ApiProvider.AIMLAPI
                  ? createAimlApi(
                      logger,
                      fetchImpl,
                      recordAbsorbedCharge,
                      route.id,
                      toolExecutionContext.aimlapiSafetyIdentifier,
                    ).chatCompletionRequest
                  : route.apiProvider === ApiProvider.VENICE_AI &&
                      isVeniceReasoningClaude(route.providerModel)
                    ? createVeniceAI(logger, fetchImpl).chatCompletionRequest
                    : undefined;
          return send ? [{ route, send }] : [];
        });
        const [destination, ...alternates] = destinations;
        return media.provider(
          createNanoGPT(
            logger,
            fetchImpl,
            clientCache,
            modelOption.id,
            destination
              ? {
                  providerModel: modelOption.providerModel,
                  ...destination,
                  alternates,
                  recordAbsorbedCharge,
                }
              : undefined,
            mode === "chat-stream" && failoverRoute !== undefined,
            toolExecutionContext.aimlapiSafetyIdentifier,
          ),
        );
      }

      case ApiProvider.OPENUNCENSORED:
        return media.provider(
          createOpenUncensored(
            logger,
            fetchImpl,
            clientCache,
            modelOption,
            rawFetchImpl,
            failoverRoute,
            recordAbsorbedCharge,
            toolExecutionContext.aimlapiSafetyIdentifier,
          ),
        );

      case ApiProvider.AIMLAPI:
        return media.provider(
          createAimlApi(
            logger,
            fetchImpl,
            recordAbsorbedCharge,
            modelOption.id,
            toolExecutionContext.aimlapiSafetyIdentifier,
          ),
        );

      case ApiProvider.COMPUTE_CHEAP:
        return media.provider(createComputeCheap(logger, fetchImpl));

      case ApiProvider.OWN_SERVER:
        return media.provider(
          createOwnServer(logger, fetchImpl, modelOption.id),
        );

      default: {
        // Records every chat-completion attempt (resends included) the
        // moment its headers arrive, with its streamed cost.
        const generationAttempts = new OpenRouterGenerationAttempts({
          recorder: createDbGenerationAttemptRecorder(logger),
          modelId: modelOption.id,
          context: (): {
            threadId: string | undefined;
            messageId: string | undefined;
          } => ({
            threadId: toolExecutionContext.threadId,
            messageId: toolExecutionContext.aiMessageId,
          }),
        });
        // Numbers this SDK request's HTTP attempts (2+ = resend). Keep
        // waitForProviderStream outside generationAttempts.scope so its
        // wire-observer body flows directly into fetchWithReplacement.
        const forRequest = (
          route?: NonNullable<ReturnType<typeof applyExpectedCostRouting>>,
        ): typeof globalThis.fetch => {
          const scopedFetch = generationAttempts.scope(rawFetchImpl, route);
          return mode === "chat-stream"
            ? withContextOverflowRetry(
                waitForProviderStream(
                  scopedFetch,
                  timing,
                  modelOption.apiProvider,
                ),
                logger,
                "OpenRouter",
              )
            : mode === "api" || mode === "bridge"
              ? waitForProviderResponse(scopedFetch, bridge)
              : scopedFetch;
        };
        // Custom fetch wrapper that normalizes request body for stable caching
        const customFetch = async (
          url: string | Request | URL,
          options?: RequestInit,
        ): Promise<Response> => {
          // Sort all object keys in request body for stable caching
          let normalizedBody = options?.body;
          let parsedBodyRecord: JsonRecord | undefined;
          if (options?.body && typeof options.body === "string") {
            const parsed = parseJsonValue(options.body);
            if (isJsonRecord(parsed)) {
              parsedBodyRecord = parsed;
            }

            if (isJsonRecord(parsed) && !clientCache) {
              // The SDK handles the system marker. Keep one marker on the last
              // tool, with up to two message markers for Anthropic's lookback.
              const cacheControl = { type: "ephemeral", ttl: "1h" };
              const tools = parsed["tools"];
              const lastTool = isJsonArray(tools) ? tools.at(-1) : undefined;
              if (isJsonRecord(lastTool)) {
                lastTool["cache_control"] = cacheControl;
              }

              const messages = parsed["messages"];
              if (isJsonArray(messages)) {
                for (const message of messages) {
                  if (isJsonRecord(message)) {
                    delete message["cache_control"];
                  }
                }
                // A fixed lookback marker for long prompts and a moving marker
                // at the end keep the count within Anthropic's four-marker limit.
                const lookback =
                  messages.length > 30 ? messages[20] : undefined;
                if (isJsonRecord(lookback)) {
                  lookback["cache_control"] = cacheControl;
                }
                const lastMessage = messages.at(-1);
                if (isJsonRecord(lastMessage)) {
                  lastMessage["cache_control"] = cacheControl;
                }
              }
            }

            // 3. Chat completions: route by price + replacement attempts.
            if (isJsonRecord(parsed) && isChatCompletionBody(parsed)) {
              if (clientCache) {
                applyClientCache(parsed, clientCache);
              }
              const replay = isFixtureReplayOnly(
                fixtureScopeOf(toolExecutionContext) ??
                  toolExecutionContext.threadId,
              );
              const route =
                !replay &&
                typeof modelOption.inputTokenCost === "number" &&
                typeof modelOption.outputTokenCost === "number"
                  ? applyExpectedCostRouting(
                      parsed,
                      {
                        inputTokenCost: modelOption.inputTokenCost,
                        outputTokenCost: modelOption.outputTokenCost,
                        cacheReadTokenCost: modelOption.cacheReadTokenCost,
                      },
                      toolExecutionContext.threadId,
                      logger,
                    )
                  : undefined;
              if (route === null) {
                return Response.json(
                  {
                    error: {
                      message: "No verified OpenRouter endpoint available.",
                    },
                  },
                  { status: 503 },
                );
              }
              if (!route) {
                applyPriceRouting(parsed);
                if ("inputTokenCost" in modelOption) {
                  applyPriceLimit(parsed, modelOption);
                }
              }
              const requestFetch = forRequest(route);
              logProviderRequest("openrouter", () =>
                JSON.stringify(sortObjectKeysPreservingStrings(parsed)),
              );
              // The chat loop opts in to the replace marker per call via a
              // header; it is stripped here and never reaches OpenRouter.
              const headers = new Headers(options?.headers);
              const replaceAfterRelease =
                headers.get(ATTEMPT_REPLACE_HEADER) === "1";
              headers.delete(ATTEMPT_REPLACE_HEADER);
              const guardOptions = {
                fetchImpl: route
                  ? withVerifiedEndpointDispatch(
                      requestFetch,
                      serializeSorted,
                      route,
                      logger,
                    )
                  : withGoneEndpointFallback(
                      withPriceLimitFallback(requestFetch, {
                        logger,
                        serialize: serializeSorted,
                      }),
                      {
                        logger,
                        price:
                          "inputTokenCost" in modelOption ? modelOption : {},
                        serialize: serializeSorted,
                      },
                    ),
                handlesHttpReservation: Boolean(route),
                logger,
                serialize: serializeSorted,
                replaceAfterRelease,
              };
              const init: RequestInit = {
                ...options,
                headers,
              };
              const guarded = await fetchWithReplacement(
                url,
                init,
                parsed,
                guardOptions,
              );
              // Hold tool-call deltas until the call is complete: the SDK
              // finalizes a call on its first parsable prefix. A host that
              // ends the stream with a malformed-tool-call or busy error part
              // ("tool call with mismatched argument tags. Retry the request.",
              // prod 2026-11-30 MiniMax M3.1 Flash on Inferact) gets one
              // re-send, routed past that host when fallbacks are allowed.
              // Without it the turn ended in an error bubble mid-task.
              const providerPreferences = parsed["provider"];
              const allowFallback =
                !isJsonRecord(providerPreferences) ||
                providerPreferences["allow_fallbacks"] !== false;
              // A model's `refusal` field (dropped by the SDK) ends as the
              // content-filter refusal it is (shared/refusal-field.ts).
              const refusalField = {
                logger,
                provider: "OpenRouter",
                model:
                  typeof parsed["model"] === "string" ? parsed["model"] : null,
              };
              return withBufferedToolCalls(
                await surfaceRefusalField(guarded, refusalField),
                {
                  provider: "OpenRouter",
                  providerModel:
                    typeof parsed["model"] === "string"
                      ? parsed["model"]
                      : undefined,
                  logger,
                  requestBody: options.body,
                  requiresTerminalEvent:
                    replaceAfterRelease && !requestOwesNoAnswer(options.body)
                      ? "finish-or-done"
                      : false,
                  retry: {
                    replaceVisible: replaceAfterRelease,
                    signal: options?.signal,
                    routesPastHost: allowFallback,
                    resend: (failedHost) => {
                      if (
                        failedHost !== null &&
                        allowFallback &&
                        typeof parsed["model"] === "string"
                      ) {
                        recordOpenRouterHostStall(parsed["model"], failedHost);
                      }
                      return fetchWithReplacement(
                        url,
                        init,
                        failedHost !== null && allowFallback
                          ? withIgnoredProvider(parsed, failedHost)
                          : parsed,
                        guardOptions,
                      ).then((resent) =>
                        surfaceStreamRefusal(resent, refusalField),
                      );
                    },
                  },
                },
              );
            }

            if (parsed !== undefined) {
              const sorted = sortObjectKeysPreservingStrings(parsed);
              normalizedBody = JSON.stringify(sorted);
            }
          }

          logProviderRequest(
            "openrouter",
            typeof normalizedBody === "string" ? normalizedBody : "null",
          );

          const nextInit =
            typeof normalizedBody === "string" && parsedBodyRecord !== undefined
              ? bindProviderRequestBody(
                  options,
                  normalizedBody,
                  parsedBodyRecord,
                )
              : { ...options, body: normalizedBody };
          return forRequest()(url, nextInit);
        };

        const provider = createOpenRouter({
          apiKey: agentEnv.OPENROUTER_API_KEY,
          fetch: Object.assign(customFetch, {
            preconnect: fetchImpl.preconnect,
          }),
          headers: {
            "HTTP-Referer": "https://unbottled.ai",
            "X-Title": "Unbottled AI",
            "X-OpenRouter-Categories": "general-chat,roleplay,personal-agent",
          },
        });
        return media.provider({
          chat: (modelId: string) =>
            preserveMalformedOpenRouterToolInput(provider.chat(modelId)),
          generationAttempts,
        });
      }
    }
  }
}
