/**
 * Uncensored AI Provider
 * Adapts an OpenAI-compatible API with custom fetch to handle tool calling.
 *
 * Two modes controlled by USE_NATIVE_TOOLS:
 * - true:  Pass tools array natively to the API (if they now support it)
 * - false: Prompt engineering approach - inject tool instructions into system message,
 *          parse <tool_calls> markup from responses
 */

import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

import {
  type MetadataExtractor,
  OpenAICompatibleChatLanguageModel,
} from "@ai-sdk/openai-compatible";
import { APICallError } from "@ai-sdk/provider";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { CREDIT_VALUE_USD } from "@/products/constants";

import { resolveUncensoredAiApiKey } from "../../../env";
import {
  ApiProvider,
  calculateTokenCostUsd,
  type ModelOptionBase,
} from "../../../models/models";
import { readCacheUsage } from "../../repository/billing/token-accumulator";
import { ATTEMPT_REPLACE_HEADER } from "../openrouter/replacement-attempts";
import {
  activeProviderAccountHold,
  PROVIDER_BALANCE_REPROBE_MS,
  providerAccountHoldRetryAfterSeconds,
  recordProviderAccountHold,
} from "../routing/route-stall-breaker";
import {
  didRetryContextOverflow,
  fitOutputTokensToProviderRoom,
  parseProviderContextOverflow,
} from "../wire/context-overflow-retry";
import { logProviderRequest } from "../wire/debug-file-logger";
import {
  indexPromptTools,
  stripEchoedToolResults,
} from "../wire/prompt-tool-call-parser";
import {
  gatedFetch,
  providerConcurrencyGate,
} from "../wire/provider-concurrency-gate";
import {
  formatProviderFailureDetail,
  readProviderFailureDetail,
} from "../wire/provider-failure-detail";
import { markProviderFailureLogged } from "../wire/provider-failure-receipt";
import {
  type OpenAIResponse as StreamingChunk,
  processStreamingResponseWithToolCalls,
  type PromptResponseShape,
  promptResponseShape,
  RESPONSE_SHAPE_METADATA_KEY,
  streamResponseSchema,
} from "../wire/streaming-tool-call-processor";
import { repairToolArguments } from "../wire/tool-args-repair";
import {
  convertDeveloperToSystemMessages,
  convertToolMessagesToUserMessages,
  injectToolInstructions,
  type OpenAIMessage,
  openAiRequestBodySchema,
  type OpenAITool,
  parseToolCalls,
} from "../wire/tool-calling-prompt-engineering";
import { readUncensoredAiCostUsd } from "../wire/upstream-cost";

/**
 * Toggle: try native tool calling vs prompt engineering
 * Set to true to test if Uncensored AI now supports OpenAI-compatible tools array
 */
// eslint-disable-next-line i18next/no-literal-string
const USE_NATIVE_TOOLS = false;

/**
 * Output budget sent when the AI SDK sets none (it only does when the wallet
 * caps the step). Without it the upstream applies its own default of 1,000
 * tokens: prod 2026-11-25 06:00 a reply stopped at finishReason=length after
 * ~3,300 chars, cutting its tool call mid-markup ("Tool-call markup did not
 * parse"); the 03:45 context-overflow error confirmed "you requested 1000
 * output tokens". Matches the 4,096 tokens truncation reserves for output.
 */
const DEFAULT_MAX_OUTPUT_TOKENS = 4096;

function normalizeStreamRole(chunk: StreamingChunk): StreamingChunk | void {
  // This endpoint streams only assistant output. A provider-specific role
  // label on a text delta otherwise invalidates the entire chunk in the SDK.
  if (!Array.isArray(chunk.choices)) {
    return;
  }
  let changed = false;
  const choices = chunk.choices.map((choice) => {
    const { delta } = choice;
    const role = delta?.role;
    if (
      role === undefined ||
      role === null ||
      role === "" ||
      role === "assistant"
    ) {
      return choice;
    }
    changed = true;
    return { ...choice, delta: { ...delta, role: "assistant" } };
  });
  return changed ? { ...chunk, choices } : undefined;
}

const providerErrorEnvelope = z.object({
  error: z.object({
    type: z.literal("invalid_request_error"),
    message: z.string(),
  }),
});
const upstreamConcurrencyError = z.object({
  error: z.object({
    code: z.union([z.literal(429), z.literal("429")]),
    type: z.literal("rate_limit_exceeded"),
    message: z.string().regex(/^concurrent request limit reached\b/i),
  }),
});

const INSUFFICIENT_CREDITS_PATTERN =
  /\binsufficient api credits\b|please purchase more credits/i;

function isInsufficientCreditsRefusal(errorText: string): boolean {
  try {
    const parsed = providerErrorEnvelope.safeParse(JSON.parse(errorText));
    if (parsed.success) {
      return INSUFFICIENT_CREDITS_PATTERN.test(parsed.data.error.message);
    }
  } catch {
    // Non-JSON error body: fall through to plain text check below.
  }
  return INSUFFICIENT_CREDITS_PATTERN.test(errorText);
}

interface WrappedUpstreamRefusal {
  status: number;
  payload: string;
}

/** This proxy answers HTTP 400 for every refusal of the host behind it. */
async function readWrappedUpstreamRefusal(
  response: Response,
): Promise<WrappedUpstreamRefusal | null> {
  if (response.status !== 400) {
    return null;
  }
  try {
    const envelope = providerErrorEnvelope.safeParse(
      await response.clone().json(),
    );
    const match = envelope.success
      ? /^[^:\n]{1,80}: (429|5\d\d) - (\{[\s\S]*\})$/.exec(
          envelope.data.error.message,
        )
      : null;
    return match?.[1] && match[2]
      ? { status: Number(match[1]), payload: match[2] }
      : null;
  } catch {
    return null;
  }
}

function isWrappedConcurrencyRefusal(
  wrapped: WrappedUpstreamRefusal | null,
): boolean {
  if (wrapped?.status !== 429) {
    return false;
  }
  try {
    return upstreamConcurrencyError.safeParse(JSON.parse(wrapped.payload))
      .success;
  } catch {
    return false;
  }
}

/**
 * uncensored.ai refuses a request over its concurrency limit in two shapes,
 * both billed at the flat rate: the wrapped upstream 429 (HTTP 400) and its
 * edge function's 546 WORKER_LIMIT.
 */
async function isProviderConcurrencyRefusal(
  response: Response,
): Promise<boolean> {
  return (
    response.status === 546 ||
    isWrappedConcurrencyRefusal(await readWrappedUpstreamRefusal(response))
  );
}

/**
 * Requests that may wait for a free uncensored.ai slot at once (per node).
 * The hourly free-tier burst that drew the refusals was 4-9 requests within
 * a few seconds (prod 2026-12-17/18).
 */
export const UNCENSORED_AI_GATE_MAX_QUEUED = 32;

/**
 * Marks a response that customFetch restored from the proxy's wrapped 400 to
 * the upstream 429 account concurrency refusal. Value = the proxy status.
 */
const CONCURRENCY_REFUSAL_HEADER = "x-vibe-uncensored-concurrency-refusal";

/**
 * Retry budget for the account-wide concurrency limit (prod 2026-11-29: a
 * refused Uncensored LM turn, no Retry-After sent). Total attempts including
 * the first; total wait across retries. Without a Retry-After the waits are
 * ~1.5 s then ~3 s. The AI SDK's own retry is switched off for this error
 * once the budget is spent, so attempts never multiply.
 */
export const CONCURRENCY_RETRY = {
  maxAttempts: 3,
  maxTotalWaitMs: 12_000,
  baseDelayMs: 1_500,
  minDelayMs: 250,
} as const;

function readRetryAfterMs(
  headers: Record<string, string> | undefined,
): number | null {
  const retryAfterMs = Number.parseFloat(headers?.["retry-after-ms"] ?? "");
  if (Number.isFinite(retryAfterMs) && retryAfterMs >= 0) {
    return retryAfterMs;
  }
  const retryAfter = headers?.["retry-after"];
  if (!retryAfter) {
    return null;
  }
  const seconds = Number.parseFloat(retryAfter);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return seconds * 1000;
  }
  const date = Date.parse(retryAfter);
  return Number.isFinite(date) ? Math.max(0, date - Date.now()) : null;
}

/** Next wait, or null when the budget cannot cover it (give up now). */
export function nextConcurrencyRetryDelayMs(
  failedAttempt: number,
  retryAfterMs: number | null,
  waitedMs: number,
  jitter: number = 0.8 + Math.random() * 0.4,
): number | null {
  if (failedAttempt >= CONCURRENCY_RETRY.maxAttempts) {
    return null;
  }
  const remaining = CONCURRENCY_RETRY.maxTotalWaitMs - waitedMs;
  const delay =
    retryAfterMs === null
      ? Math.min(
          remaining,
          Math.round(
            CONCURRENCY_RETRY.baseDelayMs * 2 ** (failedAttempt - 1) * jitter,
          ),
        )
      : Math.max(CONCURRENCY_RETRY.minDelayMs, Math.ceil(retryAfterMs));
  return delay > remaining || delay < CONCURRENCY_RETRY.minDelayMs
    ? null
    : delay;
}

function waitMs(
  ms: number,
  abortSignal: AbortSignal | undefined,
): Promise<void> {
  return new Promise((resolve) => {
    if (abortSignal?.aborted) {
      resolve();
      return;
    }
    const onAbort = (): void => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      abortSignal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    abortSignal?.addEventListener("abort", onAbort, { once: true });
  });
}

interface ConcurrencyRetryState {
  attempt: number;
  waitedMs: number;
  refusals: Array<{
    proxyStatus: number;
    requestId: string | null;
    edgeId: string | null;
    retryAfterMs: number | null;
  }>;
}

/**
 * Runs a model call (doStream/doGenerate resolve only after the response
 * status was checked, so no byte has been streamed yet) and retries the
 * upstream account concurrency refusal within CONCURRENCY_RETRY. Logs the
 * outcome once: recovered (info) or exhausted (error). An exhausted refusal
 * is returned non-retryable so the AI SDK does not start another round; its
 * text still carries the 429 so the user sees "provider busy".
 */
async function retryConcurrencyRefusals<T>(
  call: () => Promise<T>,
  context: {
    logger: EndpointLogger;
    model: string;
    stream: boolean;
    abortSignal: AbortSignal | undefined;
  },
  state: ConcurrencyRetryState = { attempt: 1, waitedMs: 0, refusals: [] },
): Promise<T> {
  let outcome:
    | { kind: "value"; value: T }
    | { kind: "refusal"; error: APICallError }
    | { kind: "failure"; error: Error };
  try {
    outcome = { kind: "value", value: await call() };
  } catch (error) {
    outcome =
      APICallError.isInstance(error) &&
      error.statusCode === 429 &&
      error.responseHeaders?.[CONCURRENCY_REFUSAL_HEADER] !== undefined
        ? { kind: "refusal", error }
        : {
            kind: "failure",
            error: error instanceof Error ? error : new Error(String(error)),
          };
  }
  if (outcome.kind === "failure") {
    return Promise.reject(outcome.error);
  }
  const evidence = {
    model: context.model,
    stream: context.stream,
    upstreamStatus: 429,
    attempts: state.attempt,
    waitedMs: state.waitedMs,
    retryAfterMs: state.refusals.map((refusal) => refusal.retryAfterMs),
  };
  if (outcome.kind === "value") {
    if (state.attempt > 1) {
      context.logger.info(
        "[UncensoredAI] Upstream concurrency limit cleared after retry",
        { ...evidence, outcome: "recovered", refusals: state.refusals },
      );
    }
    return outcome.value;
  }
  const refusal = outcome.error;
  const retryAfterMs = readRetryAfterMs(refusal.responseHeaders);
  const delay = context.abortSignal?.aborted
    ? null
    : nextConcurrencyRetryDelayMs(state.attempt, retryAfterMs, state.waitedMs);
  const headers = refusal.responseHeaders;
  const proxyStatus = Number(headers?.[CONCURRENCY_REFUSAL_HEADER] ?? 0);
  const refusals = [
    ...state.refusals,
    {
      proxyStatus,
      retryAfterMs,
      requestId: readUncensoredTraceHeader(
        headers?.["sb-request-id"] ?? headers?.["x-request-id"] ?? null,
      ),
      edgeId: readUncensoredTraceHeader(headers?.["cf-ray"] ?? null),
    },
  ];
  if (delay === null) {
    context.logger.error(
      "[UncensoredAI] Upstream concurrency limit persisted after retries",
      {
        ...evidence,
        retryAfterMs: refusals.map((attempt) => attempt.retryAfterMs),
        outcome: context.abortSignal?.aborted ? "aborted" : "exhausted",
        proxyStatus,
        hasRetryAfter: refusals.some(
          (attempt) => attempt.retryAfterMs !== null,
        ),
        refusals,
        occurrenceEvidence: {
          waitedMs: state.waitedMs,
          attempts: refusals.length,
          firstRefusalRequestId: refusals[0]?.requestId ?? null,
          secondRefusalRequestId: refusals[1]?.requestId ?? null,
          finalRefusalRequestId: refusals.at(-1)?.requestId ?? null,
          proxyStatus,
          retryAfterMs,
        },
        nextRetryAfterMs: retryAfterMs,
        budgetMs: CONCURRENCY_RETRY.maxTotalWaitMs,
      },
    );
    // The line above is this failure's error row: the chat loop and the
    // turn's error handler log their detail at info.
    return Promise.reject(
      markProviderFailureLogged(
        new APICallError({
          message: refusal.message,
          url: refusal.url,
          requestBodyValues: refusal.requestBodyValues,
          statusCode: refusal.statusCode,
          responseHeaders: refusal.responseHeaders,
          responseBody: refusal.responseBody,
          cause: refusal,
          isRetryable: false,
          data: refusal.data,
        }),
      ),
    );
  }
  await waitMs(delay, context.abortSignal);
  if (context.abortSignal?.aborted) {
    const reason = z.instanceof(Error).safeParse(context.abortSignal.reason);
    return Promise.reject(
      reason.data ?? new DOMException("Request aborted", "AbortError"),
    );
  }
  return retryConcurrencyRefusals(call, context, {
    attempt: state.attempt + 1,
    waitedMs: state.waitedMs + delay,
    refusals,
  });
}

/** Per-call reported USD cost and trace receipts captured before SSE re-emission strips them. */
interface UncensoredAiCallCapture {
  costUsd: number | null;
  proxyRequestId: string | null;
  edgeRayId: string | null;
  replacementRequestId?: string | null;
  /** Where the finished response's output went (no text). An empty answer
   * with output tokens (prod 2026-12-15 cL_qO-L8sKF4SI9p: 161 tokens, 0
   * chars, finish "stop") is unexplained without it. */
  responseShape: PromptResponseShape | null;
}

function readUncensoredTraceHeader(value: string | null): string | null {
  return value && /^[a-zA-Z0-9_.:-]{1,128}$/.test(value) ? value : null;
}

/** Store the receipt, or distinguish a known flat charge from an estimate. */
export function createUncensoredAiRejectionRecorder(
  route?: Pick<ModelOptionBase, "id" | "providerModel" | "creditCost">,
  recordAbsorbedCharge?: UncensoredAiAbsorbedChargeRecorder,
):
  | ((
      response: Response,
      startedAt: Date,
      billing?: {
        reportedCostUsd?: number;
        knownFlatCharge?: boolean;
      },
    ) => void)
  | undefined {
  const flatCredits = route?.creditCost;
  if (!route || typeof flatCredits !== "number" || !recordAbsorbedCharge) {
    return undefined;
  }
  return (response, startedAt, billing): void => {
    // The shared context-overflow retry only invokes its recorder for a
    // recognized overflow; other callers pass their evidence explicitly.
    const { reportedCostUsd, knownFlatCharge } = billing ?? {
      knownFlatCharge: true,
    };
    void recordAbsorbedCharge({
      apiProvider: ApiProvider.UNCENSORED_AI,
      modelId: route.id,
      providerModel: route.providerModel,
      providerJobId:
        readUncensoredTraceHeader(response.headers.get("sb-request-id")) ??
        readUncensoredTraceHeader(response.headers.get("x-request-id")),
      httpStatus: response.status,
      costUsd: reportedCostUsd ?? flatCredits * CREDIT_VALUE_USD,
      costSource:
        reportedCostUsd !== undefined
          ? "provider-reported"
          : knownFlatCharge
            ? "catalog-price"
            : "estimate",
      keepZeroCost: reportedCostUsd === 0,
      failure: formatProviderFailureDetail(
        readProviderFailureDetail(response.headers),
      ),
      startedAt,
    });
  };
}

/**
 * uncensored.ai charges its flat credit for a request Parasail rejects with
 * the context-window 400. Prod 2026-12-09 22:31..2026-12-10 06:30 UTC: every
 * UncensoredLM request was rejected that way (max_tokens = the whole window)
 * and the key's hourly spent-credit counter rose by exactly the logged
 * overflow count per hour (18, 4, 9, 4, 17), 82 credits with no wallet charge.
 */
function isContextWindowRejection(body: string): boolean {
  return /maximum context length is \d+ tokens/i.test(body);
}

/** A request uncensored.ai billed that charges no wallet: a context-window
 * rejection, or an attempt superseded by our own retry. */
export interface UncensoredAiAbsorbedCharge {
  apiProvider: ApiProvider;
  modelId: string;
  providerModel: string;
  providerJobId: string | null;
  httpStatus: number;
  costUsd: number;
  costSource?: "provider-reported" | "catalog-price" | "estimate";
  keepZeroCost?: boolean;
  failure?: string;
  startedAt: Date;
}

export type UncensoredAiAbsorbedChargeRecorder = (
  charge: UncensoredAiAbsorbedCharge,
) => Promise<void>;

const uncensoredAiCalls = new AsyncLocalStorage<UncensoredAiCallCapture>();

const uncensoredAiCostExtractor: MetadataExtractor = {
  extractMetadata: ({ parsedBody }) =>
    Promise.resolve({
      [ApiProvider.UNCENSORED_AI]: {
        reportedCost: readUncensoredAiCostUsd(parsedBody),
      },
    }),
  createStreamExtractor() {
    let cost: number | null = null;
    return {
      processChunk(chunk) {
        cost = readUncensoredAiCostUsd(chunk) ?? cost;
      },
      buildMetadata() {
        return { [ApiProvider.UNCENSORED_AI]: { reportedCost: cost } };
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
type ModelUsage = GenerateResult["usage"];
type PromptPart = Exclude<
  CallOptions["prompt"][number]["content"],
  string
>[number];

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

class UncensoredAiChatModel extends OpenAICompatibleChatLanguageModel {
  constructor(
    modelId: string,
    config: ChatConfig,
    private readonly logger: EndpointLogger,
    private readonly listedRoute?: ModelOptionBase,
  ) {
    super(modelId, config);
  }

  private resolveStepPricing(
    reportedCost: number | null,
    tokens: ReturnType<typeof readBillableUsage>,
    finishReason?: string,
  ): {
    cost: number | null;
    estimatedCost: number | null;
    costBasis: string;
    isTokenPriced: boolean;
  } {
    if (reportedCost !== null) {
      return {
        cost: reportedCost,
        estimatedCost: null,
        costBasis: "provider-reported",
        isTokenPriced: false,
      };
    }
    const route = this.listedRoute;
    if (typeof route?.creditCost === "number") {
      const flatUsd = route.creditCost * CREDIT_VALUE_USD;
      // An errored stream reports no cost, so the flat tariff is an estimate.
      // Measured 2026-12-06..15 against the key's hourly spent-credit counter:
      // streams cut mid-answer are still charged the full credit (fit 0.84 +-
      // 0.09 of cut turns in low-traffic hours), though the vendor's own
      // per-request usage log rarely lists them (4 of 88).
      if (finishReason === "error") {
        return {
          cost: null,
          estimatedCost: flatUsd,
          costBasis: "stream-error-flat-estimate",
          isTokenPriced: false,
        };
      }
      return {
        cost: flatUsd,
        estimatedCost: null,
        costBasis: "flat-request-tariff",
        isTokenPriced: false,
      };
    }
    if (
      route?.inputTokenCost !== undefined &&
      route?.outputTokenCost !== undefined
    ) {
      const erroredPartialEstimate =
        finishReason === "error" && tokens.estimatedOutput;
      if (!tokens.usageReported && !erroredPartialEstimate) {
        return {
          cost: null,
          estimatedCost: null,
          costBasis: "usage-missing",
          isTokenPriced: true,
        };
      }
      const computed = calculateTokenCostUsd(
        route,
        tokens.inputTokens,
        tokens.outputTokens,
        tokens.cachedInputTokens,
        tokens.cacheWriteTokens,
      );
      const usd = Number.isFinite(computed) ? computed : null;
      return tokens.usageComplete
        ? {
            cost: usd,
            estimatedCost: null,
            costBasis: "usage-tariff",
            isTokenPriced: true,
          }
        : {
            cost: null,
            estimatedCost: usd,
            costBasis: "estimated-usage-tariff",
            isTokenPriced: true,
          };
    }
    return {
      cost: null,
      estimatedCost: null,
      costBasis: "route-unconfigured",
      isTokenPriced: false,
    };
  }

  override async doGenerate(options: CallOptions): Promise<GenerateResult> {
    const capture: UncensoredAiCallCapture = {
      costUsd: null,
      proxyRequestId: null,
      edgeRayId: null,
      responseShape: null,
    };
    const result = await retryConcurrencyRefusals(
      () => uncensoredAiCalls.run(capture, () => super.doGenerate(options)),
      {
        logger: this.logger,
        model: this.modelId,
        stream: false,
        abortSignal: options.abortSignal,
      },
    );
    const metaReported =
      result.providerMetadata?.[ApiProvider.UNCENSORED_AI]?.reportedCost;
    const reportedCost =
      capture.costUsd ??
      (typeof metaReported === "number" ? metaReported : null);
    const tokens = readBillableUsage(
      result.usage,
      0,
      estimatePromptTokens(options),
    );
    const pricing = this.resolveStepPricing(
      reportedCost,
      tokens,
      result.finishReason.unified,
    );
    return {
      ...result,
      providerMetadata: {
        ...result.providerMetadata,
        [ApiProvider.UNCENSORED_AI]: {
          ...result.providerMetadata?.[ApiProvider.UNCENSORED_AI],
          provider: ApiProvider.UNCENSORED_AI,
          model: this.modelId,
          ...(capture.proxyRequestId
            ? { proxyRequestId: capture.proxyRequestId }
            : {}),
          ...(capture.edgeRayId ? { edgeRayId: capture.edgeRayId } : {}),
          usage: {
            ...tokens,
            costBasis: pricing.costBasis,
            cost: pricing.cost,
            estimatedCost: pricing.estimatedCost,
            ...(pricing.cost === null
              ? { finishReason: result.finishReason.unified }
              : {}),
          },
        },
      },
    };
  }

  override async doStream(options: CallOptions): Promise<StreamResult> {
    const capture: UncensoredAiCallCapture = {
      costUsd: null,
      proxyRequestId: null,
      edgeRayId: null,
      responseShape: null,
    };
    const result = await retryConcurrencyRefusals(
      () => uncensoredAiCalls.run(capture, () => super.doStream(options)),
      {
        logger: this.logger,
        model: this.modelId,
        stream: true,
        abortSignal: options.abortSignal,
      },
    );
    let outputChars = 0;

    return {
      ...result,
      stream: result.stream.pipeThrough(
        new TransformStream<StreamPart, StreamPart>({
          transform: (part, controller): void => {
            if (part.type === "text-delta" || part.type === "reasoning-delta") {
              outputChars += part.delta.length;
            } else if (part.type === "tool-call") {
              outputChars += part.toolName.length + part.input.length;
            }
            if (part.type !== "finish") {
              controller.enqueue(part);
              return;
            }
            const metaReported =
              part.providerMetadata?.[ApiProvider.UNCENSORED_AI]?.reportedCost;
            const reportedCost =
              capture.costUsd ??
              (typeof metaReported === "number" ? metaReported : null);
            const tokens = readBillableUsage(
              part.usage,
              outputChars,
              estimatePromptTokens(options),
            );
            const pricing = this.resolveStepPricing(
              reportedCost,
              tokens,
              part.finishReason.unified,
            );
            const replaceMissingCounts =
              pricing.isTokenPriced &&
              (tokens.estimatedInput || tokens.estimatedOutput);
            controller.enqueue({
              ...part,
              usage: replaceMissingCounts
                ? {
                    ...part.usage,
                    inputTokens: tokens.estimatedInput
                      ? { ...part.usage.inputTokens, total: tokens.inputTokens }
                      : part.usage.inputTokens,
                    outputTokens: tokens.estimatedOutput
                      ? {
                          ...part.usage.outputTokens,
                          total: tokens.outputTokens,
                        }
                      : part.usage.outputTokens,
                  }
                : part.usage,
              providerMetadata: {
                ...part.providerMetadata,
                [ApiProvider.UNCENSORED_AI]: {
                  ...part.providerMetadata?.[ApiProvider.UNCENSORED_AI],
                  provider: ApiProvider.UNCENSORED_AI,
                  model: this.modelId,
                  ...(capture.proxyRequestId
                    ? { proxyRequestId: capture.proxyRequestId }
                    : {}),
                  ...(capture.edgeRayId
                    ? { edgeRayId: capture.edgeRayId }
                    : {}),
                  ...(capture.replacementRequestId !== undefined
                    ? { replacementRequestId: capture.replacementRequestId }
                    : {}),
                  usage: {
                    ...tokens,
                    costBasis: pricing.costBasis,
                    cost: pricing.cost,
                    estimatedCost: pricing.estimatedCost,
                    ...(pricing.cost === null
                      ? { finishReason: part.finishReason.unified }
                      : {}),
                  },
                },
                ...(capture.responseShape
                  ? { [RESPONSE_SHAPE_METADATA_KEY]: capture.responseShape }
                  : {}),
              },
            });
          },
        }),
      ),
    };
  }
}

/**
 * Create an Uncensored AI provider compatible with AI SDK V2
 * Uses the compatibility adapter so tool schemas reach the prompt formatter
 * before any OpenAI-specific schema restrictions can change them.
 *
 * @returns Provider object with chat() method
 */
export function createUncensoredAI(
  logger: EndpointLogger,
  // Explicit fetch — the fixture engine binds record/replay per execution
  // chain (createFixtureFetch); plain live fetch otherwise. Never global.
  fetchImpl: typeof globalThis.fetch,
  listedRoute?: ModelOptionBase,
  /** Stores billed requests that never reach the wallet ledger, so the
   * provider drain check reconciles the key's spent-credit counter. */
  recordAbsorbedCharge?: UncensoredAiAbsorbedChargeRecorder,
): {
  chat: (modelId: string) => OpenAICompatibleChatLanguageModel;
} {
  const apiKey = resolveUncensoredAiApiKey();
  const provider = ApiProvider.UNCENSORED_AI;
  const recordRejection = createUncensoredAiRejectionRecorder(
    listedRoute,
    recordAbsorbedCharge,
  );
  // Every request holds one slot of the provider gate until its body is done:
  // a request over the learned concurrency limit waits for a slot instead of
  // being sent, refused and billed.
  const sendGated = gatedFetch(
    fetchImpl,
    providerConcurrencyGate({
      provider: ApiProvider.UNCENSORED_AI,
      maxQueued: UNCENSORED_AI_GATE_MAX_QUEUED,
    }),
    isProviderConcurrencyRefusal,
    logger,
  );

  const customFetch = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    if (typeof init?.body !== "string") {
      logger.error("No request body provided to Uncensored AI fetch override");
      return new Response(
        JSON.stringify({ error: "No request body provided" }),
        {
          status: 400,
        },
      );
    }

    const parsedRequest = openAiRequestBodySchema.safeParse(
      JSON.parse(init.body),
    );
    if (!parsedRequest.success) {
      logger.error(
        "Invalid request body provided to Uncensored AI fetch override",
      );
      return new Response(JSON.stringify({ error: "Invalid request body" }), {
        status: 400,
      });
    }
    const parsedBody = parsedRequest.data;
    parsedBody.max_tokens ??= DEFAULT_MAX_OUTPUT_TOKENS;
    const allowTools =
      parsedBody.tool_choice !== "none" &&
      Boolean(parsedBody.tools && parsedBody.tools.length > 0);

    const buildRequestPayload = (): {
      messages: OpenAIMessage[];
      stream_options: { include_usage: boolean } | undefined;
      max_tokens?: number;
    } => {
      if (USE_NATIVE_TOOLS) {
        // Native mode: pass tools directly, only convert developer→system messages
        const { messages, ...restBody } = parsedBody;
        let modifiedMessages = convertDeveloperToSystemMessages(messages);
        modifiedMessages = normalizeMessageContent(modifiedMessages);

        return {
          ...restBody,
          messages: modifiedMessages,
          stream_options: parsedBody.stream
            ? { include_usage: true }
            : undefined,
        };
      }
      // Prompt engineering mode: strip tools, inject instructions into system
      // prompt only when tool calls are allowed (tool_choice !== "none").
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { tools, tool_choice, messages, ...restBody } = parsedBody;

      let modifiedMessages = convertDeveloperToSystemMessages(messages);
      modifiedMessages = convertToolMessagesToUserMessages(modifiedMessages);
      if (allowTools && tools) {
        modifiedMessages = injectToolInstructions(modifiedMessages, tools);
      }
      modifiedMessages = normalizeMessageContent(modifiedMessages);

      return {
        ...restBody,
        messages: modifiedMessages,
        stream_options: parsedBody.stream ? { include_usage: true } : undefined,
      };
    };
    const requestPayload = buildRequestPayload();
    const bodyString = JSON.stringify(requestPayload, null, 2);

    // Debug: log the full request payload
    // eslint-disable-next-line i18next/no-literal-string
    logProviderRequest(
      `uncensored-ai-${USE_NATIVE_TOOLS ? "native" : "prompt"}`,
      bodyString,
    );

    // The chat loop asks for the in-band replace marker (loop.ts): an
    // attempt closed mid-answer may then be re-sent once. The header itself
    // never reaches uncensored.ai.
    const outgoingHeaders = new Headers(init?.headers);
    const replaceVisible = outgoingHeaders.get(ATTEMPT_REPLACE_HEADER) === "1";
    outgoingHeaders.delete(ATTEMPT_REPLACE_HEADER);

    // Update request body
    const modifiedInit: RequestInit = {
      ...init,
      headers: outgoingHeaders,
      body: bodyString,
    };

    // Read per-call capture before any await so concurrent calls stay isolated.
    const costCapture = uncensoredAiCalls.getStore();

    const recordTraceHeaders = (res: Response): void => {
      if (costCapture) {
        costCapture.proxyRequestId =
          readUncensoredTraceHeader(res.headers.get("sb-request-id")) ??
          readUncensoredTraceHeader(res.headers.get("x-request-id"));
        costCapture.edgeRayId = readUncensoredTraceHeader(
          res.headers.get("cf-ray"),
        );
      }
    };

    // Our account balance at UncensoredAI is exhausted right now: replay the
    // recorded refusal without hammering the upstream until the reprobe window
    // expires (matches NanoGPT's provider account hold).
    const accountHold = activeProviderAccountHold(ApiProvider.UNCENSORED_AI);
    if (accountHold) {
      const retryAfterSeconds =
        providerAccountHoldRetryAfterSeconds(accountHold);
      logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
        provider: "UncensoredAI",
        source: "provider-request",
        model: parsedBody.model,
        holdReason: accountHold.reason,
        retryAfterSeconds,
      });
      return new Response(accountHold.refusal.body, {
        status: accountHold.refusal.status,
        statusText: accountHold.refusal.statusText,
        headers: {
          ...(accountHold.refusal.contentType
            ? { "content-type": accountHold.refusal.contentType }
            : {}),
          "retry-after": String(retryAfterSeconds),
        },
      });
    }

    // The API documents a charge on successful completion. The key counter
    // also proved context-window rejects are billed. Other failures without
    // a receipt are estimates, including worker limits and cut streams.
    let attemptStartedAt = new Date();
    const recordBilledWithoutCharge = (billed: Response): void => {
      recordRejection?.(billed, attemptStartedAt, { knownFlatCharge: true });
    };

    // Make the actual request to uncensored AI API
    let activeInit: RequestInit = modifiedInit;
    let response = await sendGated(input, activeInit, parsedBody.model);
    recordTraceHeaders(response);
    // The current response already has its absorbed row.
    let responseRecorded = false;

    if (!response.ok && (response.status === 400 || response.status === 402)) {
      const errorText = await response.text();
      if (isInsufficientCreditsRefusal(errorText)) {
        const { hold, opened } = recordProviderAccountHold(
          ApiProvider.UNCENSORED_AI,
          {
            reason: "insufficient-balance",
            until: Date.now() + PROVIDER_BALANCE_REPROBE_MS,
            refusal: {
              status: response.status,
              statusText: response.statusText,
              body: errorText,
              contentType:
                response.headers.get("content-type") ?? "application/json",
            },
          },
        );
        const accountEvidence = {
          provider: "UncensoredAI",
          holdReason: hold.reason,
          status: response.status,
          model: parsedBody.model,
          providerRequestId:
            response.headers.get("sb-request-id") ??
            response.headers.get("x-request-id"),
          retryAfterSeconds: providerAccountHoldRetryAfterSeconds(hold),
        };
        if (opened) {
          logger.warn(
            "[UncensoredAI] Our provider account refused requests: provider held",
            accountEvidence,
          );
          void import("@/analytics/api-reliability/provider-cap-alert/repository")
            .then(({ ProviderCapAlertRepository }) =>
              ProviderCapAlertRepository.notifyExhausted(
                ApiProvider.UNCENSORED_AI,
                logger,
                new Date(),
                hold.reason,
              ),
            )
            .catch((error: Error) => {
              logger.error("[UncensoredAI] Provider hold alert failed", {
                error: error.message,
              });
            });
        } else {
          logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
            source: "provider-response",
            ...accountEvidence,
          });
        }
        return new Response(errorText, {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
        });
      }
      if (response.status === 400 && isContextWindowRejection(errorText)) {
        recordBilledWithoutCharge(response);
        responseRecorded = true;
      }
      const contextOverflow =
        response.status === 400 && !didRetryContextOverflow(response)
          ? parseProviderContextOverflow(errorText)
          : null;
      const currentMaxTokens = parsedBody.max_tokens;
      const fittedMaxTokens = contextOverflow?.promptTokensAreLowerBound
        ? fitOutputTokensToProviderRoom(contextOverflow, currentMaxTokens)
        : null;
      if (
        fittedMaxTokens !== null &&
        (currentMaxTokens === undefined || fittedMaxTokens < currentMaxTokens)
      ) {
        logger.info(
          "[UncensoredAI] Retrying with remaining context output room",
          {
            model: parsedBody.model,
            previousMaxTokens: parsedBody.max_tokens ?? null,
            fittedMaxTokens,
          },
        );
        const fittedBody = JSON.stringify(
          {
            ...requestPayload,
            max_tokens: fittedMaxTokens,
          },
          null,
          2,
        );
        activeInit = { ...init, body: fittedBody };
        attemptStartedAt = new Date();
        response = await sendGated(input, activeInit, parsedBody.model);
        recordTraceHeaders(response);
        responseRecorded = false;
        if (
          response.status === 400 &&
          isContextWindowRejection(await response.clone().text())
        ) {
          recordBilledWithoutCharge(response);
          responseRecorded = true;
        }
      } else {
        response = new Response(errorText, {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
        });
      }
    }

    if (!response.ok) {
      // Worker limits and other failed responses have no receipt. Keep the
      // estimate for wallet reconciliation separately from confirmed spend.
      if (
        !responseRecorded &&
        (response.status === 400 || response.status >= 500)
      ) {
        recordRejection?.(response, attemptStartedAt, {});
      }
      if (await isProviderConcurrencyRefusal(response)) {
        const retryAfter = response.headers.get("retry-after") ?? "";
        const retryAfterMs = response.headers.get("retry-after-ms") ?? "";
        // Use the same retry budget for wrapped 429s and worker limits.
        // The header preserves the status we recorded on the billed attempt.
        logger.debug("[UncensoredAI] Upstream concurrency limit refusal", {
          proxyStatus: response.status,
          retryAfter: retryAfter || null,
          retryAfterMs: retryAfterMs || null,
        });
        const headers = new Headers(response.headers);
        headers.set(CONCURRENCY_REFUSAL_HEADER, String(response.status));
        return new Response(response.body, {
          status: 429,
          statusText: "Too Many Requests",
          headers,
        });
      }
      const wrapped = await readWrappedUpstreamRefusal(response);
      if (wrapped && wrapped.status >= 500) {
        // A 400 is final for the AI SDK. The host's own status lets its normal
        // retry re-send a request that only met a temporary outage.
        return new Response(response.body, {
          status: wrapped.status,
          headers: response.headers,
        });
      }
      return response;
    }

    const isStreamRequest = parsedBody.stream === true;
    const contentType = response.headers.get("content-type") ?? "";

    if (USE_NATIVE_TOOLS) {
      // Native mode: pass response through as-is (API handles tool calls natively)
      return response;
    }

    // Prompt engineering mode: process responses for <tool_calls> markup
    if (isStreamRequest && contentType.includes("text/event-stream")) {
      logger.debug(
        "Uncensored AI: API returned native SSE stream, processing with tool call detection",
      );
      return processStreamingResponseWithToolCalls(
        response,
        logger,
        "UncensoredAI",
        true,
        (chunk): StreamingChunk | void => {
          if (costCapture) {
            costCapture.costUsd =
              readUncensoredAiCostUsd(chunk) ?? costCapture.costUsd;
            if (costCapture.replacementRequestId !== undefined) {
              costCapture.replacementRequestId =
                readUncensoredTraceHeader(chunk.id ?? null) ??
                costCapture.replacementRequestId;
            }
          }
          return normalizeStreamRole(chunk);
        },
        allowTools,
        parsedBody.tools,
        parsedBody.model,
        {
          signal: activeInit.signal,
          replaceVisible,
          resend: async () => {
            const retryStartedAt = new Date();
            const retried = await sendGated(
              input,
              activeInit,
              parsedBody.model,
            );
            if (retried.status === 400 || retried.status >= 500) {
              const knownFlatCharge =
                retried.status === 400 &&
                isContextWindowRejection(await retried.clone().text());
              recordRejection?.(retried, retryStartedAt, { knownFlatCharge });
            }
            return retried;
          },
          onAccepted: (retried, completedFirstAttempt): void => {
            // The SDK settles the original stream if the replacement cannot
            // open. Record it here only when the replacement takes over.
            recordRejection?.(response, attemptStartedAt, {
              reportedCostUsd: costCapture?.costUsd ?? undefined,
              knownFlatCharge: completedFirstAttempt,
            });
            recordTraceHeaders(retried);
            if (costCapture) {
              costCapture.costUsd = null;
              // The SDK keeps the response ID from the interrupted stream.
              // Use the replacement proxy ID until its own SSE ID arrives.
              costCapture.replacementRequestId = costCapture.proxyRequestId;
            }
          },
        },
        costCapture
          ? (shape): void => {
              costCapture.responseShape = shape;
            }
          : undefined,
        {
          requestMaxTokens: requestPayload.max_tokens ?? null,
          requestMaxCompletionTokens:
            "max_completion_tokens" in requestPayload &&
            typeof requestPayload.max_completion_tokens === "number"
              ? requestPayload.max_completion_tokens
              : null,
        },
      );
    }

    // Get the complete JSON response (legacy non-streaming API behavior)
    const rawText = await response.text();
    const parsedJson = uncensoredAiResponseSchema.safeParse(
      JSON.parse(rawText),
    );
    if (!parsedJson.success) {
      return new Response(rawText, {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });
    }
    const jsonResponse: OpenAIResponse = parsedJson.data;
    if (costCapture) {
      costCapture.costUsd =
        readUncensoredAiCostUsd(jsonResponse) ?? costCapture.costUsd;
    }

    if (!isStreamRequest) {
      return new Response(JSON.stringify(jsonResponse), {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });
    }

    // For streaming request with JSON response, convert to SSE format
    return createStreamingResponse(
      jsonResponse,
      logger,
      parsedBody.tools,
      (shape): void => {
        if (costCapture) {
          costCapture.responseShape = shape;
        }
      },
    );
  };

  return {
    chat: (modelId: string) => {
      return new UncensoredAiChatModel(
        modelId || "uncensored-lm",
        {
          provider: provider,
          headers: () => ({
            "Content-Type": "application/json",
            ...(apiKey
              ? {
                  // eslint-disable-next-line i18next/no-literal-string
                  Authorization: `Bearer ${apiKey}`,
                }
              : {}),
          }),
          includeUsage: true,
          metadataExtractor: uncensoredAiCostExtractor,
          url: () =>
            "https://mkstqjtsujvcaobdksxs.functions.supabase.co/functions/v1/uncensoredlm-api",
          fetch: Object.assign(customFetch, {
            preconnect: fetchImpl.preconnect,
          }),
        },
        logger,
        listedRoute,
      );
    },
  };
}

/**
 * The provider requires strings, including for turns with no text parts.
 * Concatenate the text descriptions produced by gap-fill along with text parts.
 */
function normalizeMessageContent(messages: OpenAIMessage[]): OpenAIMessage[] {
  return messages.map((msg) => {
    if (typeof msg.content === "string") {
      return msg;
    }
    const text = msg.content
      ?.flatMap((part) =>
        part.type === "text" && part.text ? [part.text] : [],
      )
      .join("\n");
    return { ...msg, content: text ?? "" };
  });
}

// Validate only the fields read by the legacy JSON-to-SSE adapter. The
// provider can include null finish reasons and additional completion metadata.
const uncensoredAiResponseSchema = z.looseObject({
  id: z.string().nullish(),
  created: z.number().nullish(),
  model: z.string().nullish(),
  choices: z
    .array(
      z.looseObject({
        index: z.number().nullish(),
        message: z.looseObject({ content: z.string().nullish() }).nullish(),
      }),
    )
    .nullish(),
  usage: streamResponseSchema.shape.usage,
});

type OpenAIResponse = z.infer<typeof uncensoredAiResponseSchema>;

/**
 * Convert JSON response to Server-Sent Events (SSE) streaming format
 * Used only in prompt engineering mode for non-streaming API responses
 */
function createStreamingResponse(
  jsonResponse: OpenAIResponse,
  logger: EndpointLogger,
  tools: OpenAITool[] | undefined,
  onResponseShape: (shape: PromptResponseShape) => void,
): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller): void {
      const baseId = jsonResponse.id || `chatcmpl-${Date.now()}`;
      const created = jsonResponse.created || Math.floor(Date.now() / 1000);
      const model = jsonResponse.model || "uncensored-lm";

      let finalFinishReason = "stop";

      for (const choice of jsonResponse.choices || []) {
        const content = choice.message?.content || "";
        // The parser's failure row names no vendor on its own (prod
        // 2026-12-14 9asM3d0mk-pvD0N7: a 3-char tool block with no
        // provider or model on the row). Name both on every parser log.
        const parserLogger: EndpointLogger = {
          isDebugEnabled: logger.isDebugEnabled,
          info: (message, ...metadata) => logger.info(message, ...metadata),
          warn: (message, ...metadata) => logger.warn(message, ...metadata),
          vibe: (message, ...metadata) => logger.vibe(message, ...metadata),
          debug: (message, ...metadata) => logger.debug(message, ...metadata),
          error: (message, evidence, ...metadata) =>
            logger.error(
              message,
              evidence,
              {
                provider: "UncensoredAI",
                model,
                responseId: jsonResponse.id ?? null,
                contentChars: content.length,
              },
              ...metadata,
            ),
        };
        const { textContent, toolCalls } = parseToolCalls(
          content,
          parserLogger,
          indexPromptTools(tools),
        );
        onResponseShape(
          promptResponseShape({
            content,
            reasoningChars: 0,
            visibleChars: textContent.length,
            toolMarkupDetected: toolCalls !== null,
            toolCallCount: toolCalls?.length ?? 0,
            echoedToolResults: stripEchoedToolResults(content, 0, true)
              .stripped,
            finishReason: toolCalls ? "tool_calls" : "stop",
          }),
        );

        // Send role chunk
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              id: baseId,
              object: "chat.completion.chunk",
              created,
              model,
              choices: [
                {
                  index: choice.index || 0,
                  delta: { role: "assistant" },
                  finish_reason: null,
                },
              ],
            })}\n\n`,
          ),
        );

        // Send text content if present
        if (textContent) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                id: baseId,
                object: "chat.completion.chunk",
                created,
                model,
                choices: [
                  {
                    index: choice.index || 0,
                    delta: { content: textContent },
                    finish_reason: null,
                  },
                ],
              })}\n\n`,
            ),
          );
        }

        // Send tool calls if present
        if (toolCalls && toolCalls.length > 0) {
          const formattedToolCalls = toolCalls.map((tc, idx) => ({
            index: idx,
            id: `call_${Date.now()}_${idx}`,
            type: "function",
            function: {
              name: tc.name,
              arguments: repairToolArguments(
                tc.rawArguments ?? JSON.stringify(tc.arguments),
              ).text,
            },
          }));

          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                id: baseId,
                object: "chat.completion.chunk",
                created,
                model,
                choices: [
                  {
                    index: choice.index || 0,
                    delta: { tool_calls: formattedToolCalls },
                    finish_reason: null,
                  },
                ],
              })}\n\n`,
            ),
          );

          finalFinishReason = "tool_calls";
        }
      }

      // Send finish chunk
      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({
            id: baseId,
            object: "chat.completion.chunk",
            created,
            model,
            choices:
              jsonResponse.choices?.map((choice) => ({
                index: choice.index || 0,
                delta: {},
                finish_reason: finalFinishReason,
              })) || [],
            ...(jsonResponse.usage ? { usage: jsonResponse.usage } : {}),
          })}\n\n`,
        ),
      );
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream",
    },
  });
}
