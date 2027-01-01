/**
 * Mid-stream route failover: one request of a model sent to the model's NEXT
 * route after its first route dropped the stream before any answer text or
 * tool call, or reported a malformed tool call on both attempts
 * (tool-call-delta-buffer.ts `failover`).
 *
 * Prod 2026-12-11 (OpenUncensored GLM 5.3 Uncensored): the router cut streams
 * mid-reasoning; the turn ended with a bubble holding only reasoning. The
 * route stall breaker already moves NEW turns to the next route; this moves
 * the request in flight. OpenUncensored fails over to NanoGPT, NanoGPT to
 * OpenUncensored (prod 2026-12-12..14: NanoGPT GLM 5.3 Uncensored, malformed
 * final tool call on both attempts) or AI/ML API (prod 2026-12-15: NanoGPT
 * GPT-6.1 Terra, busy on both attempts).
 *
 * Billing: each provider is billed for what it charged. The dropped route's
 * attempt stays on its own provider's charge; the request sent here is
 * observed on the wire and settled as its OWN charge row with the next
 * route's provider (reported cost, else the route's listed token price).
 */

import "server-only";

import type { JSONValue } from "ai";
import type { EndpointLogger } from "next-vibe/logger/types";

import type {
  UsageCacheTokens,
  UsageProviderRequest,
  UsageRequestType,
  UsageUpstreamCost,
} from "@/credits/db";
import { toLedgerCredits } from "@/credits/precision";

import { mergeProviderJobIds } from "../../../media/shared/provider-job-id";
import {
  ApiProvider,
  calculateTokenCostUsd,
  listedCostToCredits,
  type ModelOptionBase,
  upstreamCostToCredits,
} from "../../../models/models";
import type { AbsorbedChargeRecorder } from "../../provider-costs/recorder";
import { readGabCredits } from "../gab-ai/gab-credits";
import {
  isJsonArray,
  isJsonRecord,
  parseJsonValue,
} from "../openrouter/routing";
import { sseEventData, SseEventDecoder } from "../wire/sse-events";
import { forwardWireObserver } from "../wire/stream-transport";
import {
  readAimlApiCostUsd,
  readNanoGptCostUsd,
  readNanoGptStreamReceiptId,
  readOpenUncensoredReceipt,
  readVeniceCostUsd,
} from "../wire/upstream-cost";
import { isRouteStalled, routeStallRequester } from "./route-stall-breaker";
import { capAtShownPrice, type NextRoute } from "./shown-price";

/** A request of the turn the person does not pay for, and why. */
export interface UnchargedRequest {
  reason:
    | "empty-after-tools"
    | "cut-without-text"
    | "nothing-delivered"
    | "thread-naming";
  requestId: string | null;
  startedAt: number | undefined;
  finishedAt: number;
}

export function unchargedReason(
  attempt: { requestId: string | null; startedAt: number },
  uncharged: readonly UnchargedRequest[],
): UnchargedRequest["reason"] | undefined {
  return uncharged.find(
    ({ requestId, startedAt, finishedAt }) =>
      (requestId !== null && requestId === attempt.requestId) ||
      (startedAt !== undefined &&
        attempt.startedAt >= startedAt &&
        attempt.startedAt <= finishedAt),
  )?.reason;
}

/** One charge row for a request the next route served. */
export interface RouteFailoverCharge {
  apiProvider: ApiProvider;
  providerModel: string;
  credits: number;
  upstreamCost: UsageUpstreamCost;
  tokenUsage: UsageCacheTokens;
  tokens: { inputTokens: number; outputTokens: number };
  providerJob: ReturnType<typeof mergeProviderJobIds>;
  requestCount: number;
}

/** Sends one chat-completions body to a route of the failover provider. */
export type RouteChatRequest = (
  providerModel: string,
  body: string,
  signal: AbortSignal | null | undefined,
) => Promise<Response>;

export interface RouteFailoverDestination {
  readonly route: NextRoute;
  readonly send: RouteChatRequest;
}

interface FailoverAttempt {
  route: NextRoute;
  startedAt: number;
  endedAt: number | null;
  status: number | null;
  requestId: string | null;
  /** The host behind the route, when the route names it (OpenUncensored). */
  servingHost: string | null;
  endedBy: UsageProviderRequest["endedBy"] | null;
  estimatedInputTokens: number;
  wireBytes: number;
  outputChars: number;
  /** The provider sent an in-band error event on this request. */
  sawErrorEvent: boolean;
  sawFinishReason: boolean;
  sawStop: boolean;
  sawDoneMarker: boolean;
  costUsd: number | null;
  promptTokens: number | null;
  completionTokens: number | null;
  cachedTokens: number | null;
  reasoningTokens: number | null;
  gabCreditsUsed?: number;
  /**
   * Receipts of earlier upstream attempts inside this failover request (a
   * mid-stream retry on the next route announces a new receipt): each was
   * charged, so they are summed, never replaced.
   */
  earlier: {
    costUsd: number | null;
    promptTokens: number | null;
    completionTokens: number | null;
    cachedTokens: number | null;
    reasoningTokens: number | null;
    gabQuotaCredits?: number[];
  };
}

function addCount(a: number | null, b: number | null): number | null {
  return a === null ? b : b === null ? a : a + b;
}

/** Fold the current attempt's receipt into `earlier` (a new receipt starts). */
function closeReceipt(attempt: FailoverAttempt): void {
  const { earlier } = attempt;
  earlier.costUsd = addCount(earlier.costUsd, attempt.costUsd);
  earlier.promptTokens = addCount(earlier.promptTokens, attempt.promptTokens);
  earlier.completionTokens = addCount(
    earlier.completionTokens,
    attempt.completionTokens,
  );
  earlier.cachedTokens = addCount(earlier.cachedTokens, attempt.cachedTokens);
  earlier.reasoningTokens = addCount(
    earlier.reasoningTokens,
    attempt.reasoningTokens,
  );
  if (attempt.gabCreditsUsed !== undefined) {
    (earlier.gabQuotaCredits ??= []).push(attempt.gabCreditsUsed);
    delete attempt.gabCreditsUsed;
  }
  attempt.costUsd = null;
  attempt.promptTokens = null;
  attempt.completionTokens = null;
  attempt.cachedTokens = null;
  attempt.reasoningTokens = null;
}

/** The request's receipts summed: earlier attempts plus the current one. */
function receiptTotals(attempt: FailoverAttempt): FailoverAttempt["earlier"] {
  const { earlier } = attempt;
  return {
    costUsd: addCount(earlier.costUsd, attempt.costUsd),
    gabQuotaCredits: [
      ...(earlier.gabQuotaCredits ?? []),
      ...(attempt.gabCreditsUsed === undefined ? [] : [attempt.gabCreditsUsed]),
    ],
    promptTokens: addCount(earlier.promptTokens, attempt.promptTokens),
    completionTokens: addCount(
      earlier.completionTokens,
      attempt.completionTokens,
    ),
    cachedTokens: addCount(earlier.cachedTokens, attempt.cachedTokens),
    reasoningTokens: addCount(earlier.reasoningTokens, attempt.reasoningTokens),
  };
}

/** OpenUncensored-only request fields the next route does not take. */
const ROUTER_ONLY_FIELDS = ["routing"];

function tokenCount(value: JSONValue | undefined): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? value
    : null;
}

function parseJson(text: string): JSONValue | undefined {
  return parseJsonValue(text);
}

function deltaChars(chunk: JSONValue): number {
  if (!isJsonRecord(chunk) || !isJsonArray(chunk.choices)) {
    return 0;
  }
  const choice = chunk.choices[0];
  const delta =
    choice !== undefined && isJsonRecord(choice) ? choice.delta : undefined;
  if (delta === undefined || !isJsonRecord(delta)) {
    return 0;
  }
  let chars = 0;
  for (const text of [
    delta.content,
    delta.reasoning,
    delta.reasoning_content,
  ]) {
    chars += typeof text === "string" ? text.length : 0;
  }
  for (const call of Array.isArray(delta.tool_calls) ? delta.tool_calls : []) {
    if (isJsonRecord(call) && isJsonRecord(call.function)) {
      for (const field of [call.function.name, call.function.arguments]) {
        chars += typeof field === "string" ? field.length : 0;
      }
    }
  }
  return chars;
}

function observeChunk(
  attempt: FailoverAttempt,
  chunk: JSONValue,
  apiProvider: ApiProvider,
): void {
  const ouReceipt =
    apiProvider === ApiProvider.OPENUNCENSORED
      ? readOpenUncensoredReceipt(chunk)
      : undefined;
  attempt.requestId ??= ouReceipt?.requestId ?? null;
  attempt.servingHost = ouReceipt?.host ?? attempt.servingHost;
  const receiptId = readNanoGptStreamReceiptId(chunk);
  if (receiptId !== undefined) {
    if (attempt.requestId !== null && receiptId !== attempt.requestId) {
      closeReceipt(attempt);
    }
    attempt.requestId = receiptId;
  }
  attempt.outputChars += deltaChars(chunk);
  if (isJsonRecord(chunk) && isJsonArray(chunk.choices)) {
    attempt.sawErrorEvent ||= chunk.choices.some(
      (choice) => isJsonRecord(choice) && choice.finish_reason === "error",
    );
    attempt.sawFinishReason ||= chunk.choices.some(
      (choice) =>
        isJsonRecord(choice) &&
        typeof choice.finish_reason === "string" &&
        choice.finish_reason.length > 0 &&
        choice.finish_reason !== "error",
    );
    attempt.sawStop ||= chunk.choices.some(
      (choice) => isJsonRecord(choice) && choice.finish_reason === "stop",
    );
  }
  if (
    isJsonRecord(chunk) &&
    chunk.error !== undefined &&
    chunk.error !== null
  ) {
    attempt.sawErrorEvent = true;
  }
  attempt.costUsd =
    (ouReceipt
      ? ouReceipt.cost
      : apiProvider === ApiProvider.VENICE_AI
        ? readVeniceCostUsd(chunk)
        : apiProvider === ApiProvider.AIMLAPI
          ? readAimlApiCostUsd(chunk)
          : readNanoGptCostUsd(chunk)) ?? attempt.costUsd;
  if (!isJsonRecord(chunk) || !isJsonRecord(chunk.usage)) {
    return;
  }
  if (apiProvider === ApiProvider.GAB_AI) {
    attempt.gabCreditsUsed = readGabCredits(chunk) ?? attempt.gabCreditsUsed;
  }
  const usage = chunk.usage;
  attempt.promptTokens =
    tokenCount(usage.prompt_tokens) ?? attempt.promptTokens;
  attempt.completionTokens =
    tokenCount(usage.completion_tokens) ?? attempt.completionTokens;
  const promptDetails = isJsonRecord(usage.prompt_tokens_details)
    ? usage.prompt_tokens_details
    : undefined;
  attempt.cachedTokens =
    tokenCount(promptDetails?.cached_tokens) ?? attempt.cachedTokens;
  const outputDetails = isJsonRecord(usage.completion_tokens_details)
    ? usage.completion_tokens_details
    : undefined;
  attempt.reasoningTokens =
    tokenCount(outputDetails?.reasoning_tokens) ?? attempt.reasoningTokens;
}

/** Pass the body through unchanged while reading its SSE data events. */
function observeBody(
  body: ReadableStream<Uint8Array>,
  attempt: FailoverAttempt,
  apiProvider: ApiProvider,
): ReadableStream<Uint8Array> {
  const reader = body.getReader();
  const events = new SseEventDecoder();
  const readEvents = (bytes?: Uint8Array): void => {
    for (const event of events.read(bytes)) {
      const data = sseEventData(event);
      if (data === "[DONE]") {
        attempt.sawDoneMarker = true;
        continue;
      }
      const chunk = parseJson(data);
      if (chunk !== undefined) {
        observeChunk(attempt, chunk, apiProvider);
      }
    }
  };
  const end = (endedBy: UsageProviderRequest["endedBy"]): void => {
    attempt.endedBy ??= endedBy;
    attempt.endedAt ??= Date.now();
  };
  return new ReadableStream<Uint8Array>({
    async pull(controller): Promise<void> {
      const next = await reader.read().catch((error: Error) => error);
      if (next instanceof Error) {
        // A reset can follow a complete JSON usage frame before its blank
        // separator. Keep the receipt on the attempt without hiding the reset.
        readEvents();
        // Our own abort (user stop, client gone) is no provider cut.
        end(next.name === "AbortError" ? "cancelled" : "body-error");
        controller.error(next);
        return;
      }
      if (next.done) {
        readEvents();
        end("body");
        controller.close();
        return;
      }
      attempt.wireBytes += next.value.byteLength;
      readEvents(next.value);
      controller.enqueue(next.value);
    },
    async cancel(reason): Promise<void> {
      end("cancelled");
      await reader.cancel(reason);
    },
  });
}

/**
 * The failover requests of one model instance (one per SDK request at most;
 * the buffer allows one failover per request). Settled by `take()`.
 */
export class RouteFailoverAttempts {
  private attempts: FailoverAttempt[] = [];
  private startedCount = 0;

  constructor(
    private readonly route: NextRoute,
    private readonly send: RouteChatRequest,
    private readonly logger: EndpointLogger,
    /** Stores a failover request the provider cut as absorbed cost. */
    private readonly recordAbsorbedCharge?: AbsorbedChargeRecorder,
    private readonly alternates: readonly RouteFailoverDestination[] = [],
  ) {}

  /** "<apiProvider>:<providerModel>" of the next route. */
  get label(): string {
    return `${this.route.apiProvider}:${this.route.providerModel}`;
  }

  get sameHostFirst(): boolean {
    const requester = routeStallRequester(this.logger);
    const available = [
      this.route,
      ...this.alternates.map(({ route }) => route),
    ].find((route) => !isRouteStalled(route, undefined, requester));
    return (available ?? this.route).sameHostFirst === true;
  }

  /** Failover requests started so far (not reset by take). */
  get started(): number {
    return this.startedCount;
  }

  /** Send the dropped request's body to the next route. */
  async start(
    body: RequestInit["body"],
    signal: AbortSignal | null | undefined,
  ): Promise<Response> {
    const parsed = typeof body === "string" ? parseJson(body) : undefined;
    if (!isJsonRecord(parsed)) {
      return Promise.reject(
        new Error("Route failover needs the JSON chat-completions body"),
      );
    }
    const request = Object.fromEntries(
      Object.entries(parsed).filter(
        ([field]) => !ROUTER_ONLY_FIELDS.includes(field),
      ),
    );
    const needsImage =
      isJsonArray(request.messages) &&
      request.messages.some(
        (message) =>
          isJsonRecord(message) &&
          isJsonArray(message.content) &&
          message.content.some(
            (part) =>
              isJsonRecord(part) &&
              (part.type === "image_url" || part.type === "input_image"),
          ),
      );
    const eligible = [
      { route: this.route, send: this.send },
      ...this.alternates,
    ].filter(({ route }) => !needsImage || route.inputs.includes("image"));
    const requester = routeStallRequester(this.logger);
    const available = eligible.filter(
      ({ route }) => !isRouteStalled(route, undefined, requester),
    );
    let response: Response | Error = new Error(
      "No eligible wire failover route",
    );
    for (const { route, send } of available.length ? available : eligible) {
      if (signal?.aborted || (response instanceof Response && response.ok)) {
        break;
      }
      if (response instanceof Response) {
        await response.body?.cancel().catch(() => undefined);
      }
      response = await this.startOn(route, send, request, signal).catch(
        (error: Error) => error,
      );
    }
    return response instanceof Response ? response : Promise.reject(response);
  }

  private async startOn(
    route: NextRoute,
    send: RouteChatRequest,
    request: Record<string, JSONValue>,
    signal: AbortSignal | null | undefined,
  ): Promise<Response> {
    request.model = route.providerModel;
    const text = JSON.stringify(request);
    const attempt: FailoverAttempt = {
      route,
      startedAt: Date.now(),
      endedAt: null,
      status: null,
      requestId: null,
      servingHost: null,
      endedBy: null,
      // Same heuristic as the stalled-stream prompt estimate (chars / 3.5).
      estimatedInputTokens: Math.max(1, Math.ceil(text.length / 3.5)),
      wireBytes: 0,
      outputChars: 0,
      sawErrorEvent: false,
      sawFinishReason: false,
      sawStop: false,
      sawDoneMarker: false,
      costUsd: null,
      promptTokens: null,
      completionTokens: null,
      cachedTokens: null,
      reasoningTokens: null,
      earlier: {
        costUsd: null,
        promptTokens: null,
        completionTokens: null,
        cachedTokens: null,
        reasoningTokens: null,
      },
    };
    this.attempts.push(attempt);
    this.startedCount += 1;
    const response = await send(route.providerModel, text, signal).catch(
      (error: Error) => {
        attempt.endedBy = "transport-error";
        attempt.endedAt = Date.now();
        return Promise.reject(error);
      },
    );
    attempt.status = response.status;
    const id = response.headers.get("x-request-id");
    attempt.requestId = id && /^[a-z0-9_.:-]{1,128}$/i.test(id) ? id : null;
    if (!response.ok || !response.body) {
      attempt.endedBy = "body";
      attempt.endedAt = Date.now();
      return response;
    }
    const observedBody = observeBody(response.body, attempt, route.apiProvider);
    // The outer provider decoder reads this wrapper after switching routes.
    // Its output markers belong to the replacement transport attempt.
    forwardWireObserver(response.body, observedBody);
    return new Response(observedBody, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  }

  /**
   * Credits of the failover requests finished so far, priced as `take()`
   * will bill them, without settling or logging them. The turn meter adds
   * these, so the live turn credit limit counts what the user is charged
   * (prod 2026-12-19 XBhT6seS: a 1.0-credit OpenUncensored failover request
   * the meter never saw, meter 0.1 vs charge 1.1).
   */
  finishedCredits(
    operation: UsageRequestType,
    uncharged: readonly UnchargedRequest[] = [],
    shownPrice?: ModelOptionBase,
  ): number {
    let credits = 0;
    for (const attempt of this.attempts) {
      if (attempt.endedAt !== null) {
        credits +=
          this.price(attempt, operation, uncharged, shownPrice, false)
            ?.credits ?? 0;
      }
    }
    return toLedgerCredits(credits);
  }

  /** One charge row per failover request with charge evidence; clears them. */
  take(
    operation: UsageRequestType,
    uncharged: readonly UnchargedRequest[] = [],
    shownPrice?: ModelOptionBase,
  ): RouteFailoverCharge[] {
    const attempts = this.attempts;
    this.attempts = [];
    const charges: RouteFailoverCharge[] = [];
    for (const attempt of attempts) {
      const charge = this.price(attempt, operation, uncharged, shownPrice);
      if (charge) {
        charges.push(charge);
      }
    }
    return charges;
  }

  /** `settle` false: price only, no logs and no absorbed-cost rows. */
  private price(
    attempt: FailoverAttempt,
    operation: UsageRequestType,
    uncharged: readonly UnchargedRequest[],
    shownPrice: ModelOptionBase | undefined,
    settle = true,
  ): RouteFailoverCharge | null {
    const { route } = attempt;
    const totals = receiptTotals(attempt);
    const usageReported =
      totals.promptTokens !== null || totals.completionTokens !== null;
    const evidence = {
      operation,
      apiProvider: route.apiProvider,
      providerModel: route.providerModel,
      providerRequestId: attempt.requestId,
      servingHost: attempt.servingHost,
      status: attempt.status,
      endedBy: attempt.endedBy ?? "settlement",
      wireBytes: attempt.wireBytes,
      outputChars: attempt.outputChars,
      reportedCostUsd: totals.costUsd,
      reportedInputTokens: totals.promptTokens,
      reportedOutputTokens: totals.completionTokens,
    };
    if (
      totals.costUsd === null &&
      !totals.gabQuotaCredits?.length &&
      !usageReported &&
      attempt.outputChars === 0
    ) {
      // Nothing streamed and nothing reported: no basis for a debit.
      if (settle) {
        this.logger.info(
          "[Route failover] Failover request has no charge evidence",
          evidence,
        );
      }
      return null;
    }
    const estimatedInput = totals.promptTokens === null;
    const estimatedOutput = totals.completionTokens === null;
    const inputTokens = totals.promptTokens ?? attempt.estimatedInputTokens;
    const outputTokens =
      totals.completionTokens ?? Math.ceil(attempt.outputChars / 3.5);
    const cachedInputTokens = Math.min(inputTokens, totals.cachedTokens ?? 0);
    const gab = route.apiProvider === ApiProvider.GAB_AI;
    const reported = gab ? null : totals.costUsd;
    const listedUsd =
      reported === null
        ? calculateTokenCostUsd(
            route,
            inputTokens,
            outputTokens,
            cachedInputTokens,
            0,
            0,
            0,
            attempt.startedAt,
            !estimatedInput,
          )
        : 0;
    // We chose this route: the person pays at most the price shown.
    const quotedInputTokens =
      attempt.promptTokens ?? attempt.estimatedInputTokens;
    const { credits, carriedUsd } = capAtShownPrice(
      route,
      shownPrice,
      {
        inputTokens: quotedInputTokens,
        outputTokens:
          attempt.completionTokens ?? Math.ceil(attempt.outputChars / 3.5),
        cachedInputTokens: Math.min(
          quotedInputTokens,
          attempt.cachedTokens ?? 0,
        ),
        cacheWriteTokens: 0,
        requestStartedAt: attempt.startedAt,
        promptCountKnown: attempt.promptTokens !== null,
      },
      {
        credits:
          reported !== null
            ? upstreamCostToCredits(reported, route)
            : listedCostToCredits(listedUsd, route),
        costUsd: gab ? 0 : (reported ?? listedUsd),
      },
    );
    const receipt: UsageProviderRequest = {
      id: attempt.requestId,
      host: attempt.servingHost ?? route.apiProvider,
      usd: gab ? 0 : (reported ?? listedUsd),
      attempt: 1,
      billingBasis: gab
        ? "no-charge-evidence"
        : reported !== null
          ? "reported-cost"
          : "estimate",
      status: attempt.status,
      endedBy: attempt.endedBy ?? "settlement",
      toolOutput: false,
      upstreamModel: route.providerModel,
      startedAt: attempt.startedAt,
      ...(attempt.endedAt !== null ? { endedAt: attempt.endedAt } : {}),
      tokens: {
        input: inputTokens,
        output: outputTokens,
        reportedInput: totals.promptTokens,
        reportedOutput: totals.completionTokens,
        reportedTotal: null,
        reasoning: totals.reasoningTokens,
        cacheRead: cachedInputTokens,
        cacheWrite: 0,
        estimatedInput,
        estimatedOutput,
      },
    };
    // The next route cut this request too (its error event, or a body that
    // failed mid-stream): the user pays nothing for it. NanoGPT stores the
    // request under its receipt id (settled unledgered); other routes get an
    // absorbed row here at the reported cost or the route's token price.
    // A clean HTTP EOF can still truncate SSE. Consumer cancellation is
    // separate: a user stop can keep the charge for work already completed.
    // OpenUncensored can send DONE from its proxy before the model supplies
    // a finish reason. The wrapper may then cancel the body at that marker.
    const incompleteOpenUncensored =
      route.apiProvider === ApiProvider.OPENUNCENSORED &&
      attempt.sawDoneMarker &&
      !attempt.sawFinishReason;
    const prematureEof =
      attempt.endedBy === "body" &&
      !attempt.sawFinishReason &&
      !attempt.sawDoneMarker;
    // A provider can report usage and a clean stop without delivering any
    // output. The replacement still failed to answer (including after a
    // tool result), so its reported cost belongs to the provider ledger.
    const waived = unchargedReason(attempt, uncharged);
    const emptyStop = attempt.sawStop && attempt.outputChars === 0;
    if (
      attempt.sawErrorEvent ||
      attempt.endedBy === "body-error" ||
      prematureEof ||
      incompleteOpenUncensored ||
      emptyStop ||
      waived !== undefined
    ) {
      if (!settle) {
        return null;
      }
      this.logger.info("[Route failover] Request cost absorbed", {
        ...evidence,
        inputTokens,
        outputTokens,
        billingBasis: receipt.billingBasis,
        absorbedCostUsd: receipt.usd,
        absorptionReason: waived,
      });
      if (!gab && route.apiProvider !== ApiProvider.NANO_GPT) {
        void this.recordAbsorbedCharge?.({
          apiProvider: route.apiProvider,
          modelId: route.id,
          providerModel: route.providerModel,
          providerJobId: attempt.requestId,
          httpStatus: attempt.status ?? 200,
          costUsd: receipt.usd,
          startedAt: new Date(attempt.startedAt),
          costSource: reported !== null ? "provider-reported" : "estimate",
          endedBy:
            attempt.endedBy === "body-error"
              ? "body-error"
              : attempt.endedBy === "cancelled"
                ? "cancelled"
                : "body",
          ...(waived && { absorptionReason: waived }),
          finishReason: attempt.sawErrorEvent
            ? "error"
            : emptyStop
              ? "stop"
              : null,
        });
      }
      return null;
    }
    if (settle) {
      this.logger.info("[Route failover] Failover request settled", {
        ...evidence,
        inputTokens,
        outputTokens,
        cachedInputTokens,
        estimatedInput,
        estimatedOutput,
        billingBasis: receipt.billingBasis,
        upstreamCostUsd: receipt.usd,
        credits,
      });
    }
    return {
      apiProvider: route.apiProvider,
      providerModel: route.providerModel,
      credits,
      upstreamCost: {
        upstreamCostUsd: reported ?? 0,
        fallbackCostUsd: !gab && reported === null ? listedUsd : 0,
        ...(carriedUsd > 0 && { shownPriceCarriedUsd: carriedUsd }),
        ...(totals.gabQuotaCredits?.length
          ? { gabQuotaCredits: totals.gabQuotaCredits }
          : {}),
        upstreamProvider: attempt.servingHost ?? route.apiProvider,
        billingBasis: reported !== null ? "upstream_cost" : "token_price",
        requestType: operation,
        providerRequests: [receipt],
      },
      tokenUsage: {
        inputTokens,
        outputTokens,
        cachedInputTokens,
        cacheWriteTokens: 0,
      },
      tokens: { inputTokens, outputTokens },
      providerJob: mergeProviderJobIds([attempt.requestId ?? undefined]),
      requestCount: 1,
    };
  }
}
