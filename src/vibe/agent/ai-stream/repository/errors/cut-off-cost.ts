/**
 * Real cost of a step that was cut off mid-stream (user stop, client gone,
 * provider timeout after answer text).
 *
 * A cut step never receives the provider's final usage chunk, so it used to
 * be billed from a token estimate every time (prod 2026-11-29: four
 * "Upstream cost missing for cut-off step" rows, all user_cancelled). The
 * provider still records the request:
 * - OpenRouter: GET /api/v1/generation?id=<gen-id> reports the generation's
 *   `total_cost` (cancelled streams included). The stats appear a moment
 *   after the stream closes, so the lookup retries briefly (404 = not yet).
 * - NanoGPT: GET /api/v1/usage/requests/<id> reports the request's charge,
 *   cut streams included (prod 2026-12-27: 21 of 21 cut requests, accounted
 *   within a second of the stop).
 * - OpenUncensored, Venice and the flat-price providers: no per-request cost
 *   endpoint. The chat's own measured numbers price the step
 *   (loop/cut-off-prompt.ts).
 *
 * Only when the lookup cannot answer does the caller fall back to the
 * estimate, logging WHY (the `reason` below) as its own error class. Stats
 * that are not written yet get a second, longer lookup off the stop path, and
 * the step is charged once, after it.
 */

import "server-only";

import type { TextStreamPart, ToolSet } from "ai";
import { coreEnv } from "next-vibe/core/env";
import { isDatabaseClosing } from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import { z } from "zod";

import { agentEnv, resolveWalletProviderApiKey } from "../../../env";
import { ApiProvider } from "../../../models/models";
import {
  lookupNanoGptReceipt,
  NANO_GPT_UPSTREAM_REQUEST_ID,
  readNanoGptRequestId,
} from "../../provider-costs/nano-gpt-receipts";

const OPENROUTER_GENERATION_URL = "https://openrouter.ai/api/v1/generation";

/**
 * Waits before each lookup attempt. The first attempt runs right away; the
 * whole lookup stays under ~5 s so the stop finishes promptly.
 */
export const CUT_OFF_COST_RETRY_DELAYS_MS: readonly number[] = [
  0, 600, 1000, 1400, 2000,
];

/**
 * Waits of the late lookup that follows "stats-not-ready" off the stop path
 * (lateCutOffCostLookup): OpenRouter writes a cancelled generation's stats
 * once its upstream endpoint has stopped, which can take tens of seconds.
 * ~70 s in all; nothing waits on it.
 */
export const CUT_OFF_COST_LATE_RETRY_DELAYS_MS: readonly number[] = [
  5000, 10_000, 15_000, 40_000,
];

/** Sleep that ends early once the process closes its database, so the bill is still written. */
export async function sleepWhileOpen(ms: number): Promise<void> {
  const until = Date.now() + ms;
  while (!isDatabaseClosing()) {
    const rest = until - Date.now();
    if (rest <= 0) {
      return;
    }
    await new Promise<void>((resolve) => {
      setTimeout(resolve, Math.min(rest, 500));
    });
  }
}

/** OpenRouter generation ids ("gen-<digits>-<alnum>"). Bounded for logs/URLs. */
const OPENROUTER_GENERATION_ID = /^gen-[a-z0-9_-]{1,120}$/i;
const STREAM_RESPONSE_ID = /^[a-z0-9_.:-]{1,128}$/i;

const rawChunkIdSchema = z.object({ id: z.string() });

/** The generation id OpenRouter streams on every chat-completion chunk. */
export function readOpenRouterGenerationId(
  part: Extract<TextStreamPart<ToolSet>, { type: "raw" }>,
): string | null {
  const parsed = rawChunkIdSchema.safeParse(part.rawValue);
  return parsed.success && OPENROUTER_GENERATION_ID.test(parsed.data.id)
    ? parsed.data.id
    : null;
}

/** Completion id streamed on an OpenAI-compatible chunk (e.g. UncensoredAI/Venice). */
export function readRawStreamResponseId(
  part: Extract<TextStreamPart<ToolSet>, { type: "raw" }>,
): string | null {
  const parsed = rawChunkIdSchema.safeParse(part.rawValue);
  return parsed.success && STREAM_RESPONSE_ID.test(parsed.data.id)
    ? parsed.data.id
    : null;
}

const generationStatsSchema = z.object({
  data: z.object({
    total_cost: z.number().nonnegative(),
    provider_name: z.string().nullish(),
    native_tokens_prompt: z.number().nullish(),
    native_tokens_completion: z.number().nullish(),
    native_tokens_cached: z.number().nullish(),
    cancelled: z.boolean().nullish(),
  }),
});

const RECEIPT_PROVIDERS: ReadonlySet<ApiProvider> = new Set([
  ApiProvider.OPENROUTER,
  ApiProvider.NANO_GPT,
]);

type ReceiptRead =
  | {
      kind: "cost";
      costUsd: number;
      upstreamProvider: string | null;
      nativePromptTokens: number | null;
      nativeCompletionTokens: number | null;
      /** Prompt tokens the provider read from its cache. */
      nativeCachedTokens?: number | null;
      providerCancelled: boolean | null;
    }
  | {
      kind: "miss";
      failure: string;
      status: number | null;
      /** The provider knows no such request yet. */
      pending: boolean;
      /** Asking again cannot help. */
      final: boolean;
    };

type FetchImpl = (url: string, init?: RequestInit) => Promise<Response>;

async function readNanoGptCost(
  id: string,
  apiKey: string,
  fetchImpl: FetchImpl,
): Promise<ReceiptRead> {
  const receipt = await lookupNanoGptReceipt(id, { apiKey, fetchImpl });
  if (receipt.kind === "receipt") {
    return {
      kind: "cost",
      costUsd: receipt.usd,
      upstreamProvider: null,
      nativePromptTokens: null,
      nativeCompletionTokens: null,
      providerCancelled: null,
    };
  }
  const status =
    receipt.kind === "disabled"
      ? null
      : (receipt.lookupReceipt?.status ?? null);
  return {
    kind: "miss",
    failure: receipt.kind === "disabled" ? receipt.kind : receipt.reason,
    status,
    pending: status === 404,
    final: receipt.kind !== "retry",
  };
}

async function readOpenRouterCost(
  generationId: string,
  apiKey: string,
  fetchImpl: FetchImpl,
): Promise<ReceiptRead> {
  let status: number | null = null;
  const miss = (
    failure: string,
    pending = false,
    final = false,
  ): ReceiptRead => ({ kind: "miss", failure, status, pending, final });
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external OpenRouter generation-stats API
    const response = await fetchImpl(
      `${OPENROUTER_GENERATION_URL}?id=${encodeURIComponent(generationId)}`,
      {
        headers: {
          // eslint-disable-next-line i18next/no-literal-string
          Authorization: `Bearer ${apiKey}`,
        },
        signal: AbortSignal.timeout(3000),
      },
    );
    status = response.status;
    if (!response.ok) {
      void response.body?.cancel().catch(() => undefined);
      // Auth/permission errors will not heal within the deadline.
      return miss(
        `HTTP ${status}`,
        status === 404,
        status === 401 || status === 403,
      );
    }
    const parsed = generationStatsSchema.safeParse(await response.json());
    if (!parsed.success) {
      return miss("unexpected body");
    }
    const stats = parsed.data.data;
    return {
      kind: "cost",
      costUsd: stats.total_cost,
      upstreamProvider: stats.provider_name ?? null,
      nativePromptTokens: stats.native_tokens_prompt ?? null,
      nativeCompletionTokens: stats.native_tokens_completion ?? null,
      nativeCachedTokens: stats.native_tokens_cached ?? null,
      providerCancelled: stats.cancelled ?? null,
    };
  } catch (error) {
    return miss(
      status !== null
        ? "invalid generation response"
        : error instanceof Error && error.name === "TimeoutError"
          ? "request timed out"
          : "request failed before headers",
    );
  }
}

/** Why the cut step could not be priced from the provider's own record. */
export type CutOffCostUnavailableReason =
  /** The provider has no per-request usage/cost lookup (OpenUncensored, Venice, ...). */
  | "provider-has-no-cost-lookup"
  /** The step was cut before its first chunk carried a generation id. */
  | "no-generation-id"
  /** NanoGPT handed out its upstream's id, which its receipts do not know. */
  | "upstream-request-id"
  /** Live lookups are production-only (fixtures must stay ordinal-stable). */
  | "lookup-disabled-outside-production"
  | "no-api-key"
  /** Every attempt within the deadline answered 404 (stats not written yet). */
  | "stats-not-ready"
  /** Non-404 HTTP status, network error, or an unexpected body. */
  | "lookup-failed";

export type CutOffCostResult =
  | {
      kind: "reconciled";
      costUsd: number;
      generationId: string;
      upstreamProvider: string | null;
      nativePromptTokens: number | null;
      nativeCompletionTokens: number | null;
      /** Prompt tokens the provider read from its cache. */
      nativeCachedTokens?: number | null;
      providerCancelled: boolean | null;
      attempts: number;
      elapsedMs: number;
    }
  | {
      kind: "unavailable";
      reason: CutOffCostUnavailableReason;
      generationId: string | null;
      attempts: number;
      elapsedMs: number;
      /** Last bounded failure category. */
      lastFailure: string | null;
      /** One entry per attempt. Null means the request failed before headers. */
      responseStatuses: (number | null)[];
    };

/**
 * Look up the real cost of the cut-off request. Never throws.
 * `fetchImpl` / `sleep` / `production` are injectable for tests.
 */
export async function reconcileCutOffStepCost(params: {
  apiProvider: ApiProvider;
  generationId: string | null;
  fetchImpl?: FetchImpl;
  sleep?: (ms: number) => Promise<void>;
  production?: boolean;
  apiKey?: string | undefined;
  /** Waits before each attempt (default: the stop path's short schedule). */
  delaysMs?: readonly number[];
}): Promise<CutOffCostResult> {
  const startedAt = Date.now();
  const generationId = params.generationId;
  const responseStatuses: (number | null)[] = [];
  const unavailable = (
    reason: CutOffCostUnavailableReason,
    attempts = 0,
    lastFailure: string | null = null,
  ): CutOffCostResult => ({
    kind: "unavailable",
    reason,
    generationId,
    attempts,
    elapsedMs: Date.now() - startedAt,
    lastFailure,
    responseStatuses,
  });

  if (!RECEIPT_PROVIDERS.has(params.apiProvider)) {
    return unavailable("provider-has-no-cost-lookup");
  }
  const nanoGpt = params.apiProvider === ApiProvider.NANO_GPT;
  if (
    !generationId ||
    !(nanoGpt
      ? readNanoGptRequestId(generationId)
      : OPENROUTER_GENERATION_ID.test(generationId))
  ) {
    return unavailable("no-generation-id");
  }
  const production =
    params.production ?? coreEnv.NODE_ENV === Environment.PRODUCTION;
  if (!production) {
    return unavailable("lookup-disabled-outside-production");
  }
  const apiKey =
    "apiKey" in params
      ? params.apiKey
      : nanoGpt
        ? resolveWalletProviderApiKey("nanoGPT")
        : agentEnv.OPENROUTER_API_KEY;
  if (!apiKey) {
    return unavailable("no-api-key");
  }
  // oxlint-disable-next-line restricted/restricted-syntax -- external provider billing APIs
  const fetchImpl = params.fetchImpl ?? fetch;
  const sleep =
    params.sleep ??
    ((ms: number): Promise<void> =>
      new Promise((resolve) => {
        setTimeout(resolve, ms);
      }));

  let attempts = 0;
  let lastFailure: string | null = null;
  let onlyNotFound = true;
  for (const delay of params.delaysMs ?? CUT_OFF_COST_RETRY_DELAYS_MS) {
    if (delay > 0) {
      await sleep(delay);
    }
    attempts += 1;
    const read = await (nanoGpt ? readNanoGptCost : readOpenRouterCost)(
      generationId,
      apiKey,
      fetchImpl,
    );
    if (read.kind === "cost") {
      return {
        ...read,
        kind: "reconciled",
        generationId,
        attempts,
        elapsedMs: Date.now() - startedAt,
      };
    }
    responseStatuses.push(read.status);
    lastFailure = read.failure;
    onlyNotFound &&= read.pending;
    if (read.final) {
      break;
    }
  }
  return unavailable(
    lastFailure === NANO_GPT_UPSTREAM_REQUEST_ID
      ? "upstream-request-id"
      : onlyNotFound
        ? "stats-not-ready"
        : "lookup-failed",
    attempts,
    lastFailure,
  );
}
