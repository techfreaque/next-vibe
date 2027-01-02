/**
 * OpenUncensored Provider
 * OpenAI-compatible router (https://api.openuncensored.com/v1) for abliterated
 * and uncensored open-weight models (GLM 5.3, DeepSeek V4.1 Flash, MiMo, ...).
 * It routes each model across several hosts itself. Native tool calling and
 * streamed usage pass through, so like NanoGPT the request goes out untouched
 * (OpenAI-compatible chat model: reasoning deltas surface, no strict-schema
 * normalisation of tool schemas).
 *
 * Routing compares the cheapest eligible host price. Use the provider's final
 * charge when reported, with serving-host tariffs as the fallback.
 */

import "server-only";

import {
  type MetadataExtractor,
  OpenAICompatibleChatLanguageModel,
} from "@ai-sdk/openai-compatible";
import {
  InvalidResponseDataError,
  JSONParseError,
  TypeValidationError,
} from "@ai-sdk/provider";
import { safeParseJSON } from "@ai-sdk/provider-utils";
import type { JSONValue } from "ai";
import { parseError } from "next-vibe/core/utils/parse-error";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import { z } from "zod";

import type {
  UsageCacheTokens,
  UsageProviderRequest,
  UsageRequestType,
  UsageUpstreamCost,
} from "@/credits/db";
import { toLedgerCredits } from "@/credits/precision";
import { reportProviderCreditsExhausted } from "@/finance/provider-exhausted";

import { agentEnv } from "../../../env";
import { mergeProviderJobIds } from "../../../media/shared/provider-job-id";
import {
  fetchOpenUncensoredHostPrice,
  fetchOpenUncensoredPricedHost,
  fetchOpenUncensoredServingCeiling,
  OPENUNCENSORED_BASE_URL,
} from "../../../models/model-prices/providers/openuncensored";
import {
  ApiProvider,
  calculateTokenCostUsd,
  isModelOptionTokenBased,
  type ModelOptionBase,
  PRICE_REFERENCE_OUTPUT_TOKENS,
  upstreamCostToCredits,
} from "../../../models/models";
import type { ChatModelOption } from "../../models";
import type { AbsorbedChargeRecorder } from "../../provider-costs/recorder";
import { readCacheUsage } from "../../repository/billing/token-accumulator";
import { chargedOutputTokens } from "../../repository/billing/token-estimator";
import {
  cutOffPrompt,
  type MeasuredPrompt,
} from "../../repository/loop/cut-off-prompt";
import { AbortReason } from "../../repository/run-state/constants";
import { createComputeCheap } from "../compute-cheap";
import { createNanoGPT } from "../nano-gpt/nano-gpt";
import { ATTEMPT_REPLACE_HEADER } from "../openrouter/replacement-attempts";
import {
  applyClientCache,
  isJsonArray,
  isJsonRecord,
  parseJsonValue,
} from "../openrouter/routing";
import { servingProviderModel } from "../routing/content-refusal-failover";
import {
  RouteFailoverAttempts,
  type RouteFailoverCharge,
  unchargedReason,
  type UnchargedRequest,
} from "../routing/route-failover";
import {
  recordRouteAnswer,
  recordRouteStall,
  routeStallRequester,
} from "../routing/route-stall-breaker";
import {
  capAtShownPrice,
  type NextRoute,
  type PricedTokens,
} from "../routing/shown-price";
import { logProviderRequest } from "../wire/debug-file-logger";
import type { ClientPromptCache } from "../wire/prompt-cache";
import {
  forgetPendingProviderReceipt,
  markResponseFailureLogged,
  PROVIDER_FAILURE_PENDING_HEADER,
  registerPendingProviderReceipt,
} from "../wire/provider-failure-receipt";
import {
  MAX_INLINE_PROVIDER_JSON_CHARS,
  processProviderJsonOffThread,
} from "../wire/provider-request-json";
import {
  surfaceRefusalField,
  surfaceStreamRefusal,
} from "../wire/refusal-field";
import { wireMediaBytes } from "../wire/request-media";
import { bindProviderRequestBody } from "../wire/stream-transport";
import { RESPONSE_SHAPE_METADATA_KEY } from "../wire/streaming-tool-call-processor";
import {
  classifyRequestAnswer,
  type StreamOutcome,
  UPSTREAM_COMPLETION_MISSING,
  withBufferedToolCalls,
} from "../wire/tool-call-delta-buffer";
import { readOpenUncensoredReceipt } from "../wire/upstream-cost";
import {
  summarizeUpstreamError,
  upstreamErrorResponse,
} from "../wire/upstream-error";
import {
  boundedHost,
  type OpenUncensoredAttempt,
  OpenUncensoredAttempts,
  readResponseHost,
  servingHost,
} from "./openuncensored-attempts";

/** Routing strategy header: cheapest host, matching the listed price. */
const OPENUNCENSORED_STRATEGY = "cheapest";
function pinHost(name: string): { only: string[]; allow_fallbacks: false } {
  return { only: [name], allow_fallbacks: false };
}

const costExtractor: MetadataExtractor = {
  extractMetadata: ({ parsedBody }) => {
    const receipt = readOpenUncensoredReceipt(parsedBody);
    return Promise.resolve({
      [ApiProvider.OPENUNCENSORED]: {
        reportedCost: receipt.cost,
        reportedHost: receipt.host ?? null,
      },
    });
  },
  createStreamExtractor() {
    let cost: number | null = null;
    let host: string | undefined;
    return {
      processChunk(chunk) {
        const receipt = readOpenUncensoredReceipt(chunk);
        cost = receipt.cost ?? cost;
        host = receipt.host ?? host;
      },
      buildMetadata() {
        return {
          [ApiProvider.OPENUNCENSORED]: {
            reportedCost: cost,
            reportedHost: host ?? null,
          },
        };
      },
    };
  },
};

type ChatConfig = ConstructorParameters<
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

type HostPriceLookup = Awaited<ReturnType<typeof fetchOpenUncensoredHostPrice>>;
type ModelUsage = GenerateResult["usage"];

type PromptPart = Exclude<
  CallOptions["prompt"][number]["content"],
  string
>[number];

export interface OpenUncensoredCharge {
  credits: number;
  /**
   * Cost of requests the user ended before their finish event, by a stop or
   * by the next message: billed, and never counted by the live meter.
   */
  userStoppedCredits?: number;
  upstreamCost: UsageUpstreamCost;
  tokenUsage: UsageCacheTokens;
  providerJob: ReturnType<typeof mergeProviderJobIds>;
  requestCount: number;
  /**
   * Requests a mid-stream route failover sent to the model's next route:
   * each is its own charge row with that route's provider (not in `credits`).
   */
  failoverCharges?: RouteFailoverCharge[];
}

/**
 * Credits of the requests an OpenUncensored model failed over to its next
 * route that have finished but are not settled yet (0 for any other model):
 * the turn meter counts them like the model steps.
 */
export function openUncensoredRouteFailoverCredits(
  model: string | { provider: string } | undefined,
  operation: UsageRequestType,
  uncharged?: readonly UnchargedRequest[],
  shownPrice?: ModelOptionBase,
): number {
  const adapter = servingProviderModel(model);
  return adapter instanceof OpenUncensoredChatModel
    ? adapter.routeFailoverCredits(operation, uncharged, shownPrice)
    : 0;
}

/** Returns null for a different provider and a zero charge for an unused OU model. */
export async function takeOpenUncensoredCharge(
  model: string | { provider: string },
  operation: UsageRequestType,
  measuredPrompt?: MeasuredPrompt | null,
  uncharged?: readonly UnchargedRequest[],
  shownPrice?: ModelOptionBase,
): Promise<OpenUncensoredCharge | null> {
  const adapter = servingProviderModel(model);
  return adapter instanceof OpenUncensoredChatModel
    ? adapter.takeCharge(operation, measuredPrompt, uncharged, shownPrice)
    : null;
}

export function openUncensoredHasRouteFailover(
  model: string | { provider: string },
): boolean {
  return model instanceof OpenUncensoredChatModel && model.hasRouteFailover;
}

/**
 * Budget at the current host ceiling because the prepared request chooses
 * its host later and the provider may place a request we cannot pin.
 */
export async function getOpenUncensoredBudgetModel(
  languageModel: string | { provider: string },
  model: ChatModelOption,
  signal: AbortSignal,
): Promise<ChatModelOption> {
  const adapter = servingProviderModel(languageModel);
  if (
    !(adapter instanceof OpenUncensoredChatModel) ||
    !isModelOptionTokenBased(model)
  ) {
    return model;
  }
  const rates = await adapter.quoteBudgetCeiling(signal);
  if (!rates) {
    return model;
  }
  return {
    ...model,
    inputTokenCost: Math.max(model.inputTokenCost, rates.input),
    outputTokenCost: Math.max(model.outputTokenCost, rates.output),
    cacheReadTokenCost: Math.max(
      model.cacheReadTokenCost ?? 0,
      rates.cacheRead ?? rates.input,
    ),
  };
}

/** Chars of one prompt part; media counts as a fixed vision overhead. */
function promptPartChars(part: PromptPart): number {
  const mediaChars = 400 * 3.5;
  switch (part.type) {
    case "text":
    case "reasoning":
      return part.text.length;
    case "file":
      return mediaChars;
    case "tool-call":
      return part.toolName.length + JSON.stringify(part.input ?? null).length;
    case "tool-result":
      return part.output.type === "content"
        ? part.output.value.reduce(
            (sum, item) =>
              sum + (item.type === "text" ? item.text.length : mediaChars),
            part.toolName.length,
          )
        : part.toolName.length + JSON.stringify(part.output).length;
    default:
      return JSON.stringify(part).length;
  }
}

/**
 * Prompt size of a request whose stream never reported input usage (stalled
 * or cut-off upstream). The host still bills the prompt, so the step must
 * too; same char heuristics as estimateInputTokens (text /3.5, tools /2.5).
 */
function estimatePromptTokens(options: CallOptions): number {
  const chars = options.prompt.reduce(
    (sum, message) =>
      sum +
      (typeof message.content === "string"
        ? message.content.length
        : message.content.reduce<number>(
            (partSum, part) => partSum + promptPartChars(part),
            0,
          )),
    0,
  );
  const toolChars = options.tools ? JSON.stringify(options.tools).length : 0;
  return Math.ceil(chars / 3.5) + Math.ceil(toolChars / 2.5);
}

function readBillableUsage(
  usage: ModelUsage,
  outputChars = 0,
  estimatedPromptTokens = 0,
): {
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens: number;
  cacheWriteTokens: number;
  estimatedInput: boolean;
  estimatedOutput: boolean;
  usageReported: boolean;
  usageComplete: boolean;
} {
  const reportedOutput = Math.max(0, usage.outputTokens.total ?? 0);
  const estimatedOutput = reportedOutput === 0 && outputChars > 0;
  // Output without any reported prompt = the usage chunk never arrived; the
  // prompt was still processed upstream.
  const estimatedInput =
    (usage.inputTokens.total ?? 0) <= 0 &&
    estimatedPromptTokens > 0 &&
    (reportedOutput > 0 || estimatedOutput);
  const inputTokens = estimatedInput
    ? estimatedPromptTokens
    : Math.max(0, usage.inputTokens.total ?? 0);
  const cache = readCacheUsage({
    inputTokenDetails: {
      cacheReadTokens: usage.inputTokens.cacheRead,
      cacheWriteTokens: usage.inputTokens.cacheWrite,
    },
    raw: usage.raw,
  });
  const cachedInputTokens = Math.min(
    inputTokens,
    Math.max(0, cache.cachedInputTokens),
  );
  return {
    inputTokens,
    outputTokens: estimatedOutput
      ? Math.ceil(outputChars / 3.5)
      : reportedOutput,
    cachedInputTokens,
    cacheWriteTokens: Math.min(
      inputTokens - cachedInputTokens,
      Math.max(0, cache.cacheWriteTokens),
    ),
    estimatedInput,
    estimatedOutput,
    usageReported:
      usage.inputTokens.total !== undefined ||
      usage.outputTokens.total !== undefined,
    usageComplete:
      usage.inputTokens.total !== undefined &&
      usage.outputTokens.total !== undefined &&
      !estimatedOutput &&
      !estimatedInput,
  };
}

function wireTokenCount(value: JSONValue | undefined): number | undefined {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? value
    : undefined;
}

function mergeSingleAttemptStreamUsage(
  sdkUsage: ModelUsage,
  attempt: Readonly<OpenUncensoredAttempt> | undefined,
): ModelUsage {
  if (!attempt || attempt.usagePayloadCount < 2 || attempt.usageEstimated) {
    return sdkUsage;
  }
  const raw = attempt.usage;
  const input = wireTokenCount(raw.prompt_tokens);
  const output = wireTokenCount(raw.completion_tokens);
  if (input === undefined || output === undefined) {
    return sdkUsage;
  }
  const cache = readCacheUsage({ raw });
  const cacheRead = Math.min(input, cache.cachedInputTokens);
  const cacheWrite = Math.min(input - cacheRead, cache.cacheWriteTokens);
  const details = isJsonRecord(raw.completion_tokens_details)
    ? raw.completion_tokens_details
    : undefined;
  const reasoning = wireTokenCount(details?.reasoning_tokens) ?? 0;
  if (reasoning > output) {
    return sdkUsage;
  }
  return {
    inputTokens: {
      total: input,
      noCache: input - cacheRead - cacheWrite,
      cacheRead,
      cacheWrite,
    },
    outputTokens: { total: output, text: output - reasoning, reasoning },
    raw,
  };
}

function streamErrorKind(
  error: Extract<StreamPart, { type: "error" }>["error"],
): "read-timeout" | "eof-before-finish" | "invalid-chunk" | "error-part" {
  if (
    JSONParseError.isInstance(error) ||
    TypeValidationError.isInstance(error)
  ) {
    return "invalid-chunk";
  }
  const { message } = parseError(error);
  if (
    message === UPSTREAM_COMPLETION_MISSING ||
    (InvalidResponseDataError.isInstance(error) &&
      message === "Response stream ended without a finish reason.")
  ) {
    return "eof-before-finish";
  }
  return /\bread(?:[ -]?timeout| timed out)\b/i.test(message)
    ? "read-timeout"
    : "error-part";
}

/** Only bounded routing identifiers from the provider may enter billing logs. */
function missingPriceEvidence(
  headers: Headers,
  lookup: HostPriceLookup | undefined,
): {
  missingHost: string | null;
  providerRequestId: string | null;
  upstreamModelHeader: string | null;
  catalogHosts: string[] | null;
} {
  const rawHost = headers.get("x-ou-provider")?.trim() ?? "";
  const id = headers.get("x-request-id") ?? "";
  const upstreamModel = headers.get("x-ou-upstream-model") ?? "";
  return {
    missingHost: /^[a-z0-9_.-]{1,64}$/i.test(rawHost) ? rawHost : null,
    providerRequestId: /^[a-z0-9_.:-]{1,128}$/i.test(id) ? id : null,
    upstreamModelHeader: /^[a-z0-9_./:-]{1,160}$/i.test(upstreamModel)
      ? upstreamModel
      : null,
    catalogHosts:
      lookup && "catalogHosts" in lookup ? (lookup.catalogHosts ?? null) : null,
  };
}

class OpenUncensoredChatModel extends OpenAICompatibleChatLanguageModel {
  private readonly hostPrices = new Map<
    string,
    ReturnType<OpenUncensoredChatModel["lookupHostPrice"]>
  >();

  constructor(
    modelId: string,
    config: ChatConfig,
    private readonly logger: EndpointLogger,
    private readonly fetchImpl: typeof globalThis.fetch,
    private readonly attempts: OpenUncensoredAttempts,
    private readonly listedRoute?: ModelOptionBase,
    private readonly failover?: RouteFailoverAttempts,
    private readonly recordAbsorbedCharge?: AbsorbedChargeRecorder,
  ) {
    super(modelId, config);
  }

  /** The wire layer has a next route for a broken stream. */
  get hasRouteFailover(): boolean {
    return this.failover !== undefined;
  }

  /** Credits of the failover requests finished so far, not yet settled. */
  routeFailoverCredits(
    operation: UsageRequestType,
    uncharged?: readonly UnchargedRequest[],
    shownPrice?: ModelOptionBase,
  ): number {
    return (
      this.failover?.finishedCredits(operation, uncharged, shownPrice) ?? 0
    );
  }

  /**
   * `measuredPrompt`: what the provider counted for this chat's latest finished
   * request. It prices an attempt that was cut before its usage frame.
   */
  async takeCharge(
    operation: UsageRequestType,
    measuredPrompt?: MeasuredPrompt | null,
    uncharged: readonly UnchargedRequest[] = [],
    shownPrice?: ModelOptionBase,
  ): Promise<OpenUncensoredCharge> {
    const taken = this.attempts.take();
    const priced = await Promise.all(
      taken.map((attempt) =>
        this.priceAttempt(attempt, operation, measuredPrompt),
      ),
    );
    // An attempt the provider cut (its error event, a body it ended without
    // [DONE] or failed, a stall or first-token timeout) is never billed to
    // the user: it is stored as absorbed provider cost (ledgered = false) and
    // stays off the ledger row, so it is counted once.
    const billable: {
      attempt: (typeof taken)[number];
      charge: (typeof priced)[number];
    }[] = [];
    for (const [index, charge] of priced.entries()) {
      const attempt = taken[index];
      if (!attempt) {
        continue;
      }
      const waived = attempt.unanswered
        ? "empty-after-tools"
        : unchargedReason(attempt, uncharged);
      if (!charge.providerCut && !waived) {
        billable.push({ attempt, charge });
        continue;
      }
      void this.recordAbsorbedCharge?.({
        apiProvider: ApiProvider.OPENUNCENSORED,
        modelId: this.listedRoute?.id ?? this.modelId,
        providerModel: this.modelId,
        providerJobId: attempt.requestId,
        httpStatus: attempt.status ?? 200,
        costUsd: charge.receipt.usd,
        startedAt: new Date(attempt.startedAt),
        costSource:
          charge.receipt.billingBasis === "reported-cost"
            ? "provider-reported"
            : charge.receipt.billingBasis === "host-tariff"
              ? "catalog-price"
              : "estimate",
        endedBy:
          attempt.endedBy === "settlement" ||
          attempt.endedBy === "transport-error"
            ? "body-error"
            : attempt.endedBy,
        // A terminal SSE error can arrive without a finish_reason.
        ...(waived && { absorptionReason: waived }),
        finishReason: attempt.wireError
          ? "error"
          : (attempt.wireFinishReason ?? null),
      });
    }
    let upstreamCostUsd = 0;
    let fallbackCostUsd = 0;
    let upstreamProvider: string | null = null;
    let measured = false;
    let estimated = false;
    let cachedInputTokens = 0;
    let cacheWriteTokens = 0;
    let inputTokens = 0;
    let outputTokens = 0;
    const providerRequests: UsageProviderRequest[] = [];
    const billedRequestIds: string[] = [];
    // USD the user pays for: a cut attempt without a usage frame bills the
    // low end of its estimate; the rest of its receipt is ours.
    let billedUsd = 0;
    let userStoppedCredits = 0;
    let cutOffCarriedUsd = 0;
    // Credits over the price shown for the model: this route was our choice.
    let overShownPrice = 0;
    let shownPriceCarriedUsd = 0;
    for (const { attempt, charge } of billable) {
      providerRequests.push(charge.receipt);
      if (charge.receipt.billingBasis === "no-charge-evidence") {
        continue;
      }
      if (charge.receipt.billingBasis === "estimate") {
        estimated = true;
        fallbackCostUsd += charge.receipt.usd;
      } else {
        measured = true;
        upstreamCostUsd += charge.receipt.usd;
      }
      const billedAttemptUsd = charge.billedUsd;
      billedUsd += billedAttemptUsd;
      const attemptCredits = upstreamCostToCredits(billedAttemptUsd);
      const atShownPrice =
        this.listedRoute && charge.billedTokens
          ? capAtShownPrice(this.listedRoute, shownPrice, charge.billedTokens, {
              credits: attemptCredits,
              costUsd: billedAttemptUsd,
            })
          : { credits: attemptCredits, carriedUsd: 0 };
      overShownPrice += attemptCredits - atShownPrice.credits;
      shownPriceCarriedUsd += atShownPrice.carriedUsd;
      if (!charge.providerCut) {
        cutOffCarriedUsd += Math.max(0, charge.receipt.usd - billedAttemptUsd);
      }
      if (billedAttemptUsd > 0 && charge.receipt.id) {
        billedRequestIds.push(charge.receipt.id);
      }
      if (
        (attempt?.abortReason === AbortReason.USER_CANCELLED ||
          attempt?.abortReason === AbortReason.SUPERSEDED) &&
        attempt.wireFinishReason === undefined
      ) {
        userStoppedCredits += atShownPrice.credits;
      }
      upstreamProvider = charge.host ?? upstreamProvider;
      cachedInputTokens += charge.cachedInputTokens;
      cacheWriteTokens += charge.cacheWriteTokens;
      inputTokens += charge.billedTokens?.inputTokens ?? 0;
      outputTokens += charge.billedTokens?.outputTokens ?? 0;
    }
    const credits = toLedgerCredits(
      Math.max(0, upstreamCostToCredits(billedUsd) - overShownPrice),
    );
    return {
      credits,
      ...(userStoppedCredits > 0 && { userStoppedCredits }),
      upstreamCost: {
        upstreamCostUsd,
        fallbackCostUsd,
        upstreamProvider,
        billingBasis: measured
          ? estimated
            ? "mixed"
            : "upstream_cost"
          : "token_price",
        ...(cutOffCarriedUsd > 0 && { cutOffCarriedUsd }),
        ...(shownPriceCarriedUsd > 0 && { shownPriceCarriedUsd }),
        requestType: operation,
        providerRequests,
      },
      tokenUsage: {
        inputTokens,
        outputTokens,
        cachedInputTokens,
        cacheWriteTokens,
      },
      // Zero-cost requests stay in providerRequests for reconciliation. The
      // ledger's job IDs identify the attempts that contributed to its debit.
      providerJob: mergeProviderJobIds(billedRequestIds),
      requestCount: billable.length,
      failoverCharges:
        this.failover?.take(operation, uncharged, shownPrice) ?? [],
    };
  }

  private async priceAttempt(
    attempt: OpenUncensoredAttempt,
    operation: UsageRequestType,
    measuredPrompt?: MeasuredPrompt | null,
  ): Promise<
    UsageCacheTokens & {
      receipt: UsageProviderRequest;
      /** What the person pays for: at most `receipt.usd`. */
      billedUsd: number;
      /** The tokens `billedUsd` pays for; absent when nothing is billed. */
      billedTokens?: PricedTokens;
      host: string | null;
      /** The provider cut this attempt: absorbed, never billed. */
      providerCut: boolean;
    }
  > {
    const { headers, usage, status, requestId, costUsd, endedBy, abortReason } =
      attempt;
    const { routingQuote } = attempt;
    // The caller's connection closed and our request signal cancelled the
    // attempt. "settlement" with no status: the turn settled while the fetch
    // still waited for headers, before its rejection landed (prod vtRoAh
    // 12-10/12-11, v1 callers that disconnected mid-wait).
    const disconnected =
      abortReason === AbortReason.CLIENT_DISCONNECTED &&
      attempt.cancelSource === "request-signal" &&
      (attempt.readErrorName === "AbortError" ||
        endedBy === "cancelled" ||
        (endedBy === "settlement" && status === null));
    const model = headers.get("x-ou-model")?.trim() || this.modelId;
    const headerHost = readResponseHost(headers);
    const host = servingHost(headerHost, attempt.reportedHost);
    const upstreamModel = headers.get("x-ou-upstream-model")?.trim() ?? "";
    const readErrorName = attempt.readErrorName ?? "";
    const rawInput = wireTokenCount(usage.prompt_tokens);
    const rawOutput = wireTokenCount(usage.completion_tokens);
    const rawTotal = wireTokenCount(usage.total_tokens);
    const outputDetails = isJsonRecord(usage.completion_tokens_details)
      ? usage.completion_tokens_details
      : undefined;
    const reasoningTokens = wireTokenCount(outputDetails?.reasoning_tokens);
    const usagePresent = [rawInput, rawOutput, rawTotal, reasoningTokens].some(
      (count) => (count ?? 0) > 0,
    );
    const receiptBase = {
      id: requestId,
      status,
      endedBy,
      ...(abortReason ? { abortReason } : {}),
      ...(/^[a-z][a-z0-9_.-]{0,63}$/i.test(readErrorName)
        ? { readErrorName }
        : {}),
      ...(/^[a-z0-9_./:-]{1,160}$/i.test(upstreamModel)
        ? { upstreamModel }
        : {}),
      startedAt: attempt.startedAt,
      endedAt: attempt.endedAt,
      toolOutput: attempt.toolOutput,
      attempt: attempt.attempt,
    };
    const evidence = {
      operation,
      model,
      host,
      responseHeaderHost: headerHost ?? null,
      responseBodyHost: attempt.reportedHost ?? null,
      status,
      endedBy,
      abortReason,
      cancelSource: attempt.cancelSource,
      bodyKind: attempt.bodyKind,
      sawSseDone: attempt.sawSseDone,
      upstreamModel: receiptBase.upstreamModel,
      readErrorName: receiptBase.readErrorName,
      ...(attempt.transportFailure
        ? { transportFailure: attempt.transportFailure }
        : {}),
      startedAt: attempt.startedAt,
      endedAt: attempt.endedAt,
      toolOutput: attempt.toolOutput,
      attempt: attempt.attempt,
      streamFailureEvidence: {
        providerRequestId: requestId,
        responseHeadersReceived: status !== null,
        wireBodyBytes: attempt.wireBodyBytes,
        outputBytes: attempt.outputBytes,
        upstreamCostReported: costUsd !== null,
        wireInputTokens: rawInput ?? null,
        wireOutputTokens: rawOutput ?? null,
        wireTotalTokens: rawTotal ?? null,
        wireReasoningTokens: reasoningTokens ?? null,
        wireUsagePayloadCount: attempt.usagePayloadCount,
        invalidDataEventCount: attempt.invalidDataEventCount,
        pinnedRouteUsed: attempt.pinnedHost !== undefined,
        ...(attempt.timeout ? { timeout: { ...attempt.timeout } } : {}),
      },
    };
    const accepted = status !== null && status >= 200 && status < 300;
    const failedBeforeBody =
      endedBy === "body-error" &&
      attempt.bodyKind === "sse" &&
      attempt.transportFailure?.signalAborted === false &&
      attempt.wireBodyBytes === 0;
    // A 200 stream whose first event is the provider's own 4xx rejection
    // (context window, bad request) before any output: nothing ran, and its
    // usage frame says 0. Estimating the prompt billed $0.0796 of absorbed
    // cost for a rejected 603k-token request (prod 2026-12-19 EQY2BM).
    const rejectedInBand =
      attempt.wireError?.status !== undefined &&
      attempt.wireError.status !== null &&
      attempt.wireError.status >= 400 &&
      attempt.wireError.status < 500 &&
      attempt.outputBytes === 0;
    // Transport may fail after headers and before any response bytes. A
    // missing receipt at that boundary cannot justify an estimated debit.
    // An accepted request expressly cancelled by its caller can bill input.
    if (
      (!accepted || failedBeforeBody || rejectedInBand) &&
      costUsd === null &&
      !usagePresent
    ) {
      const log =
        (status === null || failedBeforeBody) &&
        abortReason !== AbortReason.USER_CANCELLED &&
        abortReason !== AbortReason.SUPERSEDED &&
        !disconnected
          ? this.logger.warn.bind(this.logger)
          : this.logger.info.bind(this.logger);
      log(
        disconnected
          ? "[OpenUncensored] Disconnected chat attempt has no charge evidence"
          : "[OpenUncensored] Chat attempt has no charge evidence",
        evidence,
      );
      return {
        receipt: {
          ...receiptBase,
          host,
          usd: 0,
          billingBasis: "no-charge-evidence",
        },
        billedUsd: 0,
        host,
        cachedInputTokens: 0,
        cacheWriteTokens: 0,
        providerCut: false,
      };
    }

    const derivedInput =
      rawTotal !== undefined && rawOutput !== undefined && rawTotal > rawOutput
        ? rawTotal - rawOutput
        : undefined;
    const observedInput =
      rawInput === undefined || rawInput === 0 ? derivedInput : rawInput;
    const estimatedInput =
      observedInput === undefined || attempt.usageEstimated;
    // Nothing reported (a stop cuts the stream before its usage frame): the
    // chat's own measured numbers price it.
    const cutPrompt =
      observedInput === undefined
        ? cutOffPrompt(attempt.estimatedInputTokens, measuredPrompt)
        : undefined;
    const inputTokens =
      observedInput === undefined
        ? (cutPrompt?.cost.inputTokens ?? 0)
        : attempt.usageEstimated
          ? Math.max(attempt.estimatedInputTokens, observedInput)
          : observedInput;
    const outputEstimate = Math.ceil(attempt.outputBytes / 3);
    const derivedOutput =
      observedInput !== undefined &&
      rawTotal !== undefined &&
      rawTotal >= observedInput
        ? rawTotal - observedInput
        : undefined;
    const observedOutput = Math.max(rawOutput ?? 0, derivedOutput ?? 0);
    const estimatedOutput =
      attempt.usageEstimated ||
      (rawOutput === undefined && derivedOutput === undefined) ||
      (rawOutput !== undefined && observedOutput > rawOutput) ||
      observedOutput < (reasoningTokens ?? 0) ||
      (observedOutput === 0 && outputEstimate > 0);
    const observedOrEstimatedOutput = estimatedOutput
      ? Math.max(observedOutput, reasoningTokens ?? 0, outputEstimate)
      : observedOutput;
    // The provider caps its bill at the requested limit, including reasoning.
    // Retain provider-reported usage when the exact charge is available.
    const outputTokens =
      costUsd === null && attempt.maxOutputTokens !== undefined
        ? Math.min(observedOrEstimatedOutput, attempt.maxOutputTokens)
        : observedOrEstimatedOutput;
    const billedOutputTokens = estimatedOutput
      ? Math.min(
          outputTokens,
          Math.max(
            observedOutput,
            reasoningTokens ?? 0,
            chargedOutputTokens(attempt.outputBytes),
          ),
        )
      : outputTokens;
    const usageEstimated = estimatedInput || estimatedOutput;
    const cache = readCacheUsage({ raw: usage });
    const cachedInputTokens =
      cutPrompt?.cost.cachedInputTokens ??
      (estimatedInput ? 0 : Math.min(inputTokens, cache.cachedInputTokens));
    const cacheWriteTokens = Math.min(
      inputTokens - cachedInputTokens,
      cache.cacheWriteTokens,
    );
    const quoted = routingQuote?.status === "found" ? routingQuote : undefined;
    const pinnedRates =
      quoted && attempt.pinnedHost === quoted.rates.name
        ? this.agreedRates(quoted, model, host, upstreamModel)
        : undefined;
    const lookup =
      !pinnedRates && host
        ? await this.getHostPrice(model, host, upstreamModel || undefined)
        : undefined;
    const rates = pinnedRates ?? lookup?.rates;
    const resolvedHost = rates?.name ?? host;
    const estimated = costUsd === null && (usageEstimated || !rates);
    const tariff = this.requestTariff(rates);
    const rateSource =
      tariff === undefined || tariff === this.listedRoute
        ? "listed-route"
        : pinnedRates
          ? "agreed-tariff"
          : "serving-host-tariff";
    const tariffUsd = (input: number, cached: number, output: number): number =>
      calculateTokenCostUsd(
        tariff ?? {},
        input,
        output,
        cached,
        cacheWriteTokens,
        0,
        0,
        attempt.startedAt,
        !estimatedInput || cutPrompt !== undefined,
      );
    const usd =
      costUsd ?? tariffUsd(inputTokens, cachedInputTokens, outputTokens);
    // The cost of a stopped request that came without its token counts is
    // capped like a receipt (chargeCutOffStep).
    const billsReceipt =
      costUsd !== null &&
      (cutPrompt === undefined ||
        tariff === undefined ||
        abortReason === undefined);
    const billedTokens: PricedTokens = {
      ...(billsReceipt
        ? { inputTokens, cachedInputTokens, outputTokens }
        : {
            inputTokens: cutPrompt?.charge.inputTokens ?? inputTokens,
            cachedInputTokens:
              cutPrompt?.charge.cachedInputTokens ?? cachedInputTokens,
            outputTokens: billedOutputTokens,
          }),
      cacheWriteTokens,
      requestStartedAt: attempt.startedAt,
      promptCountKnown: !estimatedInput || cutPrompt !== undefined,
    };
    const billedUsd = billsReceipt
      ? costUsd
      : Math.min(
          usd,
          tariffUsd(
            billedTokens.inputTokens,
            billedTokens.cachedInputTokens,
            billedTokens.outputTokens,
          ),
        );
    const cancelledByUser = abortReason === AbortReason.USER_CANCELLED;
    // The provider itself ended the response with an error: its own in-band
    // error event, a body it closed without [DONE], or a body it terminated
    // with no abort on our side. No final usage frame can follow such an end,
    // so what streamed is the only billing basis. A clean [DONE] without
    // usage and without any error is a provider defect and stays a warning.
    const providerFailed =
      abortReason === undefined &&
      (attempt.wireError !== undefined ||
        (endedBy === "body" && attempt.sawSseDone === false) ||
        (endedBy === "body-error" &&
          attempt.transportFailure?.signalAborted === false));
    // A new run in the same thread replaced this one (the user sent again
    // while it streamed): a deliberate stop like the user's own cancel.
    const replaced = abortReason === AbortReason.SUPERSEDED;
    const log =
      estimated &&
      !(
        (cancelledByUser || replaced || disconnected || providerFailed) &&
        rates
      )
        ? this.logger.warn.bind(this.logger)
        : this.logger.info.bind(this.logger);
    const servingTariff = rates
      ? {
          inputTokenCost: rates.input,
          outputTokenCost: rates.output,
          cacheReadTokenCost: rates.cacheRead,
        }
      : undefined;
    // A reported dollar amount does not establish a tariff on its own.
    const receiptTariff =
      costUsd === null
        ? tariff
        : servingTariff &&
            Math.abs(
              calculateTokenCostUsd(
                servingTariff,
                inputTokens,
                outputTokens,
                cachedInputTokens,
                cacheWriteTokens,
              ) - costUsd,
            ) < 1e-8
          ? servingTariff
          : undefined;
    const billingBasis =
      costUsd !== null
        ? "reported-cost"
        : estimated
          ? "estimate"
          : "host-tariff";
    log(
      estimated
        ? cancelledByUser && rates
          ? "[OpenUncensored] User-cancelled chat attempt billed from estimated usage"
          : replaced && rates
            ? "[OpenUncensored] Replaced chat attempt billed from estimated usage"
            : disconnected && rates
              ? "[OpenUncensored] Disconnected chat attempt billed from estimated usage"
              : providerFailed && rates
                ? OperationalOutcome.OPENUNCENSORED_FAILED_STREAM_ESTIMATE
                : "[OpenUncensored] Chat attempt billed from estimated usage or tariff"
        : "[OpenUncensored] Chat attempt measured",
      {
        ...evidence,
        streamFailureEvidence: {
          ...evidence.streamFailureEvidence,
          providerFailed,
          wireError: attempt.wireError ?? null,
          wireFinishReason: attempt.wireFinishReason ?? null,
          sawNullUsage: attempt.sawNullUsage,
          sawNonObjectUsage: attempt.sawNonObjectUsage,
          pricingSource: costUsd !== null ? "provider-cost" : rateSource,
          catalogModel: lookup?.catalogModel ?? null,
          responseModelLookup: lookup?.responseModelLookup ?? null,
          requestedModel: this.modelId,
        },
        host: resolvedHost,
        inputTokens,
        outputTokens,
        cachedInputTokens,
        cacheWriteTokens,
        reasoningTokens,
        estimatedInput,
        estimatedOutput,
        reportedInputTokens: rawInput,
        reportedOutputTokens: rawOutput,
        reportedTotalTokens: rawTotal,
        upstreamCostUsd: usd,
        billedUsd,
        measuredPrompt: measuredPrompt ? { ...measuredPrompt } : null,
        billingBasis,
        ...(estimated && {
          estimatePricingInputs: {
            rateSource,
            inputPerMillion: tariff?.inputTokenCost ?? null,
            outputPerMillion: tariff?.outputTokenCost ?? null,
            cacheReadPerMillion: tariff?.cacheReadTokenCost ?? null,
            requestStartedAt: attempt.startedAt,
          },
        }),
        hostPriceStatus: rates ? "found" : (lookup?.status ?? null),
        catalogFailure:
          lookup && "catalogFailure" in lookup
            ? { ...lookup.catalogFailure }
            : undefined,
        routingQuote: {
          status: routingQuote?.status ?? null,
          quotedHost:
            routingQuote?.status === "found"
              ? boundedHost(routingQuote.rates.name)
              : null,
          pinnedHost: boundedHost(attempt.pinnedHost),
          catalogFailure:
            routingQuote?.status === "catalog-unavailable"
              ? { ...routingQuote.catalogFailure }
              : undefined,
        },
        usageEstimated,
        streamUsageRequested: attempt.streamUsageRequested,
        providerMarkedUsageEstimated: attempt.usageEstimated,
        usagePayloadCount: attempt.usagePayloadCount,
        invalidDataEventCount: attempt.invalidDataEventCount,
      },
    );
    return {
      receipt: {
        ...receiptBase,
        host: resolvedHost,
        usd,
        billingBasis,
        // The listed price is the price OpenUncensored charges.
        settlementMultiplier: 1,
        tokens: {
          input: inputTokens,
          output: outputTokens,
          reportedInput: rawInput ?? null,
          reportedOutput: rawOutput ?? null,
          reportedTotal: rawTotal ?? null,
          reasoning: reasoningTokens ?? null,
          cacheRead: cachedInputTokens,
          cacheWrite: cacheWriteTokens,
          estimatedInput,
          estimatedOutput,
        },
        ...(receiptTariff?.inputTokenCost !== undefined &&
          receiptTariff.outputTokenCost !== undefined && {
            tariff: {
              input: receiptTariff.inputTokenCost,
              output: receiptTariff.outputTokenCost,
              cacheRead:
                receiptTariff.cacheReadTokenCost ??
                receiptTariff.inputTokenCost,
              cacheWrite: receiptTariff.inputTokenCost,
            },
          }),
      },
      billedUsd,
      billedTokens,
      host: resolvedHost,
      cachedInputTokens,
      cacheWriteTokens,
      // Also a stream the provider closed without any finish reason (even
      // after [DONE]) or with finish_reason=error: it never completed.
      providerCut:
        providerFailed ||
        attempt.wireFinishReason === "error" ||
        (abortReason === undefined &&
          accepted &&
          endedBy === "body" &&
          attempt.bodyKind === "sse" &&
          attempt.wireFinishReason === undefined) ||
        abortReason === AbortReason.PROVIDER_STALL_TIMEOUT ||
        abortReason === AbortReason.PROVIDER_FIRST_TOKEN_TIMEOUT,
    };
  }

  private getHostPrice(
    model: string,
    host: string,
    upstreamModel?: string,
  ): ReturnType<OpenUncensoredChatModel["lookupHostPrice"]> {
    const key = JSON.stringify([model, host, upstreamModel]);
    const cached = this.hostPrices.get(key);
    if (cached) {
      return cached;
    }
    const lookup = this.lookupHostPrice(model, host, upstreamModel).then(
      (result) => {
        if (!result.rates) {
          this.hostPrices.delete(key);
        }
        return result;
      },
    );
    this.hostPrices.set(key, lookup);
    return lookup;
  }

  /**
   * Price of a request whose cost never arrived (a stop closes the stream
   * before the usage frame). OpenUncensored charges one price per model,
   * whichever host serves it: 12,669 of 12,669 GLM 5.3 requests of 2026-12
   * cost our listed price, while the serving hosts' own tariffs in its catalog
   * read up to 2.6 times that.
   */
  private requestTariff(
    rates: HostPriceLookup["rates"],
  ): Parameters<typeof calculateTokenCostUsd>[0] | undefined {
    const route = this.listedRoute;
    if (
      route?.providerModel === this.modelId &&
      route.inputTokenCost !== undefined &&
      route.outputTokenCost !== undefined
    ) {
      return route;
    }
    return rates
      ? {
          inputTokenCost: rates.input,
          outputTokenCost: rates.output,
          cacheReadTokenCost: rates.cacheRead,
        }
      : undefined;
  }

  private priceUsage(
    usage: ReturnType<typeof readBillableUsage>,
    rates: HostPriceLookup["rates"],
    maxOutputTokens: number | undefined,
  ): { cost: number | null; estimatedCost: number | null } {
    // A stream can deliver output and finish normally or at a length limit
    // without sending the usage chunk. Price the estimates at the known rate
    // and keep them separate from exact upstream cost.
    if (!usage.usageReported && !usage.estimatedOutput) {
      return { cost: null, estimatedCost: null };
    }
    const outputTokens = Math.min(
      usage.outputTokens,
      maxOutputTokens ?? usage.outputTokens,
    );
    const tariff = this.requestTariff(rates);
    if (!tariff) {
      return { cost: null, estimatedCost: null };
    }
    const cost = calculateTokenCostUsd(
      tariff,
      usage.inputTokens,
      outputTokens,
      usage.cachedInputTokens,
      usage.cacheWriteTokens,
    );
    const usd = Number.isFinite(cost) ? cost : null;
    // Without a named host the usage frame is not proof enough of a cost.
    return rates && usage.usageComplete
      ? { cost: usd, estimatedCost: null }
      : { cost: null, estimatedCost: usd };
  }

  private async lookupHostPrice(
    model: string,
    host: string,
    upstreamModel?: string,
  ): Promise<
    HostPriceLookup & {
      catalogModel: string;
      responseModelLookup: HostPriceLookup["status"] | null;
    }
  > {
    const lookup = await fetchOpenUncensoredHostPrice(
      model,
      host,
      this.fetchImpl,
      upstreamModel,
    );
    if (lookup.rates || model === this.modelId) {
      return { ...lookup, catalogModel: model, responseModelLookup: null };
    }
    // Some responses identify the serving model by its upstream alias.
    // The router can publish the same host's tariff under the requested ID.
    const requested = await fetchOpenUncensoredHostPrice(
      this.modelId,
      host,
      this.fetchImpl,
      upstreamModel,
    );
    return {
      ...requested,
      catalogModel: this.modelId,
      responseModelLookup: lookup.status,
    };
  }

  private agreedRates(
    quote: Extract<OpenUncensoredAttempt["routingQuote"], { status: "found" }>,
    model: string,
    host: string | null,
    upstreamModel: string | undefined,
  ): HostPriceLookup["rates"] {
    const name = host?.toLowerCase();
    const matchesHost = name === quote.rates.name.toLowerCase();
    const matchesGenericHost =
      (!name || name === "openuncensored") &&
      (!upstreamModel ||
        upstreamModel === quote.upstreamModel ||
        upstreamModel === this.modelId);
    return model === this.modelId && (matchesHost || matchesGenericHost)
      ? quote.rates
      : undefined;
  }

  async quoteBudgetCeiling(
    signal: AbortSignal,
  ): Promise<HostPriceLookup["rates"]> {
    if (this.listedRoute?.providerModel !== this.modelId) {
      return undefined;
    }
    return await fetchOpenUncensoredServingCeiling(
      this.modelId,
      this.fetchImpl,
      signal,
    );
  }

  private async beginPricedCall(options: CallOptions): Promise<{
    options: CallOptions;
    quote: OpenUncensoredAttempt["routingQuote"];
  }> {
    const needsVision = options.prompt.some(
      (message) =>
        Array.isArray(message.content) &&
        message.content.some(
          (part) =>
            part.type === "file" &&
            part.mediaType.toLowerCase().startsWith("image/"),
        ),
    );
    const quote =
      this.listedRoute?.providerModel === this.modelId &&
      options.providerOptions?.[ApiProvider.OPENUNCENSORED]?.routing ===
        undefined
        ? await fetchOpenUncensoredPricedHost(
            this.modelId,
            this.fetchImpl,
            options.abortSignal,
            {
              inputTokens: estimatePromptTokens(options),
              outputTokens: Math.min(
                options.maxOutputTokens ?? PRICE_REFERENCE_OUTPUT_TOKENS,
                PRICE_REFERENCE_OUTPUT_TOKENS,
              ),
              needsVision,
            },
          )
        : undefined;
    this.attempts.beginCall(quote);
    if (quote?.status !== "found") {
      return { options, quote };
    }
    return {
      options: {
        ...options,
        providerOptions: {
          ...options.providerOptions,
          [ApiProvider.OPENUNCENSORED]: {
            ...options.providerOptions?.[ApiProvider.OPENUNCENSORED],
            routing: pinHost(quote.rates.name),
          },
        },
      },
      quote,
    };
  }

  override async doGenerate(options: CallOptions): Promise<GenerateResult> {
    const call = await this.beginPricedCall(options);
    const result = await super.doGenerate(call.options);
    const headers = new Headers(result.response?.headers);
    const providerMetadata =
      result.providerMetadata?.[ApiProvider.OPENUNCENSORED];
    const host = servingHost(
      readResponseHost(headers),
      providerMetadata?.reportedHost,
    );
    const model = headers.get("x-ou-model")?.trim() || this.modelId;
    const reportedCost =
      result.providerMetadata?.[ApiProvider.OPENUNCENSORED]?.reportedCost;
    if (typeof reportedCost === "number") {
      return {
        ...result,
        providerMetadata: {
          ...result.providerMetadata,
          [ApiProvider.OPENUNCENSORED]: {
            ...result.providerMetadata?.[ApiProvider.OPENUNCENSORED],
            provider: host,
            model,
            usage: { cost: reportedCost },
          },
        },
      };
    }

    // Non-streamed calls (e.g. vision bridge, describe_image) may omit
    // a charge; compute the serving host's cost from headers and usage,
    // matching doStream().
    const upstreamModel = headers.get("x-ou-upstream-model")?.trim();
    const agreedRates =
      call.quote?.status === "found"
        ? this.agreedRates(call.quote, model, host, upstreamModel)
        : undefined;
    const lookup =
      !agreedRates && host
        ? await this.getHostPrice(model, host, upstreamModel)
        : undefined;
    const rates = agreedRates ?? lookup?.rates;
    const pricedHost = rates?.name ?? host;
    const tokens = readBillableUsage(
      result.usage,
      0,
      estimatePromptTokens(options),
    );
    const pricing = this.priceUsage(tokens, rates, options.maxOutputTokens);
    const usage = {
      ...(lookup && "catalogFailure" in lookup
        ? { catalogFailure: { ...lookup.catalogFailure } }
        : {}),
      ...tokens,
      hostPriceFound: rates !== undefined,
      hostPriceStatus: agreedRates
        ? "found"
        : (lookup?.status ?? "host-header-missing"),
      catalogModel: lookup?.catalogModel ?? null,
      responseModelLookup: lookup?.responseModelLookup ?? null,
      ...(rates ? {} : missingPriceEvidence(headers, lookup)),
      ...pricing,
    };
    if (pricing.cost !== null) {
      this.logger.info("[OpenUncensored] Generate host cost", {
        model,
        host: pricedHost,
        inputTokenCost: rates?.input,
        outputTokenCost: rates?.output,
        cacheReadTokenCost: rates?.cacheRead ?? rates?.input,
        providerRequestId: missingPriceEvidence(headers, lookup)
          .providerRequestId,
        ...usage,
      });
    }
    return {
      ...result,
      providerMetadata: {
        ...result.providerMetadata,
        [ApiProvider.OPENUNCENSORED]: {
          ...result.providerMetadata?.[ApiProvider.OPENUNCENSORED],
          provider: pricedHost,
          model,
          usage,
        },
      },
    };
  }

  override async doStream(options: CallOptions): Promise<StreamResult> {
    const call = await this.beginPricedCall(options);
    const failoversBefore = this.failover?.started ?? 0;
    const result = await super.doStream(call.options);
    const initialFailoverRoute =
      this.failover && this.failover.started > failoversBefore
        ? this.failover.label
        : undefined;
    const { quote } = call;
    const quoted = quote?.status === "found" ? quote : undefined;
    const headersAt = performance.now();
    const headers = new Headers(result.response?.headers);
    const host = readResponseHost(headers) ?? null;
    const model = headers.get("x-ou-model")?.trim() || this.modelId;
    const upstreamModel = headers.get("x-ou-upstream-model")?.trim();
    const agreedRates = quoted
      ? this.agreedRates(quoted, model, host, upstreamModel)
      : undefined;
    // A generic header may be resolved by the final OU event. Defer that
    // lookup until its serving provider is known.
    const hostPrice =
      !agreedRates && host && host.toLowerCase() !== "openuncensored"
        ? this.getHostPrice(model, host, upstreamModel)
        : undefined;
    const { logger } = this;
    const requestIdHeader = headers.get("x-request-id") ?? "";
    const requestId = /^[a-z0-9_.:-]{1,128}$/i.test(requestIdHeader)
      ? requestIdHeader
      : null;
    let outputChars = 0;
    let lastOutputAt: number | null = null;
    let firstErrorKind: ReturnType<typeof streamErrorKind> | undefined;
    const { attempts } = this;

    return {
      ...result,
      stream: result.stream.pipeThrough(
        new TransformStream<StreamPart, StreamPart>({
          transform: async (part, controller): Promise<void> => {
            if (part.type === "text-delta" || part.type === "reasoning-delta") {
              outputChars += part.delta.length;
              lastOutputAt = performance.now();
            } else if (part.type === "tool-call") {
              outputChars += part.toolName.length + part.input.length;
              lastOutputAt = performance.now();
            } else if (part.type === "error") {
              firstErrorKind ??= streamErrorKind(part.error);
            }
            if (
              part.type === "text-start" ||
              part.type === "reasoning-start" ||
              part.type === "tool-input-start"
            ) {
              // An interrupted step never reaches finish. Make the response
              // header available as soon as its first output block opens.
              controller.enqueue({
                ...part,
                providerMetadata: {
                  ...part.providerMetadata,
                  [ApiProvider.OPENUNCENSORED]: {
                    ...part.providerMetadata?.[ApiProvider.OPENUNCENSORED],
                    requestId,
                    ...(initialFailoverRoute
                      ? { routeFailover: initialFailoverRoute }
                      : host
                        ? { upstreamProvider: host }
                        : {}),
                  },
                },
              });
              return;
            }
            if (part.type !== "finish") {
              controller.enqueue(part);
              return;
            }
            if (this.failover && this.failover.started > failoversBefore) {
              // The next route served the rest of this request: its usage
              // is not an OpenUncensored host's. Both are settled from the
              // wire (takeCharge): OU attempts here, the failover request
              // as its own charge row.
              controller.enqueue({
                ...part,
                providerMetadata: {
                  ...part.providerMetadata,
                  [ApiProvider.OPENUNCENSORED]: {
                    ...part.providerMetadata?.[ApiProvider.OPENUNCENSORED],
                    requestId,
                    routeFailover: this.failover.label,
                  },
                },
              });
              return;
            }

            const providerMetadata =
              part.providerMetadata?.[ApiProvider.OPENUNCENSORED];
            const reportedCost = providerMetadata?.reportedCost;
            const resolvedHost = servingHost(
              host,
              providerMetadata?.reportedHost,
            );
            const pinnedRates =
              resolvedHost === host ||
              resolvedHost?.toLowerCase() === agreedRates?.name.toLowerCase()
                ? agreedRates
                : undefined;
            // The SDK retains the last usage payload. The wire observer
            // merges fragments, but only one attempt is safe to match here.
            const attempt = attempts.singleStreamAttempt();
            const streamUsage = mergeSingleAttemptStreamUsage(
              part.usage,
              attempt,
            );
            const tokens = readBillableUsage(
              streamUsage,
              outputChars,
              estimatePromptTokens(options),
            );
            // The SDK supplies zero totals for absent fields in a partial
            // usage frame. Read the original counts for evidence only.
            const rawUsage = isJsonRecord(part.usage.raw)
              ? part.usage.raw
              : null;
            const streamEndedAt = performance.now();
            const streamFailureEvidence =
              tokens.estimatedOutput || tokens.estimatedInput
                ? {
                    endKind:
                      firstErrorKind ??
                      (part.finishReason.unified === "error"
                        ? "error-finish"
                        : "finish"),
                    requestId,
                    requestAborted: options.abortSignal?.aborted ?? false,
                    elapsedMs: Math.round(streamEndedAt - headersAt),
                    lastOutputAgeMs:
                      lastOutputAt === null
                        ? null
                        : Math.round(streamEndedAt - lastOutputAt),
                    receivedUsage: rawUsage !== null,
                    wireAttempts: attempts.streamAttemptEvidence(),
                    reportedInputTokens:
                      typeof rawUsage?.prompt_tokens === "number"
                        ? rawUsage.prompt_tokens
                        : null,
                    reportedOutputTokens:
                      typeof rawUsage?.completion_tokens === "number"
                        ? rawUsage.completion_tokens
                        : null,
                    wireUsage: attempt
                      ? {
                          usagePayloadCount: attempt.usagePayloadCount,
                          invalidDataEventCount: attempt.invalidDataEventCount,
                          sawSseDone: attempt.sawSseDone ?? false,
                          endedBy: attempt.endedBy,
                          providerMarkedEstimated: attempt.usageEstimated,
                          inputTokens:
                            wireTokenCount(attempt.usage.prompt_tokens) ?? null,
                          outputTokens:
                            wireTokenCount(attempt.usage.completion_tokens) ??
                            null,
                        }
                      : null,
                  }
                : null;
            const lookup =
              typeof reportedCost === "number" || pinnedRates || !resolvedHost
                ? undefined
                : await (hostPrice ??
                    this.getHostPrice(model, resolvedHost, upstreamModel));
            const rates = pinnedRates ?? lookup?.rates;
            const pricing =
              typeof reportedCost === "number"
                ? { cost: reportedCost, estimatedCost: null }
                : this.priceUsage(
                    tokens,
                    rates,
                    attempt?.maxOutputTokens ?? options.maxOutputTokens,
                  );
            const {
              inputTokens,
              outputTokens,
              estimatedInput,
              estimatedOutput,
            } = tokens;
            // The provider ended this step with an error part, a read
            // timeout, a body closed without [DONE] (or a finish reason
            // of error): it can send no usage after that, so the estimate
            // is the only basis. The failure itself is logged by the
            // stream-level error logs. A finish WITHOUT any error that
            // lacks usage stays a warning (provider defect).
            const providerEndedWithError =
              firstErrorKind === undefined
                ? part.finishReason.unified === "error"
                : firstErrorKind === "error-part" ||
                  firstErrorKind === "read-timeout" ||
                  (firstErrorKind === "eof-before-finish" &&
                    attempt?.sawSseDone === false);
            const usage = {
              ...(lookup && "catalogFailure" in lookup
                ? { catalogFailure: { ...lookup.catalogFailure } }
                : {}),
              ...tokens,
              providerEndedWithError,
              hostPriceFound: rates !== undefined,
              hostPriceStatus:
                typeof reportedCost === "number"
                  ? "reported-cost"
                  : pinnedRates
                    ? "found"
                    : (lookup?.status ?? "host-header-missing"),
              catalogModel: pinnedRates
                ? model
                : (lookup?.catalogModel ?? null),
              responseModelLookup: lookup?.responseModelLookup ?? null,
              quotedHost: quoted?.rates.name ?? null,
              quoteStatus: quote?.status ?? null,
              ...(quote?.status === "catalog-unavailable"
                ? { quoteCatalogFailure: { ...quote.catalogFailure } }
                : {}),
              hostAttribution: pinnedRates
                ? "agreed-route"
                : resolvedHost
                  ? "serving-host-catalog"
                  : "no-serving-host",
              responseHeaderHost: host,
              responseBodyHost: providerMetadata?.reportedHost ?? null,
              servingModelDiffersFromRequested: model !== this.modelId,
              ...(streamFailureEvidence ? { streamFailureEvidence } : {}),
              ...(pricing.cost === null
                ? {
                    finishReason: part.finishReason.unified,
                    ...missingPriceEvidence(headers, lookup),
                  }
                : {}),
              ...pricing,
            };
            if (estimatedOutput || estimatedInput) {
              const evidence = {
                providerEndedWithError,
                model,
                host: rates?.name ?? resolvedHost,
                inputTokens,
                estimatedInput,
                estimatedOutput,
                estimatedOutputTokens: outputTokens,
                outputChars,
                finishReason: part.finishReason.unified,
                hostPriceStatus: usage.hostPriceStatus,
                missingUsageFields: {
                  input: estimatedInput,
                  output: estimatedOutput,
                },
                costPresent: typeof reportedCost === "number",
                providerReceiptId: requestId,
                estimatePricingInputs: {
                  hostAttribution: usage.hostAttribution,
                  catalogModel: usage.catalogModel,
                  costUsd: pricing.cost,
                  estimatedCostUsd: pricing.estimatedCost,
                },
                streamFailureEvidence,
              };
              if (providerEndedWithError && rates) {
                logger.info(
                  OperationalOutcome.OPENUNCENSORED_FAILED_STREAM_ESTIMATE,
                  evidence,
                );
              } else {
                logger.warn(
                  "[OpenUncensored] Stream missing output usage",
                  evidence,
                );
              }
            }
            if (pricing.cost !== null) {
              logger.info("[OpenUncensored] Stream cost", {
                model,
                host: rates?.name ?? resolvedHost,
                inputTokenCost: rates?.input,
                outputTokenCost: rates?.output,
                cacheReadTokenCost: rates?.cacheRead ?? rates?.input,
                providerRequestId: requestId,
                ...usage,
              });
            }
            controller.enqueue({
              ...part,
              // Estimated counts replace the missing ones so the step's
              // token record (and any fallback price) covers prompt + output.
              usage:
                estimatedOutput || estimatedInput
                  ? {
                      ...streamUsage,
                      inputTokens: estimatedInput
                        ? { ...streamUsage.inputTokens, total: inputTokens }
                        : streamUsage.inputTokens,
                      outputTokens: estimatedOutput
                        ? { ...streamUsage.outputTokens, total: outputTokens }
                        : streamUsage.outputTokens,
                    }
                  : streamUsage,
              providerMetadata: {
                ...part.providerMetadata,
                ...(part.finishReason.unified === "length" && attempt
                  ? {
                      [RESPONSE_SHAPE_METADATA_KEY]: {
                        requestId: attempt.requestId ?? requestId,
                        responseId: attempt.responseId,
                        servingHost: resolvedHost,
                        requestedMaxOutputTokens:
                          attempt.maxOutputTokens ?? null,
                        reportedOutputTokens:
                          wireTokenCount(attempt.usage.completion_tokens) ??
                          null,
                        usageEstimated: attempt.usageEstimated,
                        wireFinishReason: attempt.wireFinishReason ?? null,
                        wireContentBytes: attempt.contentBytes,
                        wireReasoningBytes: attempt.reasoningBytes,
                        wireToolOutput: attempt.toolOutput,
                        sdkOutputChars: outputChars,
                      },
                    }
                  : {}),
                [ApiProvider.OPENUNCENSORED]: {
                  ...part.providerMetadata?.[ApiProvider.OPENUNCENSORED],
                  provider: rates?.name ?? resolvedHost,
                  model,
                  requestId,
                  usage,
                },
              },
            });
          },
        }),
      ),
    };
  }
}

const failureReceiptId = z.string().regex(/^[a-z0-9_.:-]{1,128}$/i);
const failureCode = z.string().regex(/^[a-z][a-z0-9_.-]{0,63}$/i);
/**
 * OpenUncensored's own key-check throttle (prod 2026-12-06 17:41,
 * shupm-3yesiojRtK): HTTP 429 "Too many requests with unrecognised API keys
 * right now. Retry shortly." while the same key billed six other turns that
 * minute. The AI SDK retries a 429 (default maxRetries 2, so 3 attempts per
 * request); when all of them hit this throttle the route is held so the NEXT
 * turn of the model starts on its next route, and a chat turn's request goes
 * once to that route (createFetch, retryableFailures).
 */
const KEYCHECK_THROTTLE_MESSAGE = /unrecogni[sz]ed api keys/i;
const KEYCHECK_THROTTLE_CODE = "key_lookup_throttled";
export const OU_KEYCHECK_THROTTLE_ATTEMPTS = 3;
const OU_INSUFFICIENT_QUOTA_CODE = "insufficient_quota";
/** Attempts the AI SDK makes per request (default maxRetries 2). */
const OU_SDK_ATTEMPTS = 3;
/**
 * The SDK waits at most 60 s before a retry (Retry-After under 60 s, else
 * 2 s / 4 s backoff). A held failure whose retry has not started by then
 * belongs to a caller that does not retry: it is logged, never dropped.
 * Only the log row waits; the request itself is untouched.
 */
const OU_RETRY_ARRIVAL_GRACE_MS = 65_000;

/**
 * Node/Bun timers are objects with unref(). Taken as a parameter so the union
 * survives (a typed const narrows to whichever setTimeout overload the active
 * lib picked), same as nano-gpt.ts unrefTimer.
 */
function unrefOuTimer(handle: number | { unref?: () => void }): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
}

/** One failed OpenUncensored attempt: its full log row and the part kept per retry. */
interface OuFailedAttempt {
  /** Key of the receipt held for the SDK's retry. */
  receiptKey?: string;
  metadata: { [key: string]: LoggerMetadata };
  summary: {
    status: number | null;
    upstreamErrorCode: string | number | null;
    retryAfter: string | null;
    providerRequestId: string | null;
    attemptKind: "sdk-request" | "mid-stream-retry" | "route-failover";
  };
}

function completedJsonReplacement(payload: JSONValue): boolean {
  if (
    !isJsonRecord(payload) ||
    (payload.error !== undefined && payload.error !== null) ||
    !isJsonArray(payload.choices)
  ) {
    return false;
  }
  const choice = payload.choices[0];
  if (!isJsonRecord(choice) || !isJsonRecord(choice.message)) {
    return false;
  }
  const { content, refusal, tool_calls: toolCalls } = choice.message;
  if (typeof refusal === "string" && refusal.trim() !== "") {
    return false;
  }
  if (
    choice.finish_reason === "tool_calls" ||
    choice.finish_reason === "function_call"
  ) {
    return (
      isJsonArray(toolCalls) &&
      toolCalls.some(
        (call) =>
          isJsonRecord(call) &&
          isJsonRecord(call.function) &&
          typeof call.function.name === "string" &&
          call.function.name !== "" &&
          typeof call.function.arguments === "string",
      )
    );
  }
  return (
    (choice.finish_reason === "stop" || choice.finish_reason === "length") &&
    (typeof content === "string"
      ? content.trim() !== ""
      : isJsonArray(content) &&
        content.some(
          (part) =>
            isJsonRecord(part) &&
            typeof part.text === "string" &&
            part.text.trim() !== "",
        ))
  );
}

/** Statuses the AI SDK retries (APICallError.isRetryable). */
function isSdkRetryableStatus(status: number): boolean {
  return status === 408 || status === 409 || status === 429 || status >= 500;
}

/**
 * Failures that, when every SDK attempt of one request hits them, mean the
 * route could not serve the turn at all: the key-check throttle above, and
 * (prod 2026-12-06 19:25, fcEQJtMenMDBTMTI) the OpenUncensored front proxy
 * answering HTTP 503 with an empty body and a `via` header in ~100 ms, i.e.
 * before any model host was reached. The structured gateway errors introduced
 * on 2026-12-13 carry the same availability signal. Exhausting attempts holds
 * the route so the next turn starts on the model's next route.
 */
function routeBlockingFailureKind(
  status: number,
  envelopeMessage: string | null | undefined,
  envelopeCode: string | number | null | undefined,
  bodyLength: number,
): "keycheck-throttled" | "front-proxy-unavailable" | null {
  if (
    status === 429 &&
    (envelopeCode === KEYCHECK_THROTTLE_CODE ||
      KEYCHECK_THROTTLE_MESSAGE.test(envelopeMessage ?? ""))
  ) {
    return "keycheck-throttled";
  }
  if (
    (status === 503 &&
      (bodyLength === 0 || envelopeCode === "router_restarting")) ||
    ((status === 502 || status === 503) &&
      envelopeCode === "upstream_unavailable")
  ) {
    return "front-proxy-unavailable";
  }
  return null;
}

const failureEnvelope = z.object({
  error: z
    .object({
      code: z.union([failureCode, z.number().int()]).nullish().catch(null),
      type: failureCode.nullish().catch(null),
      message: z.string().max(512).nullish().catch(null),
      request_id: failureReceiptId.nullish().catch(null),
    })
    .optional()
    .catch(undefined),
  ou: z
    .object({ request_id: failureReceiptId.nullish().catch(null) })
    .optional()
    .catch(undefined),
});

function openUncensoredHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    // eslint-disable-next-line i18next/no-literal-string
    Authorization: `Bearer ${agentEnv.OPENUNCENSORED_API_KEY}`,
    "X-OU-Strategy": OPENUNCENSORED_STRATEGY,
    "X-Title": "unbottled.ai",
  };
}

/**
 * Create an OpenUncensored provider using the OpenAI-compatible Chat API.
 */
export function createOpenUncensored(
  logger: EndpointLogger,
  // Explicit fetch — the fixture engine binds record/replay per execution
  // chain (createFixtureFetch); plain live fetch otherwise. Never global.
  fetchImpl: typeof globalThis.fetch,
  clientCache?: ClientPromptCache,
  listedRoute?: ModelOptionBase,
  catalogFetch = fetchImpl,
  /**
   * The model's next route for a mid-stream failover (chat turns only): a
   * stream dropped before any answer text or tool call continues there.
   */
  failoverRoute?: NextRoute,
  /** Stores provider-cut attempts as absorbed provider cost. */
  recordAbsorbedCharge?: AbsorbedChargeRecorder,
  /** Hashed end user for a request that fails over to NanoGPT. */
  endUserId?: string,
): {
  chat: (modelId: string) => OpenAICompatibleChatLanguageModel;
  /**
   * One streamed chat-completions request outside the AI SDK, through the
   * same wrapper as `chat()` (error logs, tool-call buffer, stall breaker).
   * Used by a mid-stream route failover from NanoGPT (route-failover.ts).
   */
  chatCompletionRequest: (
    modelId: string,
    body: string,
    signal: AbortSignal | null | undefined,
  ) => Promise<Response>;
} {
  const createFetch = (
    fetchChatAttempt: typeof globalThis.fetch,
    modelId: string,
    failover: RouteFailoverAttempts | undefined,
    initialKind: "sdk-request" | "route-failover",
    attempts?: OpenUncensoredAttempts,
  ): ((input: RequestInfo | URL, init?: RequestInit) => Promise<Response>) => {
    // Route-blocking failures of one kind in a row on this model instance:
    // the SDK retries a request by calling this fetch again, so the count
    // lives out here.
    let blockingFailures = 0;
    let blockingKind: "keycheck-throttled" | "front-proxy-unavailable" | null =
      null;
    // Retryable failures (the AI SDK's set: 408, 409, 429, 5xx) in a row on
    // this model instance, counted like blockingFailures.
    let retryableFailures = 0;
    // Responses the next route served after every OU attempt failed.
    const failoverResponses = new WeakSet<Response>();
    const streamRecoveries = new WeakMap<
      Response,
      (outcome: StreamOutcome) => void
    >();
    // Failed attempts the SDK is still retrying (or the failover may still
    // recover). Every failed request stays ONE error row (a vendor failure,
    // recovered or not: owner 2026-12-11, the vendor report needs them),
    // logged once its outcome is known: recovered by the SDK retry or the
    // NanoGPT failover (and which route), or not. Prod 12-05..12-11
    // (shupm-3y key-check 429s, fcEQJtMe empty-body 503s).
    let heldFailures: OuFailedAttempt[] = [];
    let retryArrivalTimer: ReturnType<typeof setTimeout> | undefined;
    const logFailedRequest = (
      attempt: OuFailedAttempt,
      ending:
        | "retries-exhausted"
        | "failover-failed"
        | "not-retried"
        | "request-aborted"
        | "taken-over-by-route-failover"
        | "retry-not-started",
      recovered = false,
    ): void => {
      clearTimeout(retryArrivalTimer);
      forgetPendingProviderReceipt(attempt.receiptKey);
      logger.error("[OpenUncensored] API Error", {
        ...attempt.metadata,
        model: modelId,
        recovered,
        retryEvidence: {
          failedAttempts: heldFailures.length + 1,
          ending,
          earlierAttempts: heldFailures.map(({ summary }) => ({ ...summary })),
        },
      });
      heldFailures = [];
    };
    const trackReplacement = async (
      startedBy: "sdk-retry" | "failover" | "mid-stream-retry",
      extra: OuFailedAttempt | undefined,
      response: Response,
      startedAt: number,
      requestBody: RequestInit["body"],
    ): Promise<void> => {
      const failed = extra ? [...heldFailures, extra] : heldFailures;
      const last = failed.at(-1);
      if (!last) {
        return;
      }
      clearTimeout(retryArrivalTimer);
      heldFailures = [];
      const replacementHeaders = {
        status: response.status,
        providerRequestId:
          failureReceiptId.safeParse(response.headers.get("x-request-id"))
            .data ?? null,
        elapsedMs: Math.round(performance.now() - startedAt),
      };
      const log = (
        recovered: boolean,
        replacementReceipt?: StreamOutcome,
      ): void => {
        const recoveredBy =
          failover && replacementReceipt?.servingHost === failover.label
            ? "failover"
            : replacementReceipt && replacementReceipt.attempt > 1
              ? "mid-stream-retry"
              : startedBy;
        logger.error("[OpenUncensored] API Error", {
          ...last.metadata,
          model: modelId,
          recovered,
          retryEvidence: {
            failedAttempts: failed.length,
            ending: recovered
              ? "recovered"
              : replacementReceipt?.cancelled
                ? "replacement-cancelled"
                : "replacement-failed",
            ...(recovered && {
              recoveredBy,
              recoveredRoute:
                recoveredBy === "failover"
                  ? (failover?.label ?? null)
                  : `${ApiProvider.OPENUNCENSORED}:${modelId}`,
            }),
            replacementStartedBy: startedBy,
            replacementHeaders,
            replacementReceipt,
            earlierAttempts: failed
              .slice(0, -1)
              .map(({ summary }) => ({ ...summary })),
          },
        });
      };
      const contentType = response.headers.get("content-type") ?? "";
      if (response.body && contentType.includes("text/event-stream")) {
        streamRecoveries.set(response, (outcome) =>
          log(outcome.recovered, outcome),
        );
        return;
      }
      const request =
        typeof requestBody === "string"
          ? parseJsonValue(requestBody)
          : undefined;
      const streamed = isJsonRecord(request) && request.stream === true;
      const text =
        !streamed && response.body && contentType.includes("json")
          ? await response
              .clone()
              .text()
              .catch(() => "")
          : "";
      const json = await safeParseJSON({ text, schema: z.json() });
      log(json.success && completedJsonReplacement(json.value));
    };
    const holdFailure = (
      attempt: OuFailedAttempt,
      signal: AbortSignal | null | undefined,
    ): void => {
      heldFailures.push(attempt);
      clearTimeout(retryArrivalTimer);
      const arrivalTimer = setTimeout(() => {
        const last = heldFailures.pop();
        if (last) {
          logFailedRequest(last, "retry-not-started");
        }
      }, OU_RETRY_ARRIVAL_GRACE_MS);
      // Never keep a process alive just to log a held failure.
      unrefOuTimer(arrivalTimer);
      retryArrivalTimer = arrivalTimer;
      // The chat's route failover may take this request over before the SDK
      // retries it: it then settles the receipt with its real outcome (same
      // as the NanoGPT adapter, see provider-failure-receipt.ts).
      attempt.receiptKey = registerPendingProviderReceipt(
        attempt.summary.providerRequestId,
        ({ recovered }) => {
          if (heldFailures.at(-1) === attempt) {
            heldFailures.pop();
            logFailedRequest(
              attempt,
              "taken-over-by-route-failover",
              recovered,
            );
          }
        },
      );
      // A stop during the retry wait ends the request without another
      // attempt: the failure stays an error.
      signal?.addEventListener(
        "abort",
        () => {
          const last = heldFailures.pop();
          if (last) {
            logFailedRequest(last, "request-aborted");
          }
        },
        { once: true },
      );
    };
    return async (
      input: RequestInfo | URL,
      init?: RequestInit,
    ): Promise<Response> => {
      let replaceVisibleRequested = false;
      if (clientCache && typeof init?.body === "string") {
        const parsed = parseJsonValue(init.body);
        if (isJsonRecord(parsed)) {
          applyClientCache(parsed, clientCache);
          init = bindProviderRequestBody(init, JSON.stringify(parsed), parsed);
        }
      }
      if (init?.headers) {
        // Internal opt-in header (chat loop): never sent upstream.
        const outgoing = new Headers(init.headers);
        if (outgoing.has(ATTEMPT_REPLACE_HEADER)) {
          replaceVisibleRequested =
            outgoing.get(ATTEMPT_REPLACE_HEADER) === "1";
          outgoing.delete(ATTEMPT_REPLACE_HEADER);
          init = { ...init, headers: outgoing };
        }
      }
      if (typeof init?.body === "string") {
        logProviderRequest("openuncensored", init.body);
      }
      const replaceOpeningAttempt = async (
        target: RouteFailoverAttempts,
        failedAttempt: OuFailedAttempt,
        startedAt: number,
      ): Promise<Response | undefined> => {
        const failedAttempts = heldFailures.length + 1;
        const lastStatus = failedAttempt.summary.status;
        const lastAttemptElapsedMs = Math.round(performance.now() - startedAt);
        const failoverStartedAt = performance.now();
        const response = await target
          .start(init?.body, init?.signal)
          .catch((error: Error) => error);
        if (response instanceof Response && response.ok && response.body) {
          logger.info(
            "[OpenUncensored] Every attempt failed before a response: failing over to the next route",
            {
              model: modelId,
              failoverRoute: target.label,
              failedAttempts,
              lastStatus,
              lastAttemptElapsedMs,
            },
          );
          await trackReplacement(
            "failover",
            failedAttempt,
            response,
            failoverStartedAt,
            init?.body,
          );
          failoverResponses.add(response);
          return response;
        }
        logFailedRequest(failedAttempt, "failover-failed");
        logger.warn("[OpenUncensored] Route failover could not start", {
          model: modelId,
          failoverRoute: target.label,
          failedAttempts,
          lastStatus,
          failoverStatus: response instanceof Response ? response.status : null,
          error: response instanceof Response ? null : response.message,
        });
        if (response instanceof Response) {
          void response.body?.cancel().catch(() => undefined);
        }
        return undefined;
      };
      const request = async (
        kind: typeof initialKind | "mid-stream-retry",
      ): Promise<Response> => {
        const startedAt = performance.now();
        const response = await fetchChatAttempt(input, init).catch(
          async (error: Error) => {
            // On 12-19..23 the OpenUncensored connection reset before
            // response headers. The SDK can retry the failed socket, but
            // waiting on the same route again can repeat the 30-second reset.
            // Try the alternate once on the opening attempt.
            const reset = attempts?.lastOpeningReset();
            if (
              reset?.attempt !== 1 ||
              reset.streamUsageRequested !== true ||
              !failover ||
              kind !== "sdk-request" ||
              init?.signal?.aborted
            ) {
              return Promise.reject(error);
            }
            const replacement = await replaceOpeningAttempt(
              failover,
              {
                summary: {
                  status: null,
                  upstreamErrorCode: "ECONNRESET",
                  retryAfter: null,
                  providerRequestId: null,
                  attemptKind: kind,
                },
                metadata: {
                  status: null,
                  upstreamErrorCode: "ECONNRESET",
                  upstreamResponseKind: "transport-error",
                  providerStepEvidence: {
                    requestedModel: modelId,
                    estimatedInputTokens: reset.estimatedInputTokens,
                    maxOutputTokens: reset.maxOutputTokens ?? null,
                    requestBytes:
                      typeof init?.body === "string"
                        ? wireMediaBytes(init.body)
                        : null,
                    responseElapsedMs: Math.round(
                      performance.now() - startedAt,
                    ),
                  },
                },
              },
              startedAt,
            );
            return replacement ?? Promise.reject(error);
          },
        );
        if (response.ok) {
          blockingFailures = 0;
          blockingKind = null;
          retryableFailures = 0;
          await trackReplacement(
            kind === "sdk-request" ? "sdk-retry" : "mid-stream-retry",
            undefined,
            response,
            startedAt,
            init?.body,
          );
          return response;
        }
        const body = await response.text().then(
          (text) => ({ text, interrupted: false }),
          () => ({ text: "", interrupted: true }),
        );
        const upstreamError = summarizeUpstreamError(
          "OpenUncensored",
          response.status,
          response.headers,
          body.text,
        );
        // The supplier can return its receipt in the JSON envelope without a
        // request-id header. Only parse small errors and retain typed fields.
        const parsed =
          !upstreamError.isHtmlPage && upstreamError.body.length <= 8192
            ? await safeParseJSON({
                text: upstreamError.body,
                schema: failureEnvelope,
              })
            : undefined;
        const envelope = parsed?.success ? parsed.value : undefined;
        const headerId = failureReceiptId.safeParse(
          response.headers.get("x-request-id"),
        ).data;
        const bodyId = envelope?.ou?.request_id ?? envelope?.error?.request_id;
        const upstreamErrorCode = envelope?.error?.code ?? null;
        const providerRequestId = headerId ?? bodyId ?? null;
        const failedAttempt: OuFailedAttempt = {
          summary: {
            status: response.status,
            upstreamErrorCode,
            retryAfter: response.headers.get("retry-after"),
            providerRequestId,
            attemptKind: kind,
          },
          metadata: {
            status: response.status,
            statusText: response.statusText,
            body: upstreamError.summary,
            upstreamResponseKind: upstreamError.isHtmlPage
              ? "edge-html"
              : "api",
            cfRay: upstreamError.cfRay,
            // Which model/host OpenUncensored tried, for routing complaints.
            ouModel: response.headers.get("x-ou-model"),
            ouProvider: response.headers.get("x-ou-provider"),
            requestAborted: init?.signal?.aborted ?? false,
            retryAfter: response.headers.get("retry-after"),
            ...(response.status === 429 &&
              upstreamErrorCode === KEYCHECK_THROTTLE_CODE && {
                occurrenceEvidence: { model: modelId, providerRequestId },
              }),
            providerStepEvidence: {
              providerRequestId,
              receiptSource: headerId ? "header" : bodyId ? "body" : null,
              requestedModel: modelId,
              attemptKind: kind,
              responseElapsedMs: Math.round(performance.now() - startedAt),
              responseBodyInterrupted: body.interrupted,
              responseHeaders: {
                cloudflareServer:
                  response.headers.get("server")?.toLowerCase() ===
                  "cloudflare",
                via: response.headers.has("via"),
                proxyStatus: response.headers.has("proxy-status"),
              },
              responseBodyKind: upstreamError.isHtmlPage
                ? "html"
                : envelope
                  ? envelope.error
                    ? "json-error"
                    : "json-object"
                  : upstreamError.body.length === 0
                    ? "empty"
                    : "other",
              upstreamErrorType: envelope?.error?.type ?? null,
              upstreamErrorCode,
              requestBytes:
                typeof init?.body === "string"
                  ? wireMediaBytes(init.body)
                  : null,
            },
          },
        };
        const failureKind =
          kind === "sdk-request" && !body.interrupted
            ? routeBlockingFailureKind(
                response.status,
                envelope?.error?.message,
                upstreamErrorCode,
                upstreamError.body.length,
              )
            : null;
        // 402 insufficient_quota: our OpenUncensored balance is used up (prod
        // 2026-12-25 16:35-17:22 UTC, kimi-k3.1-pro-uncensored: every turn
        // failed as "unknown error 500" while the model has other routes).
        // One answer proves the route cannot serve anyone, so new turns start
        // on the model's next route until the hold lapses and re-probes.
        if (
          kind === "sdk-request" &&
          response.status === 402 &&
          upstreamErrorCode === OU_INSUFFICIENT_QUOTA_CODE
        ) {
          const record = recordRouteStall(ApiProvider.OPENUNCENSORED, modelId, {
            kind: "key-refused",
            providerRequestId,
            attemptElapsedMs: Math.round(performance.now() - startedAt),
          });
          void reportProviderCreditsExhausted(
            ApiProvider.OPENUNCENSORED,
            logger,
          );
          logger.info(
            "[OpenUncensored] Credits used up: route held for new turns",
            { model: modelId, stallsInHold: record.stalls },
          );
        }
        if (failureKind) {
          blockingFailures =
            failureKind === blockingKind ? blockingFailures + 1 : 1;
          blockingKind = failureKind;
          if (blockingFailures === OU_KEYCHECK_THROTTLE_ATTEMPTS) {
            const record = recordRouteStall(
              ApiProvider.OPENUNCENSORED,
              modelId,
              {
                kind: failureKind,
                providerRequestId,
                attemptElapsedMs: Math.round(performance.now() - startedAt),
              },
            );
            logger.info(
              failureKind === "keycheck-throttled"
                ? "[OpenUncensored] Key-check throttle exhausted retries: route held for new turns"
                : "[OpenUncensored] Front proxy unavailable on every retry: route held for new turns",
              {
                model: modelId,
                failedAttempts: blockingFailures,
                stallsInHold: record.stalls,
              },
            );
          }
        } else {
          blockingFailures = 0;
          blockingKind = null;
        }
        const sdkRetryable =
          kind === "sdk-request" && isSdkRetryableStatus(response.status);
        if (kind === "sdk-request") {
          retryableFailures = sdkRetryable ? retryableFailures + 1 : 0;
        }
        const requestAborted = init?.signal?.aborted ?? false;
        const failoverDue =
          failover !== undefined &&
          kind === "sdk-request" &&
          retryableFailures === OU_SDK_ATTEMPTS &&
          !requestAborted;
        if (!failoverDue) {
          if (!sdkRetryable || requestAborted) {
            logFailedRequest(
              failedAttempt,
              requestAborted ? "request-aborted" : "not-retried",
            );
          } else if (heldFailures.length + 1 >= OU_SDK_ATTEMPTS) {
            logFailedRequest(failedAttempt, "retries-exhausted");
          } else {
            holdFailure(failedAttempt, init?.signal);
          }
        }
        if (failover && failoverDue) {
          // Prod 2026-12-09 23:24 (fcEQJtMenMDBTMTI + MTeZE8_TS3Pwzig_): three
          // empty-body 503s in a row ended the turn with "No output
          // generated" although the model has a NanoGPT route. The SDK has
          // no attempt left: this request goes ONCE to the next route.
          retryableFailures = 0;
          const replacement = await replaceOpeningAttempt(
            failover,
            failedAttempt,
            startedAt,
          );
          if (replacement) {
            return replacement;
          }
        }
        const failureResponse = upstreamErrorResponse(response, upstreamError);
        if (failedAttempt.receiptKey) {
          failureResponse.headers.set(
            PROVIDER_FAILURE_PENDING_HEADER,
            failedAttempt.receiptKey,
          );
        }
        // A direct failover has no SDK retry pending. Its provider error was
        // recorded above, so the caller can attach the routing outcome to it.
        return kind === "route-failover"
          ? markResponseFailureLogged(failureResponse)
          : failureResponse;
      };
      const response = await request(initialKind);
      if (!response.ok) {
        return response;
      }
      const { answersToolResults, owesNoAnswer } = classifyRequestAnswer(
        init?.body,
      );
      if (failover && failoverResponses.has(response)) {
        // The next route's body: no OU resend, no second failover.
        return withBufferedToolCalls(response, {
          provider: "OpenUncensored",
          requiresTerminalEvent: true,
          responseHost: failover.label,
          requestBody: init?.body,
          onStreamOutcome: streamRecoveries.get(response),
          owesNoAnswer,
          logger,
        });
      }
      // A model's `refusal` field (dropped by the SDK) ends as the
      // content-filter refusal it is (shared/refusal-field.ts).
      const refusalField = {
        logger,
        provider: "OpenUncensored",
        model: modelId,
      };
      return withBufferedToolCalls(
        await surfaceRefusalField(response, refusalField),
        {
          provider: "OpenUncensored",
          providerModel: modelId,
          requestBody: init?.body,
          requiresTerminalEvent: true,
          onStreamOutcome: streamRecoveries.get(response),
          responseHost: readResponseHost(response.headers),
          readResponseHost: (retryResponse) =>
            readResponseHost(retryResponse.headers),
          logger,
          // A clean empty close after the answer and a silent rename is the
          // complete answer: the outcome (and the retry rows) say recovered.
          owesNoAnswer,
          retry: {
            replaceVisible: replaceVisibleRequested,
            bodyReadBeforeFirstByteOnly: !replaceVisibleRequested,
            signal: init?.signal,
            resend: () =>
              request("mid-stream-retry").then((resent) =>
                surfaceStreamRefusal(resent, refusalField),
              ),
          },
          ...(failover
            ? {
                failover: {
                  route: failover.label,
                  sameHostFirst: failover.sameHostFirst,
                  start: () => failover.start(init?.body, init?.signal),
                },
                // An empty step after tool results goes to that route too.
                answersToolResults,
                onUnansweredAttempt: (requestId: string | null) =>
                  attempts?.markUnanswered(requestId),
              }
            : {}),
          // New turns on this model fail over to its next route (NanoGPT for
          // GLM 5.3 Uncensored) while the stall holds.
          onRouteAnswer: (elapsedMs) =>
            recordRouteAnswer(
              ApiProvider.OPENUNCENSORED,
              modelId,
              routeStallRequester(logger),
              elapsedMs,
            ),
          onUpstreamStall: (evidence) => {
            const record = recordRouteStall(
              ApiProvider.OPENUNCENSORED,
              modelId,
              {
                ...evidence,
                requester: routeStallRequester(logger),
              },
            );
            logger.info(
              "[OpenUncensored] Upstream stall: route held for new turns",
              {
                holdScope: record.scope,
                model: modelId,
                ...evidence,
                stallsInHold: record.stalls,
              },
            );
          },
        },
      );
    };
  };

  return {
    // The failover request is billed from the wire by its RouteFailoverAttempts
    // (route-failover.ts), not as an OpenUncensored chat model attempt.
    chatCompletionRequest: async (modelId, body, signal) => {
      const parsed =
        listedRoute?.providerModel !== modelId
          ? undefined
          : body.length > MAX_INLINE_PROVIDER_JSON_CHARS
            ? await processProviderJsonOffThread(
                { kind: "parse", json: body },
                signal,
              )
            : parseJsonValue(body);
      if (
        isJsonRecord(parsed) &&
        isJsonArray(parsed.messages) &&
        parsed.routing === undefined
      ) {
        const needsVision = parsed.messages.some(
          (message) =>
            isJsonRecord(message) &&
            isJsonArray(message.content) &&
            message.content.some(
              (part) =>
                isJsonRecord(part) &&
                (part.type === "image_url" || part.type === "input_image"),
            ),
        );
        const limit = parsed.max_completion_tokens ?? parsed.max_tokens;
        const quote = await fetchOpenUncensoredPricedHost(
          modelId,
          catalogFetch,
          signal ?? undefined,
          {
            inputTokens: Math.ceil(body.length / 3.5),
            outputTokens:
              typeof limit === "number"
                ? Math.min(limit, PRICE_REFERENCE_OUTPUT_TOKENS)
                : PRICE_REFERENCE_OUTPUT_TOKENS,
            needsVision,
          },
        );
        if (quote.status === "found") {
          const routed = { ...parsed, routing: pinHost(quote.rates.name) };
          if (body.length > MAX_INLINE_PROVIDER_JSON_CHARS) {
            const encoded = await processProviderJsonOffThread(
              { kind: "encode", body: routed },
              signal,
            );
            if (typeof encoded === "string") {
              body = encoded;
            }
          } else {
            body = JSON.stringify(routed);
          }
        }
      }
      return createFetch(
        fetchImpl,
        modelId,
        undefined,
        "route-failover",
      )(`${OPENUNCENSORED_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: openUncensoredHeaders(),
        body,
        signal,
      });
    },
    chat: (modelId: string): OpenAICompatibleChatLanguageModel => {
      const attempts = new OpenUncensoredAttempts();
      const fetchChatAttempt = attempts.wrap(fetchImpl);
      const destinations =
        failoverRoute && listedRoute?.providerModel === modelId
          ? [failoverRoute, ...(failoverRoute.fallbackRoutes ?? [])].flatMap(
              (route) => {
                const send =
                  route.apiProvider === ApiProvider.NANO_GPT
                    ? createNanoGPT(
                        logger,
                        fetchImpl,
                        undefined,
                        route.id,
                        undefined,
                        false,
                        endUserId,
                      ).chatCompletionRequest
                    : route.apiProvider === ApiProvider.COMPUTE_CHEAP
                      ? createComputeCheap(logger, fetchImpl)
                          .chatCompletionRequest
                      : undefined;
                return send ? [{ route, send }] : [];
              },
            )
          : [];
      const [destination, ...alternates] = destinations;
      const failover = destination
        ? new RouteFailoverAttempts(
            destination.route,
            destination.send,
            logger,
            recordAbsorbedCharge,
            alternates,
          )
        : undefined;
      return new OpenUncensoredChatModel(
        modelId,
        {
          provider: ApiProvider.OPENUNCENSORED,
          headers: openUncensoredHeaders,
          includeUsage: true,
          metadataExtractor: costExtractor,
          url: ({ path }) => `${OPENUNCENSORED_BASE_URL}${path}`,
          fetch: Object.assign(
            createFetch(
              fetchChatAttempt,
              modelId,
              failover,
              "sdk-request",
              attempts,
            ),
            {
              preconnect: fetchImpl.preconnect,
            },
          ),
        },
        logger,
        catalogFetch,
        attempts,
        listedRoute,
        failover,
        recordAbsorbedCharge,
      );
    },
  };
}
