import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { parseJsonData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db, trackPendingDbWork } from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { resolveWalletProviderApiKey } from "../../env";
import { ApiProvider } from "../../models/models";
import { mediaResponseReceipt } from "../../shared/media-tool-timing";
import { sseEventData, SseEventDecoder } from "../providers/shared/sse-events";
import {
  describeProviderTransportError,
  forwardWireObserver,
} from "../providers/shared/stream-transport";
import { readNanoGptCostUsd } from "../providers/shared/upstream-cost";
import { closedBodyEnd } from "./body-end";
import {
  PROVIDER_ATTEMPT_JITTER_MS,
  PROVIDER_ATTEMPT_RETRY_DELAYS_MS,
} from "./constants";
import {
  type NewProviderGenerationAttempt,
  providerGenerationAttempts,
} from "./db";
import { firstLookupAt } from "./recorder";
import { replacedAnswerReason } from "./replaced-answer";

const requestIdSchema = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/);
const receiptSchema = z.object({
  object: z.literal("request_billing"),
  request_id: requestIdSchema,
  created_at: z.iso.datetime({ offset: true }),
  cost: z
    .string()
    .regex(/^\d{1,80}(?:\.\d{1,40})?$/)
    .transform(Number),
  currency: z.literal("USD"),
  cost_scope: z.literal("primary_charge"),
});
export const NANO_GPT_RECEIPT_WINDOW_MS = 24 * 60 * 60_000;
export const NANO_GPT_RECEIPT_LATE_BACKOFF_MS = 6 * 60 * 60_000;
export const NANO_GPT_RECEIPT_TRANSPORT_ERROR = "receipt-transport-error";
// Leave room for a 15-minute claim lease to expire and the 10-minute
// settlement cron to pick up the receipt before the supplier stops serving it.
export const NANO_GPT_FINAL_LOOKUP_AGE_MS =
  NANO_GPT_RECEIPT_WINDOW_MS - 30 * 60_000;
// The shared schedule jumps from six hours to a full day. That puts NanoGPT's
// next lookup outside its receipt window, even when half the window remains.
const NANO_GPT_RECEIPT_RETRY_DELAYS_MS = [
  ...PROVIDER_ATTEMPT_RETRY_DELAYS_MS.filter(
    (delay) => delay < NANO_GPT_RECEIPT_WINDOW_MS,
  ),
  NANO_GPT_RECEIPT_LATE_BACKOFF_MS,
  NANO_GPT_RECEIPT_LATE_BACKOFF_MS,
];

export function readNanoGptRequestId(value: string | null): string | undefined {
  const parsed = requestIdSchema.safeParse(value);
  return parsed.success ? parsed.data : undefined;
}

/** How a NanoGPT request body ended, and its finish_reason or terminal error. */
export interface NanoGptRequestEnd {
  endedBy: "body" | "cancelled" | "body-error";
  finishReason: string | null;
  fullyRefunded?: true;
  /**
   * USD charge a stream that ended on a terminal error frame reported
   * (`x_nanogpt_pricing`, else `usage.cost`). NanoGPT sends it when it
   * billed the failed request.
   */
  reportedCostUsd?: number;
}

const FINISH_REASON_PATTERN = /"finish_reason"\s*:\s*"([A-Za-z0-9_-]{1,40})"/g;
const nanoGptErrorFrame = z.object({
  error: z.object({
    code: z.union([z.string(), z.number()]).nullish(),
    message: z.string().nullish(),
  }),
});

function readErrorFrame(text: string): "error" | "refund" | null {
  if (!text.includes('"error"')) {
    return null;
  }
  try {
    const frame = nanoGptErrorFrame.safeParse(parseJsonData(text));
    if (!frame.success) {
      return null;
    }
    const { code, message } = frame.data.error;
    if (code === "malformed_tool_call") {
      return "refund";
    }
    return message || typeof code === "number" || typeof code === "string"
      ? "error"
      : null;
  } catch {
    // An incomplete or malformed SSE frame is not a supplier error receipt.
    return null;
  }
}

function refundSettlement(
  endedAt: Date,
): Pick<
  NewProviderGenerationAttempt,
  | "providerCostUsd"
  | "costSource"
  | "ledgered"
  | "lookupState"
  | "lastLookupFailure"
  | "settledAt"
> {
  // The request-billing endpoint reports the primary charge before the
  // automatic refund. NanoGPT confirmed the net cost of this error is zero.
  return {
    providerCostUsd: 0,
    costSource: "provider-refund",
    ledgered: false,
    lookupState: "settled",
    lastLookupFailure: null,
    settledAt: endedAt,
  };
}

/** The charge a NanoGPT SSE event reports, or null when it carries none. */
function readEventCostUsd(data: string): number | null {
  if (!data.includes('"x_nanogpt_pricing"') && !data.includes('"usage"')) {
    return null;
  }
  try {
    return readNanoGptCostUsd(parseJsonData(data));
  } catch {
    // An incomplete or malformed SSE frame reports no charge.
    return null;
  }
}

function lastFinishReason(
  text: string,
  previous: string | null,
): string | null {
  if (!text.includes('"finish_reason"')) {
    return previous;
  }
  let reason = previous;
  for (const match of text.matchAll(FINISH_REASON_PATTERN)) {
    reason = match[1] ?? reason;
  }
  return reason;
}

/**
 * Pass a NanoGPT response body through unchanged and report once how it
 * ended: read to its end, cancelled by the consumer (stop, failover, guard)
 * or failed while reading. A request without a NanoGPT receipt can then be
 * told apart from one that streamed its answer (prod 12-14: receipt 404s on
 * attempts whose end was never recorded).
 */
export function observeNanoGptBodyEnd(
  body: ReadableStream<Uint8Array>,
  signal: AbortSignal | null | undefined,
  onEnd: (end: NanoGptRequestEnd) => void,
): ReadableStream<Uint8Array> {
  const reader = body.getReader();
  const events = new SseEventDecoder();
  let finishReason: string | null = null;
  let errorFrame: ReturnType<typeof readErrorFrame> = null;
  let reportedCostUsd: number | null = null;
  let ended = false;
  const observeEvents = (bytes?: Uint8Array): void => {
    for (const event of events.read(bytes)) {
      finishReason = lastFinishReason(event, finishReason);
      const data = sseEventData(event);
      if (errorFrame !== "refund") {
        errorFrame = readErrorFrame(data) ?? errorFrame;
      }
      reportedCostUsd = readEventCostUsd(data) ?? reportedCostUsd;
    }
  };
  const end = (endedBy: NanoGptRequestEnd["endedBy"]): void => {
    if (ended) {
      return;
    }
    ended = true;
    observeEvents();
    onEnd({
      endedBy,
      // The supplier can cut the stream with a terminal error frame and no
      // finish_reason. Keep that evidence even if the SDK cancels the reader.
      finishReason: errorFrame ? "error" : finishReason,
      ...(errorFrame === "refund" ? { fullyRefunded: true } : {}),
      // Only a billed error frame: a completed stream's charge reaches the
      // ledger with the turn, and wallet reconciliation counts it there.
      ...(errorFrame === "error" && reportedCostUsd !== null
        ? { reportedCostUsd }
        : {}),
    });
  };
  const observedBody = new ReadableStream<Uint8Array>({
    pull: async (controller): Promise<void> => {
      try {
        const { done, value } = await reader.read();
        if (ended) {
          return;
        }
        if (done) {
          end("body");
          controller.close();
          return;
        }
        observeEvents(value);
        controller.enqueue(value);
      } catch (error) {
        if (!ended) {
          end(
            signal?.aborted
              ? closedBodyEnd(errorFrame ? "error" : finishReason)
              : "body-error",
          );
          controller.error(error);
        }
      }
    },
    cancel: async (reason): Promise<void> => {
      observeEvents();
      end(closedBodyEnd(errorFrame ? "error" : finishReason));
      await reader.cancel(reason);
    },
  });
  // The tool buffer reports SSE output against this wrapper in production.
  forwardWireObserver(body, observedBody);
  return observedBody;
}

/** Store how a recorded NanoGPT request ended (the receipt row by its id). */
export async function recordNanoGptRequestEnd(
  generationId: string,
  end: NanoGptRequestEnd,
  endedAt: Date,
  logger: EndpointLogger,
  absorptionReason?: ReturnType<typeof replacedAnswerReason>,
): Promise<void> {
  try {
    await db
      .update(providerGenerationAttempts)
      .set({
        ...(absorptionReason && { absorptionReason, ledgered: false }),
        endedBy: end.endedBy,
        finishReason: end.finishReason,
        // A looked-up receipt's accounting time stays the row's end.
        endedAt: sql`coalesce(${providerGenerationAttempts.endedAt}, ${endedAt})`,
        // The stream's own charge settles the row without a receipt lookup.
        // Prod 12-17: a GLM stream cut by a "busy" error frame carried its
        // charge on that frame; its receipt answered 200 while error frames
        // without one answered 404 for the whole receipt window.
        ...(end.reportedCostUsd !== undefined && !end.fullyRefunded
          ? {
              reportedCostUsd: end.reportedCostUsd,
              // A receipt looked up first stays the row's cost.
              providerCostUsd: sql<number>`coalesce(${providerGenerationAttempts.providerCostUsd}, ${end.reportedCostUsd})`,
              costSource: sql<"stream-usage">`coalesce(${providerGenerationAttempts.costSource}, 'stream-usage')`,
            }
          : {}),
        ...(end.fullyRefunded ? refundSettlement(endedAt) : {}),
      })
      .where(
        and(
          eq(providerGenerationAttempts.apiProvider, ApiProvider.NANO_GPT),
          eq(providerGenerationAttempts.generationId, generationId),
        ),
      );
  } catch (error) {
    logger.error("[ProviderCosts] Failed to record a NanoGPT request end", {
      generationId,
      endedBy: end.endedBy,
      error: parseError(error).message,
    });
  }
}

/**
 * Save the lookup key as soon as the provider accepts the request. Returns
 * the callback that records how its body ended, or undefined outside production.
 */
export function recordNanoGptRequest(
  generationId: string | undefined,
  modelId: string | undefined,
  providerModel: string,
  httpStatus: number,
  startedAt: Date,
  logger: EndpointLogger,
  /** The abort of the run this request serves. */
  runSignal?: AbortSignal,
): ((end: NanoGptRequestEnd) => Promise<void>) | undefined {
  if (coreEnv.NODE_ENV !== Environment.PRODUCTION) {
    return undefined;
  }
  const attempt = {
    id: crypto.randomUUID(),
    apiProvider: ApiProvider.NANO_GPT,
    generationId,
    modelId,
    providerModel,
    httpStatus,
    startedAt,
  };
  if (generationId === undefined) {
    // The error code is evidence of a full refund even without a receipt ID.
    return async (end) => {
      if (!end.fullyRefunded) {
        return;
      }
      const endedAt = new Date();
      const ending = db
        .insert(providerGenerationAttempts)
        .values({
          ...attempt,
          endedBy: end.endedBy,
          finishReason: end.finishReason,
          endedAt,
          ...refundSettlement(endedAt),
        })
        .execute()
        .then(() => undefined)
        .catch((error) => {
          logger.error(
            "[ProviderCosts] Failed to record a refunded NanoGPT request",
            { providerModel, error: parseError(error).message },
          );
        });
      trackPendingDbWork(ending);
      return ending;
    };
  }
  const pending = db
    .insert(providerGenerationAttempts)
    .values({ ...attempt, nextLookupAt: firstLookupAt(new Date()) })
    .execute()
    .then(() => undefined)
    .catch((error) => {
      logger.error("[ProviderCosts] Failed to record NanoGPT request receipt", {
        generationId,
        providerModel,
        error: parseError(error).message,
      });
    });
  trackPendingDbWork(pending);
  return (end) => {
    const endedAt = new Date();
    const absorptionReason = replacedAnswerReason(runSignal, end.endedBy);
    const ending = pending.then(() =>
      recordNanoGptRequestEnd(
        generationId,
        end,
        endedAt,
        logger,
        absorptionReason,
      ),
    );
    trackPendingDbWork(ending);
    return ending;
  };
}

export type NanoGptLookupReceipt = {
  elapsedMs: number;
  status?: number;
  requestId?: string;
  lookupStartedAt?: string;
  retryAfterAt?: string;
  providerResponseDate?: string;
  edgeRequestId?: string;
  failureStage?: "response-headers" | "receipt-body";
  errorName?: string;
  nativeErrorCode?: string | null;
  nativeCauseCode?: string | null;
  nativeCauseName?: string | null;
};

type NanoGptReceiptResult =
  | { kind: "receipt"; usd: number; accountedAt: Date }
  | {
      kind: "retry";
      reason: string;
      retryAt: number;
      lookupReceipt?: NanoGptLookupReceipt;
    }
  | { kind: "failed"; reason: string; lookupReceipt?: NanoGptLookupReceipt }
  | { kind: "disabled" };

export async function lookupNanoGptReceipt(
  id: string,
  options?: {
    apiKey: string;
    fetchImpl: (url: string, init?: RequestInit) => Promise<Response>;
  },
): Promise<NanoGptReceiptResult> {
  if (!options && coreEnv.NODE_ENV !== Environment.PRODUCTION) {
    return { kind: "disabled" };
  }
  const apiKey = options?.apiKey ?? resolveWalletProviderApiKey("nanoGPT");
  if (!apiKey || !readNanoGptRequestId(id)) {
    return {
      kind: "failed",
      reason: apiKey ? "invalid-request-id" : "no-api-key",
    };
  }
  // oxlint-disable-next-line restricted/restricted-syntax -- external NanoGPT billing API
  const fetchImpl = options?.fetchImpl ?? fetch;
  const startedAt = performance.now();
  const lookupStartedAt = new Date();
  let lookupReceipt: NanoGptLookupReceipt | undefined;
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external NanoGPT billing API
    const response = await fetchImpl(
      `https://api.nano-gpt.com/api/v1/usage/requests/${encodeURIComponent(id)}`,
      { headers: { "x-api-key": apiKey }, signal: AbortSignal.timeout(3000) },
    );
    lookupReceipt = {
      status: response.status,
      lookupStartedAt: lookupStartedAt.toISOString(),
      elapsedMs: Math.round(performance.now() - startedAt),
      requestId: readNanoGptRequestId(response.headers.get("x-request-id")),
      ...mediaResponseReceipt(Object.fromEntries(response.headers)),
    };
    if (response.ok) {
      const parsed = receiptSchema.safeParse(await response.json());
      return parsed.success && parsed.data.request_id === id
        ? {
            kind: "receipt",
            usd: parsed.data.cost,
            accountedAt: new Date(parsed.data.created_at),
          }
        : {
            kind: "failed",
            reason: "invalid-or-non-USD-receipt",
            lookupReceipt,
          };
    }
    // Headers already establish the HTTP result, even if the body is reset.
    await response.body?.cancel().catch(() => undefined);
    const reason = `HTTP ${response.status}`;
    if ([404, 429, 503].includes(response.status)) {
      const retryAfter = response.headers.get("retry-after") ?? "";
      const seconds = Number.parseFloat(retryAfter);
      const retryAt = /^\d+$/.test(retryAfter)
        ? Date.now() + seconds * 1000
        : Date.parse(retryAfter);
      const retryDate = new Date(retryAt);
      if (Number.isFinite(retryDate.getTime())) {
        lookupReceipt.retryAfterAt = retryDate.toISOString();
      }
      return { kind: "retry", reason, retryAt, lookupReceipt };
    }
    return { kind: "failed", reason, lookupReceipt };
  } catch (error) {
    // Keep the failure evidence without copying an error message or body
    // from the billing endpoint. The existing receipt retry window applies.
    const transportError = error instanceof Error ? error : undefined;
    return {
      kind: "retry",
      reason: NANO_GPT_RECEIPT_TRANSPORT_ERROR,
      retryAt: NaN,
      lookupReceipt: {
        ...lookupReceipt,
        lookupStartedAt: lookupStartedAt.toISOString(),
        elapsedMs: Math.round(performance.now() - startedAt),
        failureStage: lookupReceipt ? "receipt-body" : "response-headers",
        errorName: transportError?.name.match(/^[a-z][a-z0-9_.-]{0,63}$/i)?.[0],
        ...describeProviderTransportError(transportError),
      },
    };
  }
}

export function nanoGptReceiptExpired(startedAt: Date, now: Date): boolean {
  return now.getTime() >= startedAt.getTime() + NANO_GPT_RECEIPT_WINDOW_MS;
}

export function nextNanoGptLookup(
  startedAt: Date,
  now: Date,
  retryAt: number,
  attempts: number,
  random: () => number,
): Date | null {
  const finalLookupAt = startedAt.getTime() + NANO_GPT_FINAL_LOOKUP_AGE_MS;
  if (now.getTime() >= finalLookupAt) {
    return null;
  }
  const delay = NANO_GPT_RECEIPT_RETRY_DELAYS_MS[attempts - 1];
  const scheduledAt =
    delay === undefined
      ? finalLookupAt
      : Math.min(
          finalLookupAt,
          now.getTime() +
            delay +
            Math.floor(random() * PROVIDER_ATTEMPT_JITTER_MS),
        );
  const next = new Date(
    Math.max(scheduledAt, Number.isFinite(retryAt) ? retryAt : 0),
  );
  return nanoGptReceiptExpired(startedAt, next) ? null : next;
}
