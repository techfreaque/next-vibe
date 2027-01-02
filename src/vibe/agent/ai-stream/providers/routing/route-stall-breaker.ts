/**
 * Route stall breaker: fail a chat model over to its next route after the
 * current route's upstream STALLED.
 *
 * Trigger (evidence only, no timer of ours): the tool-call buffer saw the
 * upstream stop mid-response, i.e. an in-band "stream stalled" /
 * "upstream connection closed" error part, a response body that the
 * upstream terminated without any abort on our side, or EOF before the
 * terminal event (bufferToolCallDeltas `onUpstreamStall`). A single
 * busy/overloaded answer and our own aborts (user stop, client
 * disconnect) never count. Exceptions: an OpenUncensored key-check
 * throttle or empty-body front-proxy 503 on every SDK retry of a request, and
 * a busy answer on the busy retry, because that route served nothing for the
 * whole turn, an in-band upstream timeout part after the stream opened, and a
 * router's Terms of Service refusal before any output (see `kind`). NanoGPT
 * can also explicitly report that its tool-call assembly failed before any
 * answer or tool input. The current turn can recover on its existing retry.
 *
 * Effect: turn setup (model-credit-phase) skips the stalled route while the
 * model has another configured route, so the next turn runs on the next
 * cheapest route of the same model (GLM 5.3 Uncensored: OpenUncensored ->
 * NanoGPT). A hold for failures the turn recovers from by itself waits while
 * no other route keeps the margin. Each turn bills its own route, so ledger rows keep
 * the provider that actually served them. Nothing is aborted here: a
 * running stream still ends only on its own evidence.
 *
 * Re-admission: a stalled route stays skipped for ROUTE_STALL_HOLD_MS after
 * its LAST evidenced stall, then serves again as the first route (a new stall
 * re-opens the hold). A later answer of the route ends it earlier
 * (recordRouteAnswer). Process-local on purpose: each HA node learns from the
 * stalls its own requests saw.
 */

import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import {
  type HeldRoute,
  providerModelFamily,
} from "../../../availability/route-availability";

export { providerModelFamily };

/** How long a route with an evidenced stall is skipped by new turns. */
export const ROUTE_STALL_HOLD_MS = 15 * 60_000;
/** Cap for stepped hold backoff when consecutive re-probes stall immediately. */
export const MAX_ESCALATED_ROUTE_STALL_HOLD_MS = 60 * 60_000;

export interface RouteStallEvidence {
  /** Which stall signal the buffer saw. */
  readonly kind:
    | "interrupted"
    | "body-terminated"
    | "eof-before-finish"
    // OpenUncensored answered every SDK attempt of one request with its
    // "Too many requests with unrecognised API keys" throttle (orchestrator
    // 2026-12-06): the route could not serve the turn at all.
    | "keycheck-throttled"
    // Its front proxy answered every SDK attempt with an empty-body 503
    // (orchestrator 2026-12-06, fcEQJtMenMDBTMTI): no model host was reached.
    | "front-proxy-unavailable"
    // An in-band upstream timeout part ("Request timed out", 504) after the
    // stream opened (orchestrator 2026-12-06): the host stalled mid-turn.
    | "upstream-timeout"
    // NanoGPT closed the open request without settling it ("Billing status is
    // uncertain", mostly after 60 s without output): same stall, no charge
    // receipt (prod 2026-12-21, eight turns in a row on one route).
    | "billing-uncertain"
    // The busy retry of a busy attempt answered busy again (prod 2026-12-07
    // 22:34-22:49): the route served nothing for the whole request.
    | "busy-on-retry"
    // A busy attempt whose request the next route took.
    | "busy-failover"
    // The re-send of a malformed-tool-call attempt was malformed as well
    // (prod 2026-12-09 14:12): the host could not serve a usable call.
    | "malformed-on-retry"
    // NanoGPT explicitly failed its tool-call assembly before any answer or
    // tool input. Reasoning may already have reached the client.
    | "malformed-before-output"
    // The upstream explicitly exhausted its own source retries before output.
    | "upstream-empty-after-retries"
    // The router refused the request under its upstream's Terms of Service
    // before any output (OpenRouter 403 for every Anthropic/Google/OpenAI
    // request of our account since 2026-12-08): nothing was served or billed.
    | "provider-terms-refused"
    // The provider rejected our API key or account (401/403 without a
    // balance cause, compute.cheap): no request of the route can be served.
    | "key-refused"
    // A flat-rate plan route (Gab Plus, `quotaFirst`) answered an error
    // status other than a bad request: plan credits used up, its daily
    // request limit, an outage. Its plan cannot serve new turns for now.
    | "plan-route-refused"
    // An unretried explicit overload/rate-limit refusal for one model route
    // (NanoGPT 429 `model_overloaded` with Retry-After >= 60s or
    // `upstream_rate_limited` with no Retry-After): move multi-route models
    // onto their alternative route during the vendor-stated window.
    | "upstream-overloaded"
    // A 5xx answer or no answer at all (network failure) before any output
    // (AI/ML API, by status: no body shape known yet). Can be one request's,
    // so it holds the route for its requester first.
    | "provider-unavailable";
  readonly providerRequestId?: string | null;
  /**
   * Who sent the failed request (thread id, else user/lead). A failure of a
   * request-scoped kind only holds the route for this requester until a
   * second, different requester sees one in the window and the route answered
   * nobody in between (ROUTE_WIDE_STALL_KINDS hold for everyone at once). Every production
   * caller passes it (routeStallRequester); absent = unknown scope, held
   * route-wide as before.
   */
  readonly requester?: string;
  readonly attemptElapsedMs?: number;
  readonly lastEventAgeMs?: number | null;
  /** Optional vendor-stated hold duration (defaults to ROUTE_STALL_HOLD_MS). */
  readonly holdMs?: number;
}

interface RouteStallRecord {
  readonly stalledAt: number;
  readonly stalls: number;
  readonly holdMs: number;
  /** "route": every request skips it; "requester": only the one that failed. */
  readonly scope: "route" | "requester";
  readonly evidence: RouteStallEvidence;
}

declare global {
  // eslint-disable-next-line no-var
  var __vibeRouteStalls: Map<string, RouteStallRecord> | undefined;
}

const stalls: Map<string, RouteStallRecord> = (globalThis.__vibeRouteStalls ??=
  new Map<string, RouteStallRecord>());

function routeKey(apiProvider: string, providerModel: string): string {
  return `${apiProvider}\u0000${providerModel}`;
}

/**
 * Kinds that prove the ROUTE (not one request) cannot serve: the vendor said
 * the model is overloaded or rate limited, our plan/key was refused, or no
 * model host was reachable. Every other kind can come from one request (its
 * prompt, its shape, its size): prod 2026-12-14 19:41, two empty answers to
 * one thread's request held NanoGPT's GPT-6.1 Terra route for every user on
 * the node for 15 minutes while NanoGPT served other Terra requests.
 */
export const ROUTE_WIDE_STALL_KINDS: ReadonlySet<RouteStallEvidence["kind"]> =
  new Set<RouteStallEvidence["kind"]>([
    "upstream-overloaded",
    "plan-route-refused",
    "keycheck-throttled",
    "front-proxy-unavailable",
    "key-refused",
  ]);

/**
 * Kinds the failing turn gets over by itself: the same host is asked again and
 * then the next route takes the request (route-failover.ts). Their hold may
 * wait when skipping the route would cost more than the quoted price.
 */
const TURN_RECOVERED_STALL_KINDS: ReadonlySet<RouteStallEvidence["kind"]> =
  new Set<RouteStallEvidence["kind"]>([
    "malformed-on-retry",
    "malformed-before-output",
  ]);

/** Distinct requesters needed before a request-scoped kind holds the route. */
export const ROUTE_STALL_DISTINCT_REQUESTERS = 2;

interface RequesterStall {
  readonly at: number;
  readonly kind: RouteStallEvidence["kind"];
}

declare global {
  // eslint-disable-next-line no-var
  var __vibeRequesterStalls:
    | Map<string, Map<string, RequesterStall>>
    | undefined;
  // eslint-disable-next-line no-var
  var __vibeAnsweredRequestStarts: Map<string, number> | undefined;
  // eslint-disable-next-line no-var
  var __vibeRouteStallRequesters: WeakMap<EndpointLogger, string> | undefined;
}

/** Per route: requester -> its last request-scoped failure. */
const requesterStalls: Map<
  string,
  Map<string, RequesterStall>
> = (globalThis.__vibeRequesterStalls ??= new Map<
  string,
  Map<string, RequesterStall>
>());

/** Per route: start of the latest request it answered, whoever asked. */
const answeredRequestStarts: Map<string, number> =
  (globalThis.__vibeAnsweredRequestStarts ??= new Map<string, number>());

const requestersByLogger: WeakMap<EndpointLogger, string> =
  (globalThis.__vibeRouteStallRequesters ??= new WeakMap<
    EndpointLogger,
    string
  >());

/**
 * Bind the requester (thread id, else user/lead id) to the request's logger
 * when its provider is created, so provider-level stall evidence can name it.
 */
export function bindRouteStallRequester(
  logger: EndpointLogger,
  requester: string | undefined,
): void {
  if (requester) {
    requestersByLogger.set(logger, requester);
  }
}

/** The requester bound to this request's logger, if any. */
export function routeStallRequester(
  logger: EndpointLogger,
): string | undefined {
  return requestersByLogger.get(logger);
}

/** Requesters with a request-scoped failure on the route inside the window. */
function recentRequesters(
  key: string,
  now: number,
): Map<string, RequesterStall> {
  const byRequester =
    requesterStalls.get(key) ?? new Map<string, RequesterStall>();
  for (const [requester, { at }] of byRequester) {
    if (now - at >= ROUTE_STALL_HOLD_MS) {
      byRequester.delete(requester);
    }
  }
  if (byRequester.size === 0) {
    requesterStalls.delete(key);
  }
  return byRequester;
}

/**
 * Record an evidenced upstream stall on one provider route. A request-scoped
 * kind with a known requester holds the route for that requester only, until
 * ROUTE_STALL_DISTINCT_REQUESTERS different requesters failed on it inside
 * ROUTE_STALL_HOLD_MS without an answer to anybody in between: then it holds
 * for everyone. Without that condition two unrelated failures 5 minutes apart
 * moved every chat of a busy model to a host at 2.5 times its price.
 */
export function recordRouteStall(
  apiProvider: string,
  providerModel: string,
  evidence: RouteStallEvidence,
  now: number = Date.now(),
): RouteStallRecord {
  if (
    evidence.requester !== undefined &&
    !ROUTE_WIDE_STALL_KINDS.has(evidence.kind)
  ) {
    const key = routeKey(apiProvider, providerModel);
    const byRequester = recentRequesters(key, now);
    byRequester.set(evidence.requester, { at: now, kind: evidence.kind });
    requesterStalls.set(key, byRequester);
    const answeredStart = answeredRequestStarts.get(key) ?? -Infinity;
    const unanswered = [...byRequester.values()].filter(
      ({ at }) => at > answeredStart,
    ).length;
    if (unanswered < ROUTE_STALL_DISTINCT_REQUESTERS) {
      return {
        stalledAt: now,
        stalls: 0,
        holdMs: 0,
        scope: "requester",
        evidence,
      };
    }
  }
  return recordRouteWideStall(apiProvider, providerModel, evidence, now);
}

/**
 * The route completed an answer. A failure from before that request started
 * says nothing about the route any more: it ends the hold of this requester
 * and one for everyone that request-scoped failures opened. Other requesters
 * keep their own hold, because their request may be what fails.
 */
export function recordRouteAnswer(
  apiProvider: string,
  providerModel: string,
  requester: string | undefined,
  elapsedMs: number,
  now: number = Date.now(),
): void {
  const key = routeKey(apiProvider, providerModel);
  const startedAt = now - elapsedMs;
  answeredRequestStarts.set(
    key,
    Math.max(startedAt, answeredRequestStarts.get(key) ?? -Infinity),
  );
  const wide = stalls.get(key);
  if (
    wide &&
    !ROUTE_WIDE_STALL_KINDS.has(wide.evidence.kind) &&
    startedAt >= wide.stalledAt
  ) {
    stalls.delete(key);
  }
  if (requester === undefined) {
    return;
  }
  const byRequester = requesterStalls.get(key);
  const failedAt = byRequester?.get(requester)?.at;
  if (failedAt !== undefined && startedAt >= failedAt) {
    byRequester?.delete(requester);
  }
}

/**
 * The route sent output: it can be reached again, whoever saw it down before
 * this request started. Only "provider-unavailable" ends here: every other
 * kind needs a completed answer (recordRouteAnswer).
 */
export function recordRouteOutput(
  apiProvider: string,
  providerModel: string,
  elapsedMs: number,
  now: number = Date.now(),
): void {
  const key = routeKey(apiProvider, providerModel);
  const startedAt = now - elapsedMs;
  const wide = stalls.get(key);
  if (
    wide?.evidence.kind === "provider-unavailable" &&
    startedAt >= wide.stalledAt
  ) {
    stalls.delete(key);
  }
  const byRequester = requesterStalls.get(key);
  for (const [requester, { at, kind }] of byRequester ?? []) {
    if (kind === "provider-unavailable" && startedAt >= at) {
      byRequester?.delete(requester);
    }
  }
}

function recordRouteWideStall(
  apiProvider: string,
  providerModel: string,
  evidence: RouteStallEvidence,
  now: number = Date.now(),
): RouteStallRecord {
  const key = routeKey(apiProvider, providerModel);
  const previous = stalls.get(key);
  const requestedHoldMs =
    evidence.holdMs !== undefined && evidence.holdMs > 0
      ? evidence.holdMs
      : ROUTE_STALL_HOLD_MS;
  const elapsedSincePrevious = previous ? now - previous.stalledAt : Infinity;
  const repeatedOverload =
    evidence.kind === "upstream-overloaded" &&
    previous?.evidence.kind === "upstream-overloaded" &&
    elapsedSincePrevious < ROUTE_STALL_HOLD_MS;
  const failedReprobe =
    previous !== undefined &&
    previous.holdMs >= ROUTE_STALL_HOLD_MS &&
    elapsedSincePrevious >= previous.holdMs &&
    elapsedSincePrevious < previous.holdMs + ROUTE_STALL_HOLD_MS;
  const holdMs = Math.max(
    requestedHoldMs,
    previous === undefined ? 0 : previous.holdMs - elapsedSincePrevious,
    failedReprobe
      ? Math.min(previous.holdMs * 2, MAX_ESCALATED_ROUTE_STALL_HOLD_MS)
      : repeatedOverload
        ? ROUTE_STALL_HOLD_MS
        : 0,
  );
  const record: RouteStallRecord = {
    scope: "route",
    stalledAt: now,
    stalls:
      previous &&
      (elapsedSincePrevious < previous.holdMs ||
        repeatedOverload ||
        failedReprobe)
        ? previous.stalls + 1
        : 1,
    holdMs,
    evidence,
  };
  stalls.set(key, record);
  return record;
}

/**
 * Provider ACCOUNT hold: our own credential at one provider refuses every
 * request, whatever the model (prod 2026-12-08: NanoGPT 429
 * `api_key_usd_limit` "API key daily spend limit exceeded ... Resets at
 * midnight UTC" from 18:53 to 00:00 UTC, 73+ requests; NanoGPT 402
 * `insufficient_balance` at 17:13-17:15 when one turn's reservation exceeded
 * the prepaid float). Every route of that provider is skipped like a stalled
 * route until the hold ends: the spend cap until the provider's own reset,
 * a balance refusal for PROVIDER_BALANCE_REPROBE_MS (auto top-up refills the
 * float; the next request after the hold re-probes it).
 *
 * The provider wrapper that saw the refusal records the hold, logs it once
 * per window (`opened`) and answers held requests from the recorded refusal
 * without another upstream call. Downstream loggers (chat error part, stream
 * error, /v1, proxy) count a refusal as an outcome only while the hold is
 * recorded here, so the evidence gate is this module, never a text match.
 */
export type ProviderAccountHoldReason = "spend-cap" | "insufficient-balance";

/** How long a balance refusal holds the provider before the next re-probe. */
export const PROVIDER_BALANCE_REPROBE_MS = 2 * 60_000;
/** A hold re-opened inside this window continues the same logged episode. */
export const PROVIDER_HOLD_EPISODE_MS = 60 * 60_000;

export interface ProviderAccountHold {
  readonly reason: ProviderAccountHoldReason;
  readonly heldAt: number;
  readonly until: number;
  /** Start of the logged episode (one warn per provider per episode). */
  readonly episodeStartedAt: number;
  /** The refusal as the provider sent it, replayed to held requests. */
  readonly refusal: {
    readonly status: number;
    readonly statusText: string;
    readonly body: string;
    readonly contentType: string | null;
  };
}

declare global {
  // eslint-disable-next-line no-var
  var __vibeProviderAccountHolds: Map<string, ProviderAccountHold> | undefined;
}

const accountHolds: Map<string, ProviderAccountHold> =
  (globalThis.__vibeProviderAccountHolds ??= new Map<
    string,
    ProviderAccountHold
  >());

/**
 * Record a provider account refusal. `opened` is true when no episode of the
 * same reason was running: the caller logs that one at warn and alerts ops.
 */
export function recordProviderAccountHold(
  apiProvider: string,
  hold: {
    readonly reason: ProviderAccountHoldReason;
    readonly until: number;
    readonly refusal: ProviderAccountHold["refusal"];
  },
  now: number = Date.now(),
): { readonly hold: ProviderAccountHold; readonly opened: boolean } {
  const previous = accountHolds.get(apiProvider);
  const continues =
    previous !== undefined &&
    previous.reason === hold.reason &&
    now - Math.max(previous.until, previous.heldAt) < PROVIDER_HOLD_EPISODE_MS;
  const record: ProviderAccountHold = {
    reason: hold.reason,
    heldAt: now,
    // Never before now: a reset time already past still holds this request.
    until: Math.max(hold.until, now + 1_000),
    episodeStartedAt: continues ? previous.episodeStartedAt : now,
    refusal: hold.refusal,
  };
  accountHolds.set(apiProvider, record);
  return { hold: record, opened: !continues };
}

/** The provider's active account hold, if any. */
export function activeProviderAccountHold(
  apiProvider: string,
  now: number = Date.now(),
): ProviderAccountHold | undefined {
  const hold = accountHolds.get(apiProvider);
  // An ended hold stays stored so a refusal right after it continues the
  // same episode; it no longer holds requests.
  return hold && now < hold.until ? hold : undefined;
}

/** Active account holds, without the provider's raw refusal or account details. */
export function activeProviderAccountRouteHolds(
  now: number = Date.now(),
): HeldRoute[] {
  const holds: HeldRoute[] = [];
  for (const [apiProvider, hold] of accountHolds) {
    if (now < hold.until) {
      holds.push({ apiProvider, until: hold.until, code: hold.reason });
    }
  }
  return holds;
}

/** Whole seconds until the hold ends (Retry-After). */
export function providerAccountHoldRetryAfterSeconds(
  hold: Pick<ProviderAccountHold, "until">,
  now: number = Date.now(),
): number {
  return Math.max(1, Math.ceil((hold.until - now) / 1000));
}

/**
 * Provider MODEL-FAMILY hold: the provider refuses one model family for our
 * account while every other family keeps working (prod 2026-12-12 01:58 UTC:
 * NanoGPT 403 `account_temporarily_restricted` "Access to Claude (Anthropic)
 * is temporarily restricted for this account ... Current restriction ends at
 * 2026-12-13 00:33 UTC. Other model families are not affected"). Every route
 * of that provider whose provider model belongs to the family is skipped like
 * a stalled route until the provider's stated end; the model's next route
 * (Gab for Claude Sonnet 5.5) serves. Shared with the other processes and kept
 * across restarts (family-hold-state.ts): it lasts up to a day, and each new
 * process asked the provider again.
 */
export const providerFamilyHoldSchema = z.object({
  apiProvider: z.string(),
  /** Vendor prefix of the provider model ids ("anthropic"). */
  family: z.string(),
  /** The family as the provider named it ("Claude (Anthropic)"), if stated. */
  familyLabel: z.string().nullable(),
  heldAt: z.number(),
  until: z.number(),
  /** Set when the provider stated no end: `until` is only our next try. */
  endUnknown: z.boolean().optional(),
  /** Start of the logged episode (one log row per provider family episode). */
  episodeStartedAt: z.number(),
  /** Set when the hold covers this one model of the family only. */
  providerModel: z.string().optional(),
  /** Set when the provider refused this one hashed end user only. */
  endUserId: z.string().optional(),
  /** The refusal as the provider sent it, replayed to held requests. */
  refusal: z.object({
    status: z.number(),
    statusText: z.string(),
    body: z.string(),
    contentType: z.string().nullable(),
  }),
});
export type ProviderFamilyHold = Readonly<
  z.infer<typeof providerFamilyHoldSchema>
>;

/** A refusal without a stated end holds the family this long, then re-probes. */
export const PROVIDER_FAMILY_REPROBE_MS = ROUTE_STALL_HOLD_MS;

declare global {
  // eslint-disable-next-line no-var
  var __vibeProviderFamilyHolds: Map<string, ProviderFamilyHold> | undefined;
}

const familyHolds: Map<string, ProviderFamilyHold> =
  (globalThis.__vibeProviderFamilyHolds ??= new Map<
    string,
    ProviderFamilyHold
  >());

function familyKey(apiProvider: string, providerModel: string): string {
  return `${apiProvider}\u0000${providerModelFamily(providerModel)}`;
}

/** Key of a hold on one model of a family. Never equal to a family key. */
function familyModelKey(apiProvider: string, providerModel: string): string {
  return `${apiProvider}\u0000model\u0000${providerModel}`;
}

/** Key of a hold on one end user of a family. Never equal to a family key. */
function familyUserKey(
  apiProvider: string,
  providerModel: string,
  endUserId: string,
): string {
  return `${familyKey(apiProvider, providerModel)}\u0000user\u0000${endUserId}`;
}

/**
 * Record a model-family refusal seen on `providerModel`. `opened` is true when
 * no episode of the same family was running.
 *
 * `modelOnly` holds just the refused model. AI/ML API names the whole family
 * ("access to openai models is closed") but refuses single models: prod
 * 2026-12-26 it refused GPT-6.1 Terra at 08:35, 11:06 and 21:37 and served
 * GPT Image 2.6 of the same family at 10:03 and 22:06. A family hold took the
 * working image models down for 15 minutes after every refused chat request.
 *
 * `endUserId` is the hashed end user the refused request named. NanoGPT can
 * pause one end user or our whole account and documents no field that tells
 * them apart, so the refusal holds that user only. An account pause states the
 * same end to everyone (2026-12-12: 00:33 UTC on every refusal): the second
 * end user with the same stated end holds the family for all.
 */
export function recordProviderFamilyHold(
  apiProvider: string,
  providerModel: string,
  hold: {
    /** The end the provider stated, if any. */
    readonly until?: number;
    readonly familyLabel: string | null;
    readonly modelOnly?: boolean;
    readonly endUserId?: string;
    readonly refusal: ProviderAccountHold["refusal"];
  },
  now: number = Date.now(),
): { readonly hold: ProviderFamilyHold; readonly opened: boolean } {
  const family = providerModelFamily(providerModel);
  const pausedForOthers = [...familyHolds.values()].some(
    (other) =>
      other.apiProvider === apiProvider &&
      other.family === family &&
      other.endUserId !== undefined &&
      other.endUserId !== hold.endUserId &&
      other.until === hold.until,
  );
  const endUserId = pausedForOthers ? undefined : hold.endUserId;
  const key = hold.modelOnly
    ? familyModelKey(apiProvider, providerModel)
    : endUserId === undefined
      ? familyKey(apiProvider, providerModel)
      : familyUserKey(apiProvider, providerModel, endUserId);
  const previous = familyHolds.get(key);
  const continues =
    previous !== undefined &&
    now - Math.max(previous.until, previous.heldAt) < PROVIDER_HOLD_EPISODE_MS;
  const record: ProviderFamilyHold = {
    apiProvider,
    family,
    familyLabel: hold.familyLabel ?? previous?.familyLabel ?? null,
    heldAt: now,
    until: Math.max(
      hold.until ?? now + PROVIDER_FAMILY_REPROBE_MS,
      now + 1_000,
    ),
    ...(hold.until === undefined && { endUnknown: true }),
    episodeStartedAt: continues ? previous.episodeStartedAt : now,
    ...(hold.modelOnly && { providerModel }),
    ...(endUserId !== undefined && { endUserId }),
    refusal: hold.refusal,
  };
  for (const [heldKey, held] of familyHolds) {
    if (
      held.endUserId !== undefined &&
      now - held.until >= PROVIDER_HOLD_EPISODE_MS
    ) {
      familyHolds.delete(heldKey);
    }
  }
  familyHolds.set(key, record);
  return { hold: record, opened: !continues };
}

/** The active family hold covering this route (for this end user), if any. */
export function activeProviderFamilyHold(
  apiProvider: string,
  providerModel: string,
  now: number = Date.now(),
  endUserId?: string,
): ProviderFamilyHold | undefined {
  return [
    familyHolds.get(familyKey(apiProvider, providerModel)),
    familyHolds.get(familyModelKey(apiProvider, providerModel)),
    endUserId === undefined
      ? undefined
      : familyHolds.get(familyUserKey(apiProvider, providerModel, endUserId)),
  ].find((hold) => hold !== undefined && now < hold.until);
}

/** Every family hold whose logged episode still runs, by its key. */
export function providerFamilyHoldEntries(
  now: number = Date.now(),
): [string, ProviderFamilyHold][] {
  return [...familyHolds].filter(
    ([, hold]) => now - hold.until < PROVIDER_HOLD_EPISODE_MS,
  );
}

/** Take over a hold another process recorded, unless ours lasts longer. */
export function adoptProviderFamilyHold(
  key: string,
  hold: ProviderFamilyHold,
): void {
  const own = familyHolds.get(key);
  if (own === undefined || own.until < hold.until) {
    familyHolds.set(key, hold);
  }
}

/** Active family holds for everyone, without the provider's raw refusal or account details. */
export function activeProviderFamilyRouteHolds(
  now: number = Date.now(),
): HeldRoute[] {
  const holds: HeldRoute[] = [];
  for (const hold of familyHolds.values()) {
    if (now < hold.until && hold.endUserId === undefined) {
      holds.push({
        apiProvider: hold.apiProvider,
        ...(hold.providerModel !== undefined && {
          providerModel: hold.providerModel,
        }),
        family: hold.family,
        until: hold.until,
        code: "model-family-restricted",
      });
    }
  }
  return holds;
}

/**
 * A hold's end for user-facing text: "2026-12-13 00:33 UTC" (the provider's
 * own wording; unambiguous in every locale). Rounded up to the minute: a send
 * at the named time must not be refused again.
 */
export function formatFamilyHoldEnd(until: number): string {
  return `${new Date(Math.ceil(until / 60_000) * 60_000).toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

/**
 * The family name a user recognises: the provider's own label without the
 * vendor in parentheses ("Claude (Anthropic)" -> "Claude"), else `fallback`.
 */
export function familyHoldDisplayName(
  hold: ProviderFamilyHold,
  fallback: string,
): string {
  const label = hold.familyLabel?.replace(/\s*\([^)]*\)\s*$/, "").trim();
  return label ? label : fallback;
}

/**
 * Provider MODEL hold: the provider states that one model is down for
 * everyone (prod 2026-12-19 12:27 xq7hGOrXjdZjP-WY: NanoGPT 503
 * `tee_verification_unavailable` "this model is temporarily unavailable while
 * enclave measurements await independent verification" on
 * TEE/qwen3.8-27b-uncensored-fp8, three attempts and two Retry-After waits:
 * the user read an error after 65 s). One explicit signal holds that route:
 * a model with another route fails over at once, a model with no other route
 * is refused at once with the reason (never another model, Max 2026-12-18),
 * and the picker shows it unavailable (getEnvAvailability heldRoutes). The
 * first request after the hold ends probes the provider; a success clears
 * the hold, another refusal re-opens it. Process-local like the other holds.
 */
export interface ProviderModelHold {
  readonly apiProvider: string;
  readonly providerModel: string;
  /** The provider's error code ("tee_verification_unavailable"). */
  readonly code: string;
  readonly heldAt: number;
  readonly until: number;
  /** Start of the logged episode (one error row per route episode). */
  readonly episodeStartedAt: number;
  /** The refusal as the provider sent it, replayed to held requests. */
  readonly refusal: ProviderAccountHold["refusal"];
}

/** Hold without a usable Retry-After, and the floor/cap around one. */
export const PROVIDER_MODEL_REPROBE_MS = 5 * 60_000;
export const MIN_PROVIDER_MODEL_HOLD_MS = 60_000;

declare global {
  // eslint-disable-next-line no-var
  var __vibeProviderModelHolds: Map<string, ProviderModelHold> | undefined;
}

const modelHolds: Map<string, ProviderModelHold> =
  (globalThis.__vibeProviderModelHolds ??= new Map<
    string,
    ProviderModelHold
  >());

/**
 * How long a model-down refusal holds the route: the provider's Retry-After
 * (at least a minute, so held requests are not re-sent at once), else the
 * re-probe window; never longer than the stall hold.
 */
export function providerModelHoldMs(retryAfterMs: number): number {
  return Number.isFinite(retryAfterMs) && retryAfterMs > 0
    ? Math.min(
        Math.max(retryAfterMs, MIN_PROVIDER_MODEL_HOLD_MS),
        ROUTE_STALL_HOLD_MS,
      )
    : PROVIDER_MODEL_REPROBE_MS;
}

/**
 * Record a model-down refusal for one route. `opened` is true when no episode
 * of this route was running: the caller logs that one as the error.
 */
export function recordProviderModelHold(
  apiProvider: string,
  providerModel: string,
  hold: {
    readonly code: string;
    readonly holdMs: number;
    readonly refusal: ProviderAccountHold["refusal"];
  },
  now: number = Date.now(),
): { readonly hold: ProviderModelHold; readonly opened: boolean } {
  const key = routeKey(apiProvider, providerModel);
  const previous = modelHolds.get(key);
  const continues =
    previous !== undefined &&
    now - Math.max(previous.until, previous.heldAt) < PROVIDER_HOLD_EPISODE_MS;
  const record: ProviderModelHold = {
    apiProvider,
    providerModel,
    code: hold.code,
    heldAt: now,
    until: now + Math.max(hold.holdMs, 1_000),
    episodeStartedAt: continues ? previous.episodeStartedAt : now,
    refusal: hold.refusal,
  };
  modelHolds.set(key, record);
  return { hold: record, opened: !continues };
}

/** The active model hold on this route, if any. */
export function activeProviderModelHold(
  apiProvider: string,
  providerModel: string,
  now: number = Date.now(),
): ProviderModelHold | undefined {
  const hold = modelHolds.get(routeKey(apiProvider, providerModel));
  return hold && now < hold.until ? hold : undefined;
}

/**
 * The route answered: forget its model hold (the probe after the hold, or a
 * request that raced it). Returns the hold that ended, for the log row.
 */
export function clearProviderModelHold(
  apiProvider: string,
  providerModel: string,
): ProviderModelHold | undefined {
  const key = routeKey(apiProvider, providerModel);
  const hold = modelHolds.get(key);
  modelHolds.delete(key);
  return hold;
}

/** Every route held right now (the picker's availability). */
export function activeProviderModelHolds(
  now: number = Date.now(),
): ProviderModelHold[] {
  return [...modelHolds.values()].filter((hold) => now < hold.until);
}

/** True while the route's last evidenced stall is inside the hold. */
export function isRouteStalled(
  route: { readonly apiProvider: string; readonly providerModel: string },
  now: number = Date.now(),
  /** The asking requester also skips routes only IT saw fail. */
  requester?: string,
): boolean {
  if (
    activeProviderAccountHold(route.apiProvider, now) ||
    activeProviderFamilyHold(route.apiProvider, route.providerModel, now) ||
    activeProviderModelHold(route.apiProvider, route.providerModel, now)
  ) {
    return true;
  }
  const key = routeKey(route.apiProvider, route.providerModel);
  if (requester !== undefined && recentRequesters(key, now).has(requester)) {
    return true;
  }
  const record = stalls.get(key);
  if (!record) {
    return false;
  }
  if (now - record.stalledAt >= record.holdMs) {
    const retainMs =
      record.holdMs >= ROUTE_STALL_HOLD_MS
        ? record.holdMs + ROUTE_STALL_HOLD_MS
        : ROUTE_STALL_HOLD_MS;
    if (now - record.stalledAt >= retainMs) {
      stalls.delete(key);
    }
    return false;
  }
  return true;
}

/** A held route whose every failure the turn recovers from by itself. */
export function isHeldOnlyByRecoveredFailures(
  route: { readonly apiProvider: string; readonly providerModel: string },
  now: number = Date.now(),
  requester?: string,
): boolean {
  if (
    !isRouteStalled(route, now, requester) ||
    activeProviderAccountHold(route.apiProvider, now) ||
    activeProviderFamilyHold(route.apiProvider, route.providerModel, now) ||
    activeProviderModelHold(route.apiProvider, route.providerModel, now)
  ) {
    return false;
  }
  const key = routeKey(route.apiProvider, route.providerModel);
  const own =
    requester === undefined
      ? undefined
      : recentRequesters(key, now).get(requester);
  const record = stalls.get(key);
  const wide =
    record && now - record.stalledAt < record.holdMs
      ? record.evidence
      : undefined;
  return [own, wide].every(
    (failure) => !failure || TURN_RECOVERED_STALL_KINDS.has(failure.kind),
  );
}

/**
 * Recent `empty_response` request shapes per provider: a second empty_response
 * for the same shape stops identical retries and triggers immediate route
 * failover (NanoGPT vendor evidence 2026-12-14, req_6c25ccb7).
 */
const MAX_EMPTY_RESPONSE_SHAPES = 500;

declare global {
  // eslint-disable-next-line no-var
  var __vibeEmptyResponseShapes: Map<string, number> | undefined;
}

const emptyResponseShapes: Map<string, number> =
  (globalThis.__vibeEmptyResponseShapes ??= new Map<string, number>());

function emptyResponseShapeMapKey(
  apiProvider: string,
  shapeKey: string,
): string {
  return `${apiProvider}\u0000${shapeKey}`;
}

/**
 * Record an upstream `empty_response` for one request shape. Returns `true`
 * when the same shape already returned `empty_response` inside the hold window.
 */
export function recordEmptyResponseShape(
  apiProvider: string,
  shapeKey: string,
  now: number = Date.now(),
): boolean {
  const key = emptyResponseShapeMapKey(apiProvider, shapeKey);
  const previous = emptyResponseShapes.get(key);
  const repeated =
    previous !== undefined && now - previous < ROUTE_STALL_HOLD_MS;
  emptyResponseShapes.set(key, now);
  if (emptyResponseShapes.size > MAX_EMPTY_RESPONSE_SHAPES) {
    for (const [entryKey, seenAt] of emptyResponseShapes) {
      if (now - seenAt >= ROUTE_STALL_HOLD_MS) {
        emptyResponseShapes.delete(entryKey);
      }
    }
    while (emptyResponseShapes.size > MAX_EMPTY_RESPONSE_SHAPES) {
      const oldest = emptyResponseShapes.keys().next().value;
      if (oldest === undefined) {
        break;
      }
      emptyResponseShapes.delete(oldest);
    }
  }
  return repeated;
}

/** Forget a recorded `empty_response` shape once that shape succeeds. */
export function clearEmptyResponseShape(
  apiProvider: string,
  shapeKey: string,
): void {
  emptyResponseShapes.delete(emptyResponseShapeMapKey(apiProvider, shapeKey));
}

/** True when any `empty_response` shape is currently tracked. */
export function hasRecordedEmptyResponseShapes(): boolean {
  return emptyResponseShapes.size > 0;
}

/** Test helper: forget every recorded stall. */
export function clearRouteStalls(): void {
  stalls.clear();
  requesterStalls.clear();
  answeredRequestStarts.clear();
  accountHolds.clear();
  familyHolds.clear();
  modelHolds.clear();
  emptyResponseShapes.clear();
}
