/**
 * Provider generation attempt constants (client-safe, no server imports).
 */

/** How an attempt's HTTP exchange ended. */
export const PROVIDER_ATTEMPT_END_REASONS = [
  /** The answer finished: read to its end, or closed after its finish event. */
  "body",
  /** The consumer closed the body before its finish event (stop, client gone,
   *  superseded attempt, guard abort). A body closed after the finish event
   *  is "body" (closedBodyEnd). */
  "cancelled",
  /** Reading the body failed (socket reset, upstream cut). */
  "body-error",
  /** Non-2xx response. */
  "http-error",
] as const;
export type ProviderAttemptEndReason =
  (typeof PROVIDER_ATTEMPT_END_REASONS)[number];

export const PROVIDER_ATTEMPT_COST_SOURCES = [
  /** `usage.cost` streamed by the provider. */
  "stream-usage",
  /** Deferred GET /api/v1/generation?id= lookup. */
  "generation-lookup",
  /**
   * Catalog price of a request the provider bills without reporting a cost
   * (a Venice image edit refused for its prompt).
   */
  "catalog-price",
  /** `meta.usage.usd_spent` of a refused AI/ML API image call. */
  "provider-reported",
  /** NanoGPT fully refunds attempts that return malformed_tool_call. */
  "provider-refund",
  /**
   * Tokens we sent and streamed x the route tariff, for a call that ended
   * before the provider reported its cost (Venice chat stream cut or stopped).
   */
  "estimate",
  /**
   * NanoGPT request with no receipt, judged against the key's usage rollup
   * per model per UTC day (0 when the day total proves it unbilled).
   */
  "day-total",
] as const;
export type ProviderAttemptCostSource =
  (typeof PROVIDER_ATTEMPT_COST_SOURCES)[number];

export const PROVIDER_ATTEMPT_LOOKUP_STATES = [
  /** Waiting for the task (ledger check and, without a cost, a lookup). */
  "pending",
  /** Cost known (streamed or looked up), ledger checked. */
  "settled",
  /** Every lookup answered 404: OpenRouter never billed the generation. */
  "not-found",
  /** The provider sent no generation id: nothing to look up. */
  "no-id",
  /** Lookups kept failing (auth, network, unexpected body). */
  "failed",
  /** Outside production: no live lookups (fixture runs stay offline). */
  "lookup-disabled",
] as const;
export type ProviderAttemptLookupState =
  (typeof PROVIDER_ATTEMPT_LOOKUP_STATES)[number];

/**
 * A turn bills its steps once at its end, so a generation id can reach the
 * ledger long after its attempt ended. The task looks at a row only after
 * this delay; OpenRouter keeps generation stats far longer.
 */
export const PROVIDER_ATTEMPT_SETTLE_DELAY_MS = 2 * 60 * 60_000;

/** Random spread added to every scheduled lookup so rows do not bunch up. */
export const PROVIDER_ATTEMPT_JITTER_MS = 10 * 60_000;

/** Wait before the next lookup after a 404 / failure, by lookup attempt. */
export const PROVIDER_ATTEMPT_RETRY_DELAYS_MS: readonly number[] = [
  30 * 60_000,
  2 * 60 * 60_000,
  6 * 60 * 60_000,
  24 * 60 * 60_000,
];

/**
 * Rows handled per task run (every 10 min). Most rows already carry their
 * streamed cost and only need the ledger check; lookups are the few without
 * one. 50 per run (300/h) fell behind 280-430 attempts/h of chat and
 * embeddings on 12-08, so due rows waited past the 2 h delay and the hourly
 * drain check saw spend without its attempts (prod he2xT44SoB-uVypN).
 */
export const PROVIDER_ATTEMPT_BATCH_SIZE = 500;

/** Pause between two generation lookups of one run (staggered calls). */
export const PROVIDER_ATTEMPT_LOOKUP_GAP_MS = 250;
