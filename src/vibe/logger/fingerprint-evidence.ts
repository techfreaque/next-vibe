import { createHash } from "node:crypto";

import { isCompactionNoticeChannel } from "../agent/ai-stream/compaction/compaction-notice";
import {
  explicitUpstreamHttpStatus,
  isProviderTermsRefusalText,
  providerErrorTranslationKey,
  upstreamHttpFailureClass,
} from "../agent/ai-stream/repository/errors/provider-error-key";
import { isIncognitoPageContactChannel } from "../agent/ai-stream/stream/incognito-page-contact";
import {
  CORTEX_EDIT_ALIAS,
  CORTEX_READ_ALIAS,
} from "../agent/cortex/constants";
import { IMAGE_GEN_ALIAS } from "../agent/media/image-generation/constants";
import {
  FETCH_URL_ALIAS,
  FETCH_URL_SHORT_ALIAS,
} from "../agent/tools/fetch-url-content/constants";
import {
  RUN_CODE_ALIAS,
  RUN_CODE_KEBAB_ALIAS,
} from "../agent/tools/run-code/constants";
import { EXECUTE_TOOL_ALIAS } from "../execute-tool/constants";
import { endpointWsChannelTemplate } from "../realtime/core/channel";
import { classifyHubWsFailure } from "../realtime/core/hub-ws-failure";
import {
  BRAVE_IOS_READER_INJECTOR,
  browserExtensionFailureKind,
  isForeignErrorSource,
  X_IOS_CONFIG_INJECTOR,
} from "./error-source";
import {
  type FingerprintField,
  fingerprintField,
  fingerprintFields,
  normalizeEndpointTemplate,
} from "./fingerprint-identity";
import {
  HOST_CPU_STEAL_VENDOR_WARNING,
  isHostCpuStealVendorWarning,
} from "./host-cpu-steal";
import type { ErrorLogLevel, LoggerMetadata } from "./types";

function canonicalSlowCause(cause: FingerprintField): FingerprintField {
  if (cause === FETCH_URL_ALIAS) {
    return FETCH_URL_SHORT_ALIAS;
  }
  if (cause === RUN_CODE_KEBAB_ALIAS) {
    return RUN_CODE_ALIAS;
  }
  return cause;
}

// "<path>/<METHOD>" (per endpoint) or "<METHOD> request" (network loss,
// one class across endpoints since 2026-11-30).
const BROWSER_TRANSPORT =
  /^\[client\] Endpoint transport failed: (?:[\w./[\]-]+\/(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)|(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS) request)$/;
const BROWSER_CALL_FAILED =
  /^\[client\] Endpoint call failed: [\w./[\]-]+\/(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)$/;
const NON_JSON_RESPONSE = "[client] callApi: non-JSON response";
const EDGE_INCOMPLETE_RESPONSE =
  /^\[client\] Caddy incomplete response \(([a-z ]+)\)$/;
const EDGE_RELAY_WRITER_CLOSED = "[client] Caddy relay response writer closed";
const EDGE_PUBLIC_WRITER_CLOSED =
  "[client] Caddy public response writer closed";
const EDGE_READINESS_HOST_CPU_STEAL =
  "[client] HA app readiness: renderer paused by host CPU steal";
const RESOURCE_LOAD_PREFIX = "[client] Resource failed to load: ";
const DOM_GUARD_PREFIX = "[client] [dom-guard] ";
const CHAT_ERROR_BUBBLE = "[client] Chat: Error message bubble shown to user";
const SKILL_LOOKUP_REFUSAL = "Skill lookup found no skill visible to this user";
const SCRAPER_FAILURE = "Fetch URL error";
const SCRAPER_SITE_REFUSAL = "[Fetch URL] Site returned a refusal";
const OPENROUTER_IMAGE_FAILURE = "[OpenRouter Image] API error";
const OPENROUTER_IMAGE_REFUSAL = "[OpenRouter Image] Request refused";
const OPENROUTER_VIDEO_SUBMIT_FAILURE = "[OpenRouter Video] Submit failed";
const AIMLAPI_CHAT_MODEL_RESTRICTION =
  "[AI/ML API] Provider refused a model for our account";
const AIMLAPI_ACCOUNT_RESTRICTIONS = new Set([
  AIMLAPI_CHAT_MODEL_RESTRICTION,
  "[AIMLAPI Images] Provider restricted image requests for the account",
  "[AIMLAPI Video] Provider restricted video requests for the account",
]);
/**
 * AI/ML API image failures carry `failureClass` (overloaded, no image output,
 * HTTP status, ...). Prompt length, size, reference flag and request ids vary
 * per request: one Seedream HTTP 529 burst split into 4 groups and one
 * end-user block into 16 (prod 2026-12-14). Group by model, status and class;
 * the stored sample keeps the request detail.
 */
const AIMLAPI_IMAGE_FAILURES = new Set([
  "[AIMLAPI Images] API error",
  "[AIMLAPI Images] No image URL in response",
  "[AIMLAPI Images] Request failed",
  "[AIMLAPI Images] Reference image could not be read",
]);
/**
 * Supplier blank-image failures: requested ratio, configured size and job ids
 * split one Venice qwen-edit failure into a group per size (prod 2026-12-14).
 */
/**
 * Plan quota route state: one group per provider and state. Credit amounts
 * and the pace limit move with every reading (675 -> 681 split one Gab
 * "exhausted" state into five groups, prod 2026-12-14/15).
 */
const QUOTA_ROUTE_STATE_CHANGED =
  "[Quota routes] Plan quota route state changed";
/**
 * run_code stopped by a limit or the caller: one group per stop kind. Peak
 * memory (3-digit MB), CPU seconds and wall time vary per run; they split one
 * wall-limit class into a group per run (prod 2026-12-15: five rows within
 * 25 min, peakMemoryMb 205-231). The stored sample keeps the measurements.
 */
const RUN_CODE_STOPPED = "[RunCode] Run stopped";
const RUN_CODE_SANDBOX_GAP = "[RunCode] The sandbox lacks what a script needed";
const ANSWER_MISSING_FILE =
  "[AI Stream] Answer links to a file that does not exist";
const VENICE_VIDEO_RETRIEVE_FAILURE = "[Venice Video] Retrieve failed";
/**
 * Compacting progress and output-budget warnings: one group per model,
 * provider, serving model (and summaryKind for progress). Locale, incognito
 * flag, thread id and streaming counters vary per run and split the same
 * model/provider into 10 groups on prod (2026-12-22: vUwj/73UV/6PYK/ItXt/
 * q7vi/ICzr/Jpl6 and uDK3/NgE9/W7eO). The stored sample keeps all timings.
 */
const COMPACTING_SUMMARIZER_RUNNING = "[Compacting] Summarizer still running";
const COMPACTING_OUTPUT_BUDGET =
  "[Compacting] Summary reached its output budget";
const MID_STREAM_COMPACTING_FAILED =
  "[MidStreamCompacting] Summary failed - continuing with the original context";
const TASK_BUDGET_BREACH = "[TaskWatchdog] budget: ";
const TASK_DURATION_BREACH = "[TaskWatchdog] timeout: ";
export const DAILY_TASK_MISSED = "Daily scheduled task did not complete";
const IMAGE_ALL_BLACK =
  "[ImageGen] Provider returned an all-black image - not billed";
/**
 * Same-model image route failover: one group per model, failed route, next
 * route and outcome; the provider's text (job ids, timings) stays in the row.
 */
const IMAGE_ROUTE_FAILOVER =
  "[ImageGen] Provider route failed - same model retried on the next route";
const TOOL_PERMISSION_REFUSAL =
  "[RouteExecute] execute-tool denied by permission cascade";
/** provider-block.ts: `Email delivery blocked by ${provider}`. */
const MAIL_DELIVERY_POLICY_BLOCK = "Email delivery blocked by ";
const MICROPHONE_UNAVAILABLE = "[client] STT: Microphone stream unavailable";
const GUEST_LEAD_ATTRIBUTION_REPORT = "Guest attribution failed in middleware";
const GUEST_LEAD_DEADLINE_REPORTS = new Set([
  "Anonymous lead creation failed in middleware",
  "Anonymous lead lookup failed in middleware",
  "Anonymous lead lookup failed in middleware, request served with the lead it already had",
  GUEST_LEAD_ATTRIBUTION_REPORT,
]);
const GUEST_LEAD_DB_DEADLINE = "Guest lead database deadline exceeded";
const GUEST_LEAD_STATEMENT_TIMEOUT_CODE = "57014";
const GUEST_GEO_LOOKUP_LATE =
  "Guest geo lookup did not finish before lead provisioning";
/**
 * The proxy's reports that the renderer process itself could not be reached.
 * Path, timing and the recent-request summary vary per request: one renderer
 * restart (S2 2026-12-08 06:20) split into 51 rows per message. Group by the
 * message and the transport error; the stored sample keeps the request.
 */
const PROXY_RENDERER_UNREACHABLE = new Set([
  "[Proxy] Next.js went down before crash",
  "[Proxy] Renderer connection refused after serving requests",
  "[Proxy] Server not ready, retrying",
  "[Proxy] Server unreachable",
  "[Proxy] Upstream unavailable for a non-retriable request",
  "[Proxy] Upstream response failed mid-body",
]);
const UPSTREAM_HTTP_FAILURE = "[Proxy] Upstream returned an HTTP failure";
export const INVALID_MODEL_TOOL_ARGS =
  "[AI Stream] Invalid model tool arguments";
/** Every failed AI tool call (agent/ai-stream/repository/tools/tool-failure-log.ts). */
export const TOOL_CALL_FAILED = "[AI Tool] Tool call failed";
const TOOL_CALLS_JSON_FAILURE = "Failed to parse tool calls JSON";
const TOOL_MARKUP_UNPARSED = /^\[[\w. -]+\] Tool-call markup did not parse$/;
const SCRAPER_RECOVERIES = new Set([
  "Fetch URL recovered via scraper request mode",
  "Fetch URL recovered via scraper browser mode",
]);
const CLIENT_UNCAUGHT_PREFIX = "[client] Uncaught error";
const CLIENT_REJECTION_PREFIX = "[client] Unhandled promise rejection";
const HUB_WS_ERROR = "[KeyedRemoteSignal] hub WS error";
const WS_UPGRADE_FAILED = "[WS] Authenticated upgrade failed";
const WS_IDENTITY_MISSING =
  "[WS] Rejected upgrade - no lead id (cookie or query)";
const NANO_GPT_API_ERROR = "[NanoGPT] API Error";
const NANO_GPT_WIRE_BUSY = "[NanoGPT] Upstream reported busy mid-stream";
const NANO_GPT_WIRE_MALFORMED =
  "[NanoGPT] Upstream reported a malformed tool call";
const NANO_GPT_WIRE_ERROR_FINISH =
  "[NanoGPT] Upstream ended the stream with an error finish";
const PROVIDER_ERROR_PART = "[AI Stream] Provider emitted error part";
const OPENUNCENSORED_API_ERROR = "[OpenUncensored] API Error";
const AIML_API_ERROR = "[AI/ML API] API Error";
const PROVIDER_API_ERROR = /^\[[\w. /-]+\] API Error$/;

/** The `code` an OpenAI-style error body names (`{"error":{"code":"..."}}`). */
function bodyErrorCode(body: LoggerMetadata): string | undefined {
  if (typeof body !== "string") {
    return undefined;
  }
  return /"code"\s*:\s*"([\w.-]{1,64})"/.exec(body)?.[1];
}
const PROVIDER_ERROR_PARTS = new Set([
  PROVIDER_ERROR_PART,
  "[AI Stream] Provider emitted transient error part",
]);
const PROVIDER_ERROR_FINISH =
  "[AI Stream] Provider returned finishReason=error";
const PROVIDER_CONTENT_FILTER = "[AI Stream] Provider content filter triggered";
const CHAT_PARENT_REPORTS = new Set([
  "createUserMessage: parent not committed (interrupted stream?), using last committed message",
  "createTextMessage: parent not found, using last committed message",
  "createTextMessage: parent committed during the write",
  "createToolMessage: parent not found, using last committed message",
]);
const PROXY_BODY_READ_FAILURE = "[Proxy] Failed to read request body";
const UPSTREAM_BODY_READ_FAILURE =
  /^\[(OpenUncensored|OpenRouter|NanoGPT|Uncensored AI)\] Upstream response body read failed$/;
const UPSTREAM_INTERRUPTED =
  /^\[(OpenUncensored|OpenRouter|NanoGPT|Uncensored AI)\] Upstream reported an interrupted stream$/;
const UPSTREAM_STREAM_ATTEMPT_FAILURE =
  /^\[[\w. -]+\] Upstream (?:response body read failed|reported an interrupted stream|reported busy mid-stream|reported a malformed tool call|reported an empty response after its retries|returned no answer to tool results|rejected the route's context window|stream ended before the completion event)$/;
const UPSTREAM_RETRY_OPEN_FAILURE =
  /^\[[\w. -]+\] Mid-stream retry could not start$/;
const OPENUNCENSORED_BUSY =
  "[OpenUncensored] Upstream reported busy mid-stream";
const OPENUNCENSORED_INTERRUPTED =
  "[OpenUncensored] Upstream reported an interrupted stream";
const TURN_WITHOUT_ANSWER = "[AI Stream] Turn ended without answer text";
const ROUTE_WITHOUT_ANSWER =
  "[AI Stream] Route ended the turn without an answer";
const CHAT_DELETE_CACHE_MISS =
  "[client] Delete message: not found, removing from local cache";
const TTS_PLAYBACK_ERRORS =
  /^\[client\] (?:\[TTS-PLAY\] Audio chunk playback error|TTS: Chunk \d+ playback error|TTS: Failed to play chunk(?: \d+)?)$/;
const REDIS_WARMUP = "[Proxy] Redis warm-up step held the event loop";
const VIDEO_TERMINAL_FAILURE = "[OpenRouter Video] Job terminal failure";
const WS_SUBSCRIBE_DENIED =
  "[WS] Subscribe denied - socket identity may not join channel";
const WS_CHANNEL_FAILURES = new Set([
  "[client] [WS Client] Replay gap has no recovery handler",
  "[client] [WS Client] Resync handler threw",
  "[client] [WS Client] Event handler threw",
  "[WS] Replay read failed - client will refetch",
  "[WS] Upgrade channel denied",
]);
const IMAGE_NOT_FOUND = "[ViewImage] Image not found or fetch failed";
const STREAM_NETWORK_FAILURE = "[client] Stream request network error";
const STREAM_REQUEST_FAILURES = new Set([
  "[client] Stream request got a non-API response",
  "[client] Stream request rejected by server",
]);
const STREAM_ROLLBACKS = new Set([
  "[client] Stream failed - reverting optimistic new thread",
  "[client] Stream failed - reverted navigation store to pre-send state",
  "[client] Stream failed after the active thread changed",
]);
const STREAM_UPLOAD_BLOCKED =
  "[client] Stream request blocked: upload too large";
const REMOTE_INLINE_TIMEOUT =
  "[RouteExecute] Remote inline wait timed out — auto-upgrading to wakeUp";
const WS_IDLE_CLOSES = new Set([
  "[WS] Closed idle socket - client stopped answering pings",
  "[WS] Socket closed after inactivity without a close reason",
]);
const PROTECTED_CONTEXT_OVERFLOW =
  "[Truncation] Protected messages still exceed the context window";
const PROMPT_CONTEXT_REFUSAL =
  "[AI Stream] Refused before the provider call: prompt exceeds the model's context window";
const SLOW_TURN_PHASE = "[AI Stream] Slow turn phase";
const SLOW_UPSTREAM_WAIT = /^\[AI Stream\] Slow upstream wait: ([\w-]+)$/;

/**
 * NanoGPT and OpenUncensored send early header/keep-alive frames. The first
 * byte, headers and first output can measure the same upstream wait. Keep a
 * pause mid-answer and time spent generating as separate warning classes.
 */
function slowProviderWait(phase: string): string {
  switch (phase) {
    case "provider-first-byte":
    case "provider-response-headers":
    case "provider-first-output":
      return "first-output";
    case "provider-body-read":
    case "provider-output-gap":
      return "pause-mid-answer";
    default:
      return phase;
  }
}
const STREAM_ERROR = "Stream error";
const MODELSLAB_RETRY_EXHAUSTED =
  "[ModelsLab Image] Generation failed after retry";
const STT_UPSTREAM_ERROR = "[STT] Transcription API error";
const INDEXED_DB_FAILURE =
  /^\[client\] \[storage\] indexedDB\.(?:get|set|remove|migrate) failed$/;
const WEB_STORAGE_FAILURE =
  /^\[client\] \[storage\] (?:localStorage|sessionStorage|cookie)\.(?:get|set|remove|list|parse|open|migrate) failed$/;
const OPENUNCENSORED_ATTEMPT_ESTIMATE =
  "[OpenUncensored] Chat attempt billed from estimated usage or tariff";
const OPENUNCENSORED_STEP_ESTIMATES = new Set([
  "[AI Stream] OpenUncensored host tariff unavailable - billing listed route",
  "[AI Stream] OpenUncensored token usage incomplete - billing estimated usage",
]);
const UPSTREAM_STEP_ESTIMATE =
  "[AI Stream] Upstream cost missing for step - billing fallback price";
const NOWPAYMENTS_SIGNATURE_FAILURE =
  "NOWPayments webhook signature verification failed";
const PAYMENT_REVERSAL_UNRECOVERED =
  "Payment reversal left credits unrecovered and needs manual review";
/**
 * Protective refund retries: one group per case (balance waits) or payment (Whop non-ok) and message kind. The
 * resume task retries every few minutes; request id, node, Whop's request id
 * and the derived outcome label vary per attempt and must stay samples (prod
 * 2026-12-18: case c970e848 opened 4 new groups per retry round).
 */
const PROTECTIVE_REFUND_WHOP_NON_OK = "Protective refund Whop mutation non-ok";
const PROTECTIVE_REFUND_BALANCE_WAITS = new Set([
  "Protective refund still waiting for provider balance (not_enough_balance)",
  "Protective refund waiting for provider balance: Whop not_enough_balance, case stays open and retries",
]);
const REMOTE_MEDIA_LOAD_FAILED =
  /^\[Describe(?:Image|Video|Audio)\] Remote media could not be loaded$/;
const INLINE_MEDIA_VISION_FAILED =
  /^\[Describe(?:Video|Audio)\] Vision model failed$/;
const MEDIA_VISION_FAILED =
  /^\[Describe(?:Image|Video|Audio)\](?: Frames)? Vision model failed$/;
const OPENROUTER_VIDEO_REFUSAL_COST_UNVERIFIED =
  "[OpenRouter Video] Refusal cost could not be verified";
const VIDEO_GEN_START_IMAGE_REQUIRED =
  "[VideoGen] Model requires a start image";
const UNCENSORED_AI_INTERRUPTED_FLAT_ESTIMATE =
  "[AI Stream] UncensoredAI interrupted stream did not report cost - billing flat estimate";
const CONTEXT_OVERFLOW_BREAKDOWN =
  "[AI Stream] Context overflow: prompt size breakdown";
const UNCENSORED_ROUTE_FILTER =
  "[Route failover] Provider filtered an uncensored route";
const ROUTE_REPEATED_EMPTY =
  "[Route failover] Provider returned repeated empty responses";
const ROUTE_EMPTY_WITHOUT_ALTERNATE =
  "[Route failover] Provider returned an empty response with no eligible replacement";
const ROUTE_FAILOVER_REPORTS = new Set([
  "[Route failover] Provider overloaded on route",
  "[Route failover] Provider paused the model family",
  ROUTE_REPEATED_EMPTY,
  ROUTE_EMPTY_WITHOUT_ALTERNATE,
  "[Route failover] Replacement provider returned no answer",
  "[Route failover] Provider account balance too low",
  UNCENSORED_ROUTE_FILTER,
]);
const WS_VISITOR_NETWORK_OUTAGE =
  "[client] [WS Client] Outage on the visitor's network while our edge served others";
const WS_DROPS = new Set([
  "[client] [WS Client] Connection lost",
  "[client] [WS Client] Connection did not recover by the outage deadline",
  WS_VISITOR_NETWORK_OUTAGE,
  "[client] [WS Client] Connection was still down when the page left",
  "[client] [WS Client] Reconnected socket did not restore subscriptions",
  "[client] [WS Client] Reconnected after disconnect",
  "[client] [WS Client] Reconnected after server restart",
]);
const CHUNK_REPORTS = new Set([
  "[client] [chunk] Load failed while a reload is pending",
  "[client] [chunk] Load failed during the reload guard window",
  "[client] [chunk] Load still failing after an automatic reload",
  "[client] [chunk] Load failed, reloading once",
  "[client] [chunk] Load failed and no reload guard is available",
  "[client] [chunk] Page started after reload",
  "[client] [chunk] Page started on a later navigation",
  "[client] [chunk] Load failed, recovered by reload",
  "[client] [chunk] Load failed, page started on a later navigation",
  "[client] [chunk] Load failed, reload outcome not observed",
  "[client] [chunk] Load failed, page left before the reload",
]);
const CRON_PROFILE_STALL =
  "[EventLoop] Stall profiled in a window with cron bookkeeping";
const EVENT_LOOP_REPORTS = new Set([
  CRON_PROFILE_STALL,
  "[EventLoop] Elevated lag",
  "[EventLoop] Elevated lag while the host stole CPU",
  "[EventLoop] High lag - requests may be timing out",
  "[EventLoop] High lag - requests may be timing out while the host stole CPU",
  "[EventLoop] Elevated lag while other host processes saturated the CPU",
  "[EventLoop] High lag - requests may be timing out while other host processes saturated the CPU",
]);

function isEvidenceRecord(
  value: LoggerMetadata,
): value is { [key: string]: LoggerMetadata } {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Error) &&
    !(value instanceof Date)
  );
}

type EvidenceValue = FingerprintField;

function evidenceValue(value: LoggerMetadata): EvidenceValue {
  return fingerprintField(value);
}

// Structured fields here describe different failure modes. The stored sample
// still carries IDs, URLs, stacks, timing, retry outcomes, and measurements.
function getEvidence(
  message: string,
  metadata: readonly LoggerMetadata[],
  occurrence?: Readonly<Record<string, EvidenceValue>> | null,
): EvidenceValue[] | undefined {
  const fields = fingerprintFields(metadata);
  const field = (key: string): EvidenceValue => evidenceValue(fields.get(key));

  if (message === ANSWER_MISSING_FILE) {
    const failure = field("linkFailure");
    if (failure === "invalid-namespace") {
      return [failure];
    }
    if (failure === "file-not-found") {
      // Copying a shown filename into the wrong namespace has a known source.
      // Model, filename and the number of shown links vary by occurrence.
      return [failure, field("filenameShownInAnotherNamespace")];
    }
    return undefined;
  }

  if (message === VENICE_VIDEO_RETRIEVE_FAILURE) {
    const kind =
      field("providerFailureKind") ?? occurrence?.["providerFailureKind"];
    const status = field("status");
    // The classified poll result distinguishes a refused render from a
    // transport failure. Refunds, job IDs and model stay in the receipt.
    return typeof kind === "string" && typeof status === "number"
      ? [kind, status]
      : undefined;
  }

  if (SLOW_UPSTREAM_WAIT.test(message)) {
    const phase = field("slowPhase");
    if (typeof phase !== "string") {
      return undefined;
    }
    // The message names the vendor attributed by the timing code. A serving
    // model, host, or list of attempts describes the sample, not the wait.
    if (phase.startsWith("provider-")) {
      return [slowProviderWait(phase)];
    }
    if (phase === "compaction" || phase === "step-compaction") {
      return ["compaction"];
    }
    const cause = canonicalSlowCause(field("slowCause"));
    return typeof cause === "string" ? [phase, cause] : [phase];
  }

  const caddyResponseFailure = EDGE_INCOMPLETE_RESPONSE.exec(message)?.[1];
  if (caddyResponseFailure) {
    const receipt = fingerprintFields([fields.get("hostRuntimeReceipt")]);
    const phase = receipt.get("responsePhase");
    const hop = receipt.get("edgeHop");
    if (receipt.get("requestClass") === "admission-probe") {
      return [
        "admission-probe",
        phase === "reading" || phase === "writing" ? phase : null,
      ];
    }
    if (
      phase === "writing" &&
      receipt.get("downstreamWriterClosed") === true &&
      (hop === "internal-loopback" || hop === "peer-relay-in")
    ) {
      return [EDGE_RELAY_WRITER_CLOSED];
    }
    if (
      phase === "writing" &&
      hop === "public-edge" &&
      (caddyResponseFailure === "client disconnected" ||
        caddyResponseFailure === "broken pipe" ||
        caddyResponseFailure === "connection reset by peer" ||
        (caddyResponseFailure === "stream closed" &&
          receipt.get("httpProtocol") === "HTTP/2.0"))
    ) {
      // Older host reporters still send these public writer events during a
      // rolling update. TCP and HTTP/2 names describe the same closed client.
      return [EDGE_PUBLIC_WRITER_CLOSED];
    }
    // The failed operation distinguishes an upstream read from a downstream
    // write. Hop, node, request ID and the app's receipt are samples.
    return [phase === "reading" || phase === "writing" ? phase : null];
  }

  if (AIMLAPI_ACCOUNT_RESTRICTIONS.has(message)) {
    if (message === AIMLAPI_CHAT_MODEL_RESTRICTION) {
      const model = field("heldProviderModel") ?? field("model");
      return typeof model === "string" && field("status") === 403
        ? [model]
        : undefined;
    }
    // The operation identifies the supplier's account restriction. Models,
    // request receipts and reference flags belong to the stored sample.
    return [];
  }

  if (message === OPENROUTER_VIDEO_SUBMIT_FAILURE) {
    const model = field("providerModel");
    const kind = field("failureKind");
    const step = fingerprintFields([fields.get("providerStepEvidence")]);
    // Clip settings, byte counts and request IDs describe the sample. The
    // supplier's classified response determines which failures belong together.
    return typeof model === "string" && typeof kind === "string"
      ? [
          model,
          field("status"),
          field("responseKind"),
          kind,
          evidenceValue(step.get("providerErrorCode")),
          evidenceValue(step.get("reportedPolicySubject")),
        ]
      : undefined;
  }

  if (AIMLAPI_IMAGE_FAILURES.has(message)) {
    const failureClass = field("failureClass");
    return typeof failureClass === "string"
      ? [field("model"), field("status"), failureClass]
      : undefined;
  }

  if (message === IMAGE_ROUTE_FAILOVER) {
    const failed = field("failedProvider");
    const next = field("failoverProvider");
    return typeof failed === "string" && typeof next === "string"
      ? [
          field("model"),
          failed,
          next,
          field("failoverOutcome"),
          field("failureKind"),
        ]
      : undefined;
  }

  if (message === RUN_CODE_SANDBOX_GAP) {
    const gap = field("gap");
    if (gap === "module") {
      return [
        gap,
        occurrence?.["knownMissingModule"] ?? null,
        occurrence?.["missingImportScope"] ?? null,
      ];
    }
    // Script imports and the tool message tag are evidence for each call.
    return typeof gap === "string" ? [gap] : undefined;
  }

  if (message === RUN_CODE_STOPPED) {
    const kind = field("kind");
    return typeof kind === "string" ? [kind] : undefined;
  }

  if (message === COMPACTING_SUMMARIZER_RUNNING) {
    const model = field("model");
    const apiProvider = field("apiProvider");
    const providerModel = field("providerModel");
    const summaryKind = field("summaryKind");
    return typeof model === "string" && typeof apiProvider === "string"
      ? [model, apiProvider, providerModel, summaryKind]
      : undefined;
  }

  if (message === COMPACTING_OUTPUT_BUDGET) {
    const model = field("model");
    const apiProvider = field("apiProvider");
    const providerModel = field("providerModel");
    return typeof model === "string" && typeof apiProvider === "string"
      ? [model, apiProvider, providerModel]
      : undefined;
  }

  if (message === MID_STREAM_COMPACTING_FAILED) {
    const model = field("model");
    const apiProvider = field("apiProvider");
    const providerModel = field("providerModel");
    return typeof model === "string" && typeof apiProvider === "string"
      ? [
          model,
          apiProvider,
          providerModel,
          field("errorName"),
          field("upstreamStatus"),
        ]
      : undefined;
  }

  if (message === QUOTA_ROUTE_STATE_CHANGED) {
    const provider = field("provider");
    const state = field("state");
    return typeof provider === "string" && typeof state === "string"
      ? [provider, state]
      : undefined;
  }

  if (message === IMAGE_ALL_BLACK) {
    const step = fields.get("providerStepEvidence");
    const providerModel = isEvidenceRecord(step)
      ? evidenceValue(fingerprintFields([step]).get("model"))
      : null;
    const provider = field("provider");
    return typeof provider === "string"
      ? [provider, field("model"), providerModel, field("operation")]
      : undefined;
  }

  if (message === PROTECTIVE_REFUND_WHOP_NON_OK) {
    const providerPaymentId = field("providerPaymentId");
    return typeof providerPaymentId === "string"
      ? [
          providerPaymentId,
          field("status"),
          bodyErrorCode(fields.get("body")) ?? null,
        ]
      : undefined;
  }

  if (PROTECTIVE_REFUND_BALANCE_WAITS.has(message)) {
    // One group per case: its payments wait on the same merchant balance, so
    // they are samples of one open problem, not one group each.
    const caseId = field("caseId");
    return typeof caseId === "string" ? [caseId] : undefined;
  }

  if (message === PAYMENT_REVERSAL_UNRECOVERED) {
    const kind = field("kind");
    const detail = fields.get("refusalDetail");
    if (typeof kind !== "string" || !isEvidenceRecord(detail)) {
      return undefined;
    }
    const detailFields = fingerprintFields([detail]);
    const recoveryEvidence = evidenceValue(
      detailFields.get("recoveryEvidence"),
    );
    const paymentTransactionMatched = evidenceValue(
      detailFields.get("paymentTransactionMatched"),
    );
    if (
      typeof recoveryEvidence !== "string" ||
      typeof paymentTransactionMatched !== "boolean"
    ) {
      return undefined;
    }
    return [kind, recoveryEvidence, paymentTransactionMatched];
  }

  if (REMOTE_MEDIA_LOAD_FAILED.test(message)) {
    const download = fields.get("mediaDownload");
    if (!isEvidenceRecord(download)) {
      return undefined;
    }
    const downloadFields = fingerprintFields([download]);
    const disposition = evidenceValue(downloadFields.get("disposition"));
    if (typeof disposition !== "string") {
      return undefined;
    }
    const detail =
      evidenceValue(downloadFields.get("policyReason")) ??
      // A bot challenge is a class of its own, not "some 403".
      (downloadFields.get("botChallenge") === true ? "bot-challenge" : null) ??
      evidenceValue(downloadFields.get("status")) ??
      null;
    return [disposition, detail, field("ownPathKind")];
  }

  if (MEDIA_VISION_FAILED.test(message)) {
    const attempt = fields.get("visionAttempt");
    if (!isEvidenceRecord(attempt)) {
      return undefined;
    }
    const attemptFields = fingerprintFields([attempt]);
    const apiProvider = attemptFields.get("apiProvider");
    const providerModel = attemptFields.get("providerModel");
    const upstreamStatus = attemptFields.get("upstreamStatus");
    if (typeof apiProvider !== "string" || typeof providerModel !== "string") {
      return undefined;
    }
    if (
      attemptFields.get("outputEmpty") === true &&
      [
        attemptFields.get("finishReason"),
        attemptFields.get("rawFinishReason"),
      ].includes("length")
    ) {
      return [apiProvider, providerModel, "empty-output-limit"];
    }
    // Both observed gateway messages describe the same HTTP payload limit.
    // Keep the text, request ID and media sizes on the sample.
    return upstreamStatus === 413 && INLINE_MEDIA_VISION_FAILED.test(message)
      ? [apiProvider, providerModel, upstreamStatus]
      : undefined;
  }

  if (message === OPENROUTER_VIDEO_REFUSAL_COST_UNVERIFIED) {
    const providerModel = field("providerModel");
    const reason = field("reason");
    const lastFailure = field("lastFailure");
    if (typeof providerModel !== "string" || typeof reason !== "string") {
      return undefined;
    }
    return [
      providerModel,
      reason,
      typeof lastFailure === "string" ? lastFailure : null,
    ];
  }

  if (message === VIDEO_GEN_START_IMAGE_REQUIRED) {
    const model = field("model");
    const provider = field("provider");
    const detail = fields.get("refusalDetail");
    const reason = isEvidenceRecord(detail)
      ? evidenceValue(fingerprintFields([detail]).get("reason"))
      : null;
    if (typeof model !== "string" || typeof provider !== "string") {
      return undefined;
    }
    return [model, provider, typeof reason === "string" ? reason : null];
  }

  if (message === UNCENSORED_AI_INTERRUPTED_FLAT_ESTIMATE) {
    const apiProvider = field("apiProvider");
    const providerModel = field("providerModel");
    const evidence = field("upstreamCostEvidence");
    const emptyStep = field("emptyStep");
    if (
      typeof apiProvider !== "string" ||
      typeof providerModel !== "string" ||
      typeof emptyStep !== "boolean"
    ) {
      return undefined;
    }
    return [
      apiProvider,
      providerModel,
      typeof evidence === "string" ? evidence : null,
      emptyStep,
    ];
  }

  if (message === CONTEXT_OVERFLOW_BREAKDOWN) {
    const apiProvider = field("apiProvider");
    const providerModel = field("providerModel");
    const detail = fields.get("streamFailureEvidence");
    const forwardedOutput = isEvidenceRecord(detail)
      ? evidenceValue(fingerprintFields([detail]).get("forwardedOutput"))
      : null;
    if (typeof apiProvider !== "string" || typeof providerModel !== "string") {
      return undefined;
    }
    return [
      apiProvider,
      providerModel,
      typeof forwardedOutput === "boolean" ? forwardedOutput : null,
    ];
  }

  if (message === PROVIDER_CONTENT_FILTER) {
    const apiProvider = field("apiProvider");
    const model = field("providerModel");
    const nativeFinish = field("providerNativeFinishReason");
    const empty = field("emptyStream");
    const detail = fields.get("terminalFilterEvidence");
    const upstream = isEvidenceRecord(detail)
      ? evidenceValue(fingerprintFields([detail]).get("upstreamProvider"))
      : null;
    // NanoGPT names no serving host (prod 12-11 4b38c03f, Claude Sonnet 5.5:
    // upstreamProvider null): the route itself is the group then, never one
    // group per refusal.
    if (
      typeof apiProvider !== "string" ||
      typeof model !== "string" ||
      typeof nativeFinish !== "string" ||
      typeof empty !== "boolean" ||
      !isEvidenceRecord(detail) ||
      (upstream !== null && typeof upstream !== "string") ||
      field("providerError")
    ) {
      return undefined;
    }
    return [apiProvider, model, upstream, nativeFinish, empty];
  }

  if (message === STREAM_ERROR || message.startsWith(`${STREAM_ERROR}: `)) {
    const provider = field("apiProvider");
    const nativeText = field("providerError");
    const nativeFailure = providerErrorTranslationKey(
      typeof nativeText === "string" ? nativeText : null,
    );
    const providerBillingFailure =
      nativeFailure === "errors.providerCreditsUnavailable" ||
      nativeFailure === "errors.providerBillingUncertain";
    const failure = providerBillingFailure
      ? nativeFailure
      : (field("providerErrorKey") ?? nativeFailure);
    const model = field("providerModel");
    if (
      typeof provider !== "string" ||
      typeof failure !== "string" ||
      fields.has("databaseFailure")
    ) {
      return undefined;
    }
    return failure === "errors.providerCreditsUnavailable" ||
      failure === "errors.providerBillingUncertain"
      ? [provider, failure]
      : typeof model === "string"
        ? [provider, model, failure]
        : undefined;
  }

  if (message === MODELSLAB_RETRY_EXHAUSTED) {
    const attempts = fields.get("attempts");
    const last: LoggerMetadata = Array.isArray(attempts)
      ? attempts.at(-1)
      : null;
    if (!isEvidenceRecord(last)) {
      return undefined;
    }
    const attempt = fingerprintFields([last]);
    const stage = attempt.get("stage");
    const code = attempt.get("code");
    const detail = attempt.get("message");
    if (stage === "submit" && code === "provider_error") {
      return [stage, code];
    }
    return stage === "poll" &&
      attempt.get("status") === "failed" &&
      typeof detail === "string" &&
      /^request failed, try new api call[.!]?$/.test(
        detail.trim().toLowerCase(),
      )
      ? [stage, "provider-job-failed"]
      : undefined;
  }

  if (message === STT_UPSTREAM_ERROR) {
    const text = field("error");
    const dailyCap =
      field("upstreamErrorCode") === "api_key_usd_limit" ||
      (typeof text === "string" &&
        /"code"\s*:\s*"api_key_usd_limit"/.test(text));
    return field("target") === "nanoGPT" && field("status") === 429 && dailyCap
      ? ["nanoGPT", "api_key_usd_limit"]
      : undefined;
  }

  if (CHAT_PARENT_REPORTS.has(message)) {
    const lookup = field("parentLookup");
    const count = field("threadMessageCount");
    const detail = fields.get("streamFailureEvidence");
    if (
      (lookup !== "missing" &&
        lookup !== "belongs-to-other-thread" &&
        lookup !== "committed-after-first-read") ||
      typeof count !== "number" ||
      !isEvidenceRecord(detail)
    ) {
      return undefined;
    }
    const recovery = fingerprintFields([detail]);
    const runActive = evidenceValue(recovery.get("threadRunActive"));
    if (typeof runActive !== "boolean") {
      return undefined;
    }
    const priorWrites = evidenceValue(recovery.get("priorLandedWrites"));
    return [
      lookup,
      field("threadRootFolderId"),
      field("threadStreamingState"),
      count === 0,
      typeof field("resolvedParentId") === "string",
      field("lastCommittedRole"),
      runActive,
      evidenceValue(recovery.get("writePhase")),
      evidenceValue(recovery.get("sequencePresent")),
      typeof priorWrites === "number" ? priorWrites > 0 : null,
    ];
  }

  if (message === PROXY_BODY_READ_FAILURE) {
    const method = field("method");
    const endpoint = normalizeEndpointTemplate(field("path"));
    const nativeError = field("error");
    if (
      field("clientDisconnected") !== true ||
      typeof method !== "string" ||
      endpoint === null ||
      typeof nativeError !== "string"
    ) {
      return undefined;
    }
    return [method, endpoint, nativeError];
  }

  if (message === PROVIDER_ERROR_FINISH || PROVIDER_ERROR_PARTS.has(message)) {
    const finish = message === PROVIDER_ERROR_FINISH;
    const provider = field("apiProvider");
    const detail = field(finish ? "providerError" : "error");
    const detailText = typeof detail === "string" ? detail : null;
    const upstreamStatus = field("upstreamStatus");
    const status =
      typeof upstreamStatus === "number"
        ? upstreamStatus
        : explicitUpstreamHttpStatus(detailText);
    const cause =
      field(finish ? "providerFailureKey" : "upstreamReason") ??
      providerErrorTranslationKey(detailText, status);
    if (typeof provider !== "string") {
      return undefined;
    }
    if (finish && field("providerErrorPartReceived") === false) {
      return [
        provider,
        "missing-error-part",
        field("providerNativeFinishReason"),
      ];
    }
    // Unknown provider errors still need investigation. A generic class here
    // would hide unrelated failures behind the same finish reason.
    if (typeof cause !== "string") {
      return undefined;
    }
    // Both reasons can use the same localized error in chat. Keep explicit
    // provider terms rejections separate from model moderation in the log.
    const reportCause =
      cause === "errors.contentFiltered" &&
      isProviderTermsRefusalText(detailText)
        ? "provider-terms-refusal"
        : cause;
    return finish
      ? [provider, reportCause]
      : [
          provider,
          reportCause,
          cause === "errors.providerBusy" && typeof status === "number"
            ? upstreamHttpFailureClass(status)
            : null,
        ];
  }

  if (UPSTREAM_RETRY_OPEN_FAILURE.test(message)) {
    const status = field("status");
    if (typeof status === "number") {
      // The response's HTTP status describes this retry failure. The first
      // request, model, and the retry request ID vary per occurrence.
      return [status];
    }
    const detail = fields.get("streamFailureEvidence");
    if (isEvidenceRecord(detail)) {
      const bodyFailure = fingerprintFields([detail]);
      const code =
        evidenceValue(bodyFailure.get("nativeCauseCode")) ??
        evidenceValue(bodyFailure.get("nativeErrorCode"));
      if (typeof code === "string") {
        return [code];
      }
    }
  }

  const attemptFailure = field("upstreamFailureKind");
  if (
    message === NANO_GPT_WIRE_ERROR_FINISH &&
    attemptFailure === "error-finish" &&
    field("upstreamReason") === "errors.providerBillingUncertain"
  ) {
    // The gateway's billing failure also arrives as a provider error part.
    // Receipt timing, output, and the selected model stay in the sample.
    return ["nano-gpt", "errors.providerBillingUncertain", null];
  }
  if (
    ((message === NANO_GPT_WIRE_ERROR_FINISH &&
      attemptFailure === "error-finish") ||
      (message === NANO_GPT_WIRE_MALFORMED &&
        attemptFailure === "malformed-tool-call")) &&
    field("upstreamErrorCode") === "malformed_tool_call" &&
    field("upstreamReason") === "errors.malformedToolCall" &&
    field("host") === null &&
    field("responseHost") === null &&
    field("upstreamStatus") === null
  ) {
    // This gateway code describes the same assembly failure on both frames.
    // A named serving host or explicit HTTP failure keeps its narrower group.
    return ["malformed_tool_call"];
  }
  if (
    UPSTREAM_STREAM_ATTEMPT_FAILURE.test(message) &&
    typeof attemptFailure === "string"
  ) {
    if (
      message === NANO_GPT_WIRE_BUSY &&
      (attemptFailure === "upstream-busy" ||
        attemptFailure === "upstream-timeout") &&
      field("upstreamReason") === "errors.providerBusy" &&
      field("upstreamStatus") === null &&
      field("upstreamErrorCode") === null &&
      field("host") === null &&
      field("responseHost") === null
    ) {
      // These NanoGPT frames report overload or a timeout without naming
      // an upstream host. Distinguish the two causes and keep each model
      // and recovery outcome in the occurrence evidence.
      return [attemptFailure];
    }
    const route = [
      field("model"),
      field("host") ?? field("responseHost"),
      attemptFailure,
    ];
    const detail = fields.get("streamFailureEvidence");
    if (attemptFailure === "body-terminated" && isEvidenceRecord(detail)) {
      const bodyFailure = fingerprintFields([detail]);
      const nativeErrorCode = evidenceValue(bodyFailure.get("nativeErrorCode"));
      const nativeCauseCode = evidenceValue(bodyFailure.get("nativeCauseCode"));
      if (
        UPSTREAM_BODY_READ_FAILURE.test(message) &&
        (nativeErrorCode === "ECONNRESET" ||
          nativeCauseCode === "ECONNRESET") &&
        evidenceValue(bodyFailure.get("upstreamAborted")) === false &&
        evidenceValue(bodyFailure.get("transportSignalAborted")) === false
      ) {
        // A reset on the provider connection splits by model if it uses the
        // route identity above. Keep the provider name from the log message
        // and any known host. Each model and receipt stay in the samples.
        return ["connection-reset", field("host") ?? field("responseHost")];
      }
      return [...route, nativeErrorCode, nativeCauseCode, field("errorName")];
    }
    return route;
  }

  if (UPSTREAM_BODY_READ_FAILURE.test(message)) {
    const detail = fields.get("streamFailureEvidence");
    const kind = field("errorName");
    if (!isEvidenceRecord(detail) || typeof kind !== "string") {
      return undefined;
    }
    if ("fallbackEnabled" in detail) {
      return [kind, "openrouter-guard", field("errorCode")];
    }
    if (!("upstreamAborted" in detail)) {
      return undefined;
    }
    const text = field("errorMessage");
    const nativeCode =
      evidenceValue(detail.nativeErrorCode) ??
      evidenceValue(detail.nativeCauseCode);
    const abort = evidenceValue(detail.abortReason);
    const oldTransportError =
      typeof text === "string" &&
      /^(?:terminated|fetch failed|The socket connection was closed unexpectedly\.?|Connection closed\.?)$/i.test(
        text,
      )
        ? text.toLowerCase().replace(/\.$/, "")
        : null;
    if (nativeCode === null && abort === null && oldTransportError === null) {
      return undefined;
    }
    return [
      kind,
      "tool-call-buffer",
      abort,
      evidenceValue(detail.nativeErrorCode),
      evidenceValue(detail.nativeCauseCode),
      evidenceValue(detail.nativeCauseName),
      nativeCode === null && abort === null ? oldTransportError : null,
    ];
  }

  if (UPSTREAM_INTERRUPTED.test(message)) {
    return [field("upstreamReason"), field("retryBlockedBy")];
  }

  // The provider labeled a stalled connection as busy before we recognized
  // this wire message. Match the known text so real overload stays separate.
  if (message === OPENUNCENSORED_BUSY) {
    return field("upstreamMessage") === "stream stalled (ReadTimeout)"
      ? ["errors.upstreamConnectionClosed", field("retryBlockedBy")]
      : undefined;
  }

  if (message === ROUTE_WITHOUT_ANSWER) {
    const route = [field("apiProvider"), field("providerModel")];
    return route.every((part) => typeof part === "string") ? route : undefined;
  }

  if (message === TURN_WITHOUT_ANSWER) {
    const failure = fields.get("streamFailureEvidence");
    const provider = field("apiProvider");
    if (typeof provider !== "string" || !isEvidenceRecord(failure)) {
      return undefined;
    }
    const presentedKey =
      "presentedErrorKey" in failure
        ? evidenceValue(failure.presentedErrorKey)
        : null;
    if (typeof presentedKey !== "string") {
      return undefined;
    }
    return [
      provider,
      field("finishReason"),
      presentedKey,
      "providerFailureKey" in failure
        ? evidenceValue(failure.providerFailureKey)
        : null,
      field("stepLimitReached") === true,
      field("forcedAnswerStep") === true,
    ];
  }

  if (message === CHAT_DELETE_CACHE_MISS) {
    const cachedRow = field("cachedRow");
    const source = field("messageSource");
    const errorKey = field("errorKey");
    if (
      (cachedRow !== "present" && cachedRow !== "absent") ||
      typeof source !== "string" ||
      typeof errorKey !== "string"
    ) {
      return undefined;
    }
    return [
      source,
      errorKey,
      cachedRow,
      field("cachedRole"),
      field("cachedIsLeaf"),
    ];
  }

  if (TTS_PLAYBACK_ERRORS.test(message)) {
    const kind = field("failureKind");
    const source = field("srcKind");
    return typeof kind === "string" &&
      kind !== "unknown" &&
      typeof source === "string"
      ? [kind, field("mediaErrorCode"), source]
      : undefined;
  }

  if (message === REDIS_WARMUP) {
    // All imports run at the same synchronous warm-up site. Keep the module
    // and both time measurements on the sample for profiling.
    return typeof field("step") === "string"
      ? ["sync-redis-import"]
      : undefined;
  }

  if (message === VIDEO_TERMINAL_FAILURE) {
    const kind = field("failureKind");
    const code = field("providerErrorCode");
    const download = field("referenceDownloadStatus");
    const status = field("status");
    return typeof kind === "string" ||
      code !== null ||
      download !== null ||
      status === "expired" ||
      status === "cancelled"
      ? [status, kind, code, download]
      : undefined;
  }

  if (message === WS_SUBSCRIBE_DENIED) {
    const reason = field("denialReason");
    return typeof reason === "string"
      ? [
          normalizeEndpointTemplate(field("endpoint")),
          reason,
          field("identityMismatch"),
          field("socketAuthSource"),
          field("isPublic"),
        ]
      : undefined;
  }

  if (WS_CHANNEL_FAILURES.has(message)) {
    const channel = field("channel");
    if (typeof channel !== "string") {
      return undefined;
    }
    const channelClass = isIncognitoPageContactChannel(channel)
      ? "user/*/incognito-page"
      : isCompactionNoticeChannel(channel)
        ? "user/*/chat-compaction"
        : endpointWsChannelTemplate(channel);
    // The sample keeps the exact channel, route and replay positions.
    return channelClass
      ? [
          channelClass,
          field("reason"),
          field("event"),
          field("error") ?? field("detail"),
          field("denialReason"),
          field("identityMismatch"),
          field("socketAuthSource"),
        ]
      : undefined;
  }

  if (message === IMAGE_NOT_FOUND) {
    const stage = field("stage");
    return typeof stage === "string"
      ? [
          stage,
          field("sourceKind"),
          field("accessContext"),
          field("sameThread"),
        ]
      : undefined;
  }

  if (message === STREAM_NETWORK_FAILURE) {
    const error = field("errorName");
    return typeof error === "string"
      ? [error, field("operation"), field("errorKey")]
      : undefined;
  }

  if (STREAM_REQUEST_FAILURES.has(message)) {
    const key = field("errorKey");
    const operation = field("operation");
    return typeof key === "string" && typeof operation === "string"
      ? [key, operation]
      : undefined;
  }

  if (STREAM_ROLLBACKS.has(message)) {
    const stage = field("stage");
    return typeof stage === "string" ? [stage, field("errorKey")] : undefined;
  }

  if (message === STREAM_UPLOAD_BLOCKED) {
    const operation = field("operation");
    return typeof operation === "string" ? [operation] : undefined;
  }

  if (message === REMOTE_INLINE_TIMEOUT) {
    const tool = field("toolName");
    return typeof tool === "string" ? [tool] : undefined;
  }

  if (WS_IDLE_CLOSES.has(message)) {
    const delivery = field("heartbeatDelivery");
    return typeof delivery === "string"
      ? [
          delivery,
          field("idleEvidence"),
          field("connector"),
          field("lastPingBackpressured"),
        ]
      : undefined;
  }

  if (message === PROTECTED_CONTEXT_OVERFLOW) {
    return [field("errorKey")];
  }

  if (message === PROMPT_CONTEXT_REFUSAL) {
    return [field("skippedCompactionForProtectedInput") === true];
  }

  if (GUEST_LEAD_DEADLINE_REPORTS.has(message)) {
    if (field("driverFailure") === GUEST_LEAD_DB_DEADLINE) {
      const phase =
        message === GUEST_LEAD_ATTRIBUTION_REPORT
          ? field("attributionPhase")
          : field("databaseDeadlinePhase");
      return [GUEST_LEAD_DB_DEADLINE, phase ?? field("stage")];
    }
    if (field("databaseCode") === GUEST_LEAD_STATEMENT_TIMEOUT_CODE) {
      // Postgres statement_timeout (57014) during guest lead queries is the
      // same timeout class across routes; group by failing phase instead of
      // splitting a singleton row per request URL/locale (prod H5_GJ1nyiVY0gSHL,
      // MyGyelIK6yp1C_Iu, uskxr-Ties9FtuI6, bxO-n0xf3CsR-U9M, 2lom8b7ipTJA__gi).
      const attemptPhase = evidenceValue(
        fingerprintFields([fields.get("databaseAttempt")]).get("phase"),
      );
      return [
        GUEST_LEAD_STATEMENT_TIMEOUT_CODE,
        attemptPhase ?? field("stage"),
      ];
    }
    return undefined;
  }

  if (message === GUEST_GEO_LOOKUP_LATE) {
    const driverFailure = field("driverFailure");
    return typeof driverFailure === "string"
      ? [driverFailure, field("geoRefreshPhase")]
      : undefined;
  }

  if (PROXY_RENDERER_UNREACHABLE.has(message)) {
    const error = field("error");
    // "UNKNOWN" codes carry the native code in the error text (ECONNRESET).
    const nativeCode =
      typeof error === "string"
        ? (/^([A-Z][A-Z_]{2,})\b/.exec(error)?.[1] ?? null)
        : null;
    return [
      field("errorCode") ?? field("lastErrorCode"),
      nativeCode,
      field("transport"),
      field("nextEverResponded"),
    ];
  }

  if (message === UPSTREAM_HTTP_FAILURE) {
    const phase = field("leadFailurePhase");
    if (
      field("upstreamFailureBoundary") !== "lead-middleware" ||
      typeof phase !== "string"
    ) {
      return undefined;
    }
    return ["lead-middleware", phase, field("status")];
  }

  if (message === TOOL_PERMISSION_REFUSAL) {
    const reason = field("reason");
    const target = field("targetAlias");
    const roles = fields.get("callerRoles");
    if (
      typeof reason !== "string" ||
      typeof target !== "string" ||
      !Array.isArray(roles)
    ) {
      return undefined;
    }
    return [
      reason,
      target,
      field("targetLookupFailed"),
      field("callerPlatform"),
      JSON.stringify(
        roles.filter((role) => typeof role === "string").toSorted(),
      ),
      field("rootFolderId"),
      field("isPublic"),
      field("headless"),
      field("hasFavorite"),
      field("hasSkill"),
      field("folderDeniesTarget"),
    ];
  }

  if (message === MICROPHONE_UNAVAILABLE) {
    const error = field("errorName");
    const operation = field("operation");
    if (typeof error !== "string" || typeof operation !== "string") {
      return undefined;
    }
    return [
      error,
      operation,
      field("permissionState"),
      field("promptDismissed"),
      field("isSecureContext"),
      field("isEmbeddedDocument"),
      field("hasMediaDevices"),
      field("platform"),
    ];
  }

  // One schema mismatch or envelope mistake is one row. Model, family,
  // provider and the redacted arguments stay in the stored sample
  // (2026-12-04: tool x model family opened 21 rows in a day, mostly 1 each).
  // One row per tool + error class + field/denial: the group names the tool
  // schema, description or refusal to fix. Model and ids stay in the sample.
  if (message === TOOL_CALL_FAILED) {
    const errorKey = field("errorKey");
    if (typeof errorKey !== "string") {
      return undefined;
    }
    const tool = field("toolName");
    const target = field("targetToolName") ?? tool;
    const denial = field("denialCode");
    const detail = fields.get("denialEvidence");
    if (
      (target === FETCH_URL_ALIAS ||
        target === FETCH_URL_SHORT_ALIAS ||
        target === "fetch") &&
      denial === "fetch-save-empty" &&
      isEvidenceRecord(detail)
    ) {
      const evidence = fingerprintFields([detail]);
      if (evidence.get("status") === 200 && evidence.get("bodyBytes") === 0) {
        // All aliases reached the same download handler and empty origin
        // response. Keep counting it under the existing short-alias group.
        return [
          FETCH_URL_SHORT_ALIAS,
          EXECUTE_TOOL_ALIAS,
          errorKey,
          field("field"),
          denial,
        ];
      }
    }
    if (
      (target === RUN_CODE_ALIAS ||
        target === RUN_CODE_KEBAB_ALIAS ||
        target === "python") &&
      isEvidenceRecord(detail)
    ) {
      const stop = fingerprintFields([detail]).get("kind");
      if (typeof stop === "string" && denial === `run-code-${stop}`) {
        return [
          RUN_CODE_ALIAS,
          RUN_CODE_ALIAS,
          errorKey,
          field("field"),
          denial,
        ];
      }
    }
    if (
      target === "[unrecognized]" &&
      denial === "image-model-does-not-accept-reference" &&
      isEvidenceRecord(detail) &&
      typeof fingerprintFields([detail]).get("model") === "string"
    ) {
      // The reference check runs in Generate Image. A masked invocation name
      // still has the same typed refusal and the configured model.
      return [
        IMAGE_GEN_ALIAS,
        IMAGE_GEN_ALIAS,
        errorKey,
        field("field"),
        denial,
      ];
    }
    const missingCortexFilename =
      target === CORTEX_READ_ALIAS &&
      denial === "cortex-read-target-not-found" &&
      isEvidenceRecord(detail) &&
      fingerprintFields([detail]).get("reason") === "no-filename-match";
    // These typed refusals have the same cause across native and wrapped
    // calls. Keep the call form in the sample and give envelope or permission
    // failures their own fingerprints.
    const canonicalTool =
      tool === EXECUTE_TOOL_ALIAS &&
      (missingCortexFilename ||
        (target === CORTEX_EDIT_ALIAS &&
          (denial === "cortex-edit-target-not-found" ||
            denial === "cortex-edit-text-not-found")) ||
        (target === IMAGE_GEN_ALIAS &&
          denial === "image-model-does-not-accept-reference"))
        ? target
        : tool;
    return [target, canonicalTool, errorKey, field("field"), denial];
  }

  if (message === INVALID_MODEL_TOOL_ARGS) {
    const kind = field("issueKind");
    if (typeof kind !== "string") {
      return undefined;
    }
    const cause = field("validationCause");
    if (typeof cause !== "string") {
      // The same envelope mistake on any target tool.
      return [kind];
    }
    const tool = field("toolName");
    const target = field("targetToolName") ?? tool;
    if (target === IMAGE_GEN_ALIAS && cause === "refused") {
      const validation = fingerprintFields([
        fields.get("toolValidationTurnEvidence"),
      ]);
      const nativeCall =
        kind === "arguments-rejected" && tool === IMAGE_GEN_ALIAS;
      const localWrappedCall =
        kind === "target-input-rejected" &&
        tool === EXECUTE_TOOL_ALIAS &&
        validation.get("wrappedTargetRemote") === false;
      if (
        (nativeCall || localWrappedCall) &&
        validation.get("mediaReferenceFormat") === "other-text"
      ) {
        return ["target-input-rejected", target, "invalid:inputMediaUrl"];
      }
    }
    return [kind, target, cause];
  }

  // Offsets, lengths and the raw markup excerpts differ on every failure and
  // stay in the stored sample.
  if (message === TOOL_CALLS_JSON_FAILURE) {
    const stage = field("parserStage");
    const kind = field("parserFailureKind");
    const provider = field("provider");
    return typeof stage === "string" && typeof kind === "string"
      ? [
          stage,
          kind,
          field("startsWithArray"),
          field("endsWithArray"),
          ...(typeof provider === "string" ? [provider] : []),
        ]
      : undefined;
  }

  // Provider (in the message) and markup shape; model and sizes stay in the
  // stored sample.
  if (TOOL_MARKUP_UNPARSED.test(message)) {
    const stage = field("parseStage");
    return typeof stage === "string"
      ? [
          stage,
          field("markupBodyKind"),
          field("finishReason"),
          field("hasJsonNameField"),
          field("hasJsonArgumentsField"),
          field("containsNamedCall"),
          field("hasCodeFence"),
        ]
      : undefined;
  }

  if (
    message === OPENROUTER_IMAGE_FAILURE ||
    message === OPENROUTER_IMAGE_REFUSAL
  ) {
    return [
      field("failureKind"),
      field("providerErrorCode") ?? field("status"),
    ];
  }

  if (message === SCRAPER_FAILURE || message === SCRAPER_SITE_REFUSAL) {
    const stage = field("failureStage");
    const kind = field("failureKind");
    if (typeof stage === "string" && typeof kind === "string") {
      const lane = fields.get("directLane");
      if (stage === "direct-fetch" && isEvidenceRecord(lane)) {
        const phase = "phase" in lane ? lane.phase : undefined;
        if (
          kind === "deadline" &&
          (phase === "robots-request" ||
            phase === "robots-body" ||
            phase === "target-request" ||
            phase === "target-body")
        ) {
          return [stage, kind, phase];
        }
        if (kind === "unsupported-content-type" && "contentType" in lane) {
          const mime = lane.contentType;
          if (typeof mime === "string") {
            const family = /^(image|audio|video)\//.exec(mime)?.[1];
            if (family) {
              return [stage, kind, family];
            }
          }
        }
      }
      return [stage, kind];
    }
  }

  if (message === OPENUNCENSORED_ATTEMPT_ESTIMATE) {
    const model = field("model");
    if (typeof model !== "string") {
      return undefined;
    }
    return [
      model,
      field("hostPriceStatus"),
      field("estimatedInput") === true,
      field("estimatedOutput") === true,
      field("endedBy"),
      field("abortReason"),
    ];
  }

  if (OPENUNCENSORED_STEP_ESTIMATES.has(message)) {
    const model = field("model");
    const reason = field("upstreamCostEvidence");
    return typeof model === "string" && typeof reason === "string"
      ? [model, reason]
      : undefined;
  }

  if (message === UPSTREAM_STEP_ESTIMATE) {
    const provider = field("apiProvider");
    const model = field("providerModel") ?? field("model");
    const reason = field("upstreamCostEvidence");
    return typeof provider === "string" &&
      typeof model === "string" &&
      typeof reason === "string"
      ? [provider, model, reason]
      : undefined;
  }

  if (INDEXED_DB_FAILURE.test(message)) {
    const stage = field("indexedDbStage");
    const errorName = field("errorName");
    return typeof stage === "string" && typeof errorName === "string"
      ? [
          field("platform"),
          stage,
          errorName,
          field("quotaExceeded") === true,
          field("securityBlocked") === true,
        ]
      : undefined;
  }

  if (WEB_STORAGE_FAILURE.test(message)) {
    const storageArea = field("storageArea");
    const errorName = field("errorName");
    return typeof storageArea === "string" && typeof errorName === "string"
      ? [
          field("platform"),
          storageArea,
          errorName,
          field("quotaExceeded") === true,
          field("securityBlocked") === true,
        ]
      : undefined;
  }

  if (message === NOWPAYMENTS_SIGNATURE_FAILURE) {
    const failure = field("verificationFailure");
    return typeof failure === "string" ? [failure] : undefined;
  }

  if (message === AIML_API_ERROR && field("status") === 403) {
    const reason = field("accessDenialDigest");
    return typeof reason === "string"
      ? [403, "access-denied", reason]
      : undefined;
  }

  if (
    PROVIDER_API_ERROR.test(message) &&
    field("status") === 403 &&
    (field("upstreamResponseKind") === "edge-html" ||
      field("upstreamResponseKind") === "html") &&
    typeof field("cfRay") === "string"
  ) {
    // The provider's Cloudflare edge denied the request before routing it to
    // a model. The ray is request evidence and changes on every denial.
    return [403, "cloudflare-denial"];
  }

  if (
    message === OPENUNCENSORED_API_ERROR &&
    field("status") === 429 &&
    fingerprintFields([fields.get("providerStepEvidence")]).get(
      "upstreamErrorCode",
    ) === "key_lookup_throttled"
  ) {
    // Key verification happens upstream before a model is chosen. A single
    // keycheck incident affected GLM 5.3 and GLM 5.3 Flash together in prod.
    return [429, "key_lookup_throttled"];
  }

  if (message === NANO_GPT_API_ERROR && field("status") === 429) {
    const responseKind = field("upstreamResponseKind");
    const errorCode = field("upstreamErrorCode");
    // The verified USD cap is shared by the NanoGPT credential across models.
    // Other API and edge 429s retain the model because they can be model limits.
    return errorCode === "api_key_usd_limit"
      ? [429, responseKind, errorCode]
      : [429, responseKind, errorCode, field("model")];
  }

  const providerApiStatus = PROVIDER_API_ERROR.test(message)
    ? field("status")
    : null;
  if (typeof providerApiStatus === "number" && providerApiStatus >= 500) {
    if (message === NANO_GPT_API_ERROR && providerApiStatus === 502) {
      const code = field("upstreamErrorCode");
      if (code === "empty_response" || code === "malformed_tool_call") {
        return [code];
      }
    }
    const failure = upstreamHttpFailureClass(providerApiStatus);
    if (failure) {
      // The provider (in the message) returned this status before streaming.
      // Model, request and retry outcome belong to the occurrence, just as
      // after a successful recovery from the same supplier failure.
      return [failure, providerApiStatus];
    }
  }
  if (message === NANO_GPT_API_ERROR || message === OPENUNCENSORED_API_ERROR) {
    // A coded request rejection (4xx) is one cause per route: the body also
    // carries the per-request id and counts, which split every occurrence
    // into its own group (prod 2026-12-18: six one-hit groups of NanoGPT 400
    // image_input_limit_exceeded on one Kimi route).
    const status = providerApiStatus;
    if (typeof status === "number" && status >= 400 && status < 500) {
      const code =
        field("upstreamErrorCode") ?? bodyErrorCode(fields.get("body"));
      if (typeof code === "string") {
        return [status, code, field("model")];
      }
    }
    const failure =
      typeof status === "number" ? upstreamHttpFailureClass(status) : null;
    return failure ? [failure, field("model")] : undefined;
  }

  if (message === SLOW_TURN_PHASE) {
    const phase = field("slowPhase");
    if (typeof phase !== "string") {
      return undefined;
    }
    if (phase === "provider-request-failed") {
      const timing = fingerprintFields([fields.get("slowTurnTiming")]);
      const attempts = timing.get("providerAttempts");
      const index = timing.get("slowAttemptIndex");
      const attempt =
        Array.isArray(attempts) && typeof index === "number"
          ? attempts.find(
              (entry) => fingerprintFields([entry]).get("index") === index,
            )
          : undefined;
      const receipt = fingerprintFields([attempt]);
      const provider = receipt.get("apiProvider");
      const transport = fingerprintFields([receipt.get("transportFailure")]);
      if (typeof provider === "string" && transport.size > 0) {
        // A reset on one supplier and an abort on another can both end before
        // headers. Group by the timed attempt, which may have a replacement.
        return [
          phase,
          provider,
          transport.get("aborted") === true
            ? (evidenceValue(transport.get("abortReason")) ??
              evidenceValue(transport.get("abortReasonName")) ??
              "aborted")
            : (evidenceValue(transport.get("nativeCauseCode")) ??
              evidenceValue(transport.get("nativeErrorCode")) ??
              "transport-failed"),
        ];
      }
    }
    // The cause splits a phase only where the phase alone mixes upstream and
    // own work (embedding wait vs our reads, which tool, which media kind).
    const cause = canonicalSlowCause(field("slowCause"));
    return typeof cause === "string" ? [phase, cause] : [phase];
  }

  if (message === WS_IDENTITY_MISSING) {
    const identityMode = field("identityMode");
    return typeof identityMode === "string"
      ? [
          identityMode,
          field("originRelation"),
          field("leadCookieState"),
          field("leadQueryState"),
          field("sessionCookieState"),
          field("hasQueryToken"),
        ]
      : undefined;
  }

  // One class per refusal shape. Request ids, retry linkage and timings
  // split every attempt of one stuck client into its own row (2026-12-02: 9
  // rows, 12 occurrences, one cause); they stay in the stored sample.
  if (message === WS_UPGRADE_FAILED) {
    const status = field("status");
    const source = field("socketAuthSource");
    return typeof status === "number" && typeof source === "string"
      ? [status, source, field("browserHandshake"), field("requestedChannel")]
      : undefined;
  }

  if (message === HUB_WS_ERROR) {
    const channel = field("channel");
    const detail = field("error");
    const event =
      field("signalEvent") ??
      (typeof channel === "string" ? channel.split("/")[3] : null);
    const phase =
      field("hubFailurePhase") ??
      (field("everOpened") === false ? "handshake" : null);
    const kind =
      field("hubFailureKind") ??
      (typeof detail === "string" ? classifyHubWsFailure(detail) : null);
    if (
      typeof event !== "string" ||
      !phase ||
      !kind ||
      kind === "unclassified"
    ) {
      return undefined;
    }
    return [event, phase, kind, field("drainRequested")];
  }

  const scraperRecovered = SCRAPER_RECOVERIES.has(message);
  if (message === SCRAPER_FAILURE || scraperRecovered) {
    const attempts = fields.get("phases");
    if (field("provider") !== "scrappey" || !Array.isArray(attempts)) {
      return undefined;
    }
    const last: LoggerMetadata = attempts.at(-1);
    // A scrape followed by a conversion failure has a successful last attempt.
    if (
      !isEvidenceRecord(last) ||
      !("ok" in last) ||
      last.ok !== scraperRecovered
    ) {
      return undefined;
    }
    const failures = attempts.flatMap((attempt: LoggerMetadata) => {
      if (!isEvidenceRecord(attempt)) {
        return [];
      }
      const sample = new Map<string, LoggerMetadata>(Object.entries(attempt));
      const stage = sample.get("failureStage");
      if (sample.get("ok") !== false || typeof stage !== "string") {
        return [];
      }
      const observed = (key: string): EvidenceValue =>
        evidenceValue(sample.get(key));
      return [
        observed("mode"),
        stage,
        observed("upstreamStatus"),
        observed("targetStatusCode"),
        observed("solutionVerified"),
        observed("deadlineFired"),
        observed("transportCode"),
        observed("proxyBodyRead"),
        observed("proxyBodyStatus"),
        observed("invalidTargetStatusShape"),
      ];
    });
    if (failures.length === 0) {
      return undefined;
    }
    const target = "targetUrlEvidence" in last && last.targetUrlEvidence;
    const relation =
      isEvidenceRecord(target) && "reportedRelation" in target
        ? target.reportedRelation
        : undefined;
    // A verified 200 on another target can represent a redirect or an
    // interstitial. Keep it distinguishable from recovery of the original URL.
    if (
      scraperRecovered &&
      (relation === "different-origin" ||
        relation === "different-path" ||
        relation === "different-query")
    ) {
      return [...failures, relation];
    }
    return failures;
  }

  if (BROWSER_TRANSPORT.test(message)) {
    const kind = field("networkFailureKind");
    if (field("responseReceived") !== false || typeof kind !== "string") {
      return undefined;
    }
    return [
      kind,
      field("failurePhase"),
      field("preRequestFailure"),
      field("keepalive"),
      field("hiddenTabRecovered") === true,
      field("leadNetworkPattern") === "per-request-rotation",
    ];
  }

  if (BROWSER_CALL_FAILED.test(message)) {
    const kind = field("networkFailureKind");
    if (field("failurePhase") !== "response-body") {
      return undefined;
    }
    if (typeof kind === "string") {
      return [kind, "response-body", field("status"), field("keepalive")];
    }
    const key = field("errorKey");
    return field("responseReceived") === true && typeof key === "string"
      ? [
          "response",
          key,
          field("status"),
          field("causeKey"),
          field("responseTypeMissing") === true,
        ]
      : undefined;
  }

  if (message === NON_JSON_RESPONSE) {
    const endpoint = normalizeEndpointTemplate(field("endpoint"));
    const status = field("status");
    const contentType = field("contentType");
    return endpoint && typeof status === "number"
      ? [
          endpoint,
          status,
          typeof contentType === "string"
            ? (contentType.split(";", 1)[0]?.trim().toLowerCase() ?? null)
            : null,
          field("responseType"),
          field("proxyTimingStage"),
          field("haUpstreamObserved") === true,
          field("hasVibeCors") === true,
          field("networkFilter"),
          field("redirected") === true,
        ]
      : undefined;
  }

  if (message.startsWith(RESOURCE_LOAD_PREFIX)) {
    const tag = field("tag");
    const failureKind = field("resourceFailureKind");
    if (typeof tag !== "string" || typeof failureKind !== "string") {
      return undefined;
    }
    const applicationBundle = field("applicationBundle") === true;
    const resourceOrigin = field("resourceOrigin");
    const responseStatus = field("responseStatus");
    const resourceOwner = field("resourceOwner");
    if (tag === "link" && resourceOwner === "Google Translate") {
      return [
        tag,
        resourceOwner,
        failureKind,
        responseStatus,
        field("responseSource"),
      ];
    }
    // A genuinely broken non-bundle same-origin asset (HTTP 4xx/5xx) keeps its
    // path so missing static images or broken media routes stay distinct.
    const brokenSameOriginAsset =
      !applicationBundle &&
      resourceOrigin === "same-origin" &&
      typeof responseStatus === "number" &&
      responseStatus >= 400
        ? (field("imageUrl") ?? field("resource"))
        : null;
    return [
      tag,
      applicationBundle,
      resourceOrigin,
      failureKind,
      responseStatus,
      field("responseSource"),
      field("recoveredLater"),
      field("recheckInterruptedBy"),
      field("foreignElement") === true,
      brokenSameOriginAsset,
    ];
  }

  if (WS_DROPS.has(message)) {
    if (
      message === WS_VISITOR_NETWORK_OUTAGE &&
      fingerprintFields([fields.get("visitorNetworkCheck")]).get("verdict") ===
        "visitor-network"
    ) {
      // The verdict describes the later outage, irrespective of how the
      // original socket closed. Keep both receipts in the occurrence.
      return [];
    }
    const code = field("code");
    const observed = field("dropCause");
    // Older pages still post this shape. Infer the background or offline
    // class only when the sample says the socket had actually opened.
    const legacyEstablished =
      code === 1006 && typeof field("connectedForMs") === "number";
    const cause =
      observed ??
      (legacyEstablished && field("online") === false
        ? "browser-offline"
        : legacyEstablished &&
            field("online") === true &&
            field("hiddenAtClose") === true
          ? "background-tab"
          : null);
    if (typeof cause !== "string" || typeof code !== "number") {
      return undefined;
    }
    return [cause === "background-suspended" ? "background-tab" : cause, code];
  }

  if (CHUNK_REPORTS.has(message)) {
    const kind = field("chunkFailKind");
    if (kind !== "error" && kind !== "timeout" && kind !== "missing") {
      return undefined;
    }
    const before = field("buildIdBefore");
    const after = field("buildIdAfter");
    return [
      kind,
      field("source"),
      field("online"),
      field("resourceFailureKind"),
      field("responseStatus"),
      field("responseSource"),
      field("firstFailKind"),
      field("firstResponseStatus"),
      field("recoveredByReload"),
      field("retriedAssetStatus"),
      field("retriedAssetFailureKind"),
      field("timeoutBeforeLoaderLimit"),
      typeof before === "string" && typeof after === "string"
        ? before !== after
        : null,
    ];
  }

  // One row per box for as long as the vendor's condition lasts. The UTC day
  // used to be part of the group, so every day left a row behind that could
  // never recur and never be closed (prod 2026-12-27: 21 open rows, two boxes).
  // The history per day is in error_log_daily, the last windows in the
  // occurrence evidence.
  if (isHostCpuStealVendorWarning(message)) {
    return [field("vendor"), field("box")];
  }

  if (message === EDGE_READINESS_HOST_CPU_STEAL) {
    // Journal and Caddy details describe the same class and stay in the
    // stored sample.
    const node = field("reportedBy");
    return node === "s1" || node === "s2" ? [node] : undefined;
  }

  if (message === CRON_PROFILE_STALL) {
    const timer = fingerprintFields([fields.get("timerAlignedStall")]);
    const samples = timer.get("samples");
    // A broad profile can overlap a timer stall without sampling it. Keep
    // those receipts separate from confirmed stacks through future reopens.
    return typeof samples === "number"
      ? [
          samples > 0
            ? "timer-with-aligned-profile"
            : "timer-without-aligned-profile",
        ]
      : undefined;
  }

  if (EVENT_LOOP_REPORTS.has(message)) {
    const cause = field("schedulerEvidence");
    if (typeof cause !== "string") {
      return undefined;
    }
    const uptime = field("uptime");
    const evidence = [cause, field("profileEvidence")];
    // The same scheduler and profiler readings can occur during boot and
    // under live traffic. A later stall must not replace the first-minute sample.
    if (typeof uptime === "number" && uptime >= 60) {
      evidence.push("uptime-at-least-60s");
    }
    return evidence;
  }

  if (message === SKILL_LOOKUP_REFUSAL) {
    const detail = fields.get("refusalDetail");
    if (
      !isEvidenceRecord(detail) ||
      !("reason" in detail) ||
      detail["reason"] !== "invalid-id-shape"
    ) {
      return undefined;
    }
    const {
      reason,
      source,
      refererPage,
      containsWhitespace,
      containsPathSeparator,
    } = detail;
    return [
      reason,
      typeof source === "string" ? source : null,
      typeof refererPage === "string" ? refererPage : null,
      field("isPublic"),
      field("idShape"),
      field("hasExplicitVariant"),
      containsWhitespace === true,
      containsPathSeparator === true,
    ];
  }

  if (message.startsWith(DOM_GUARD_PREFIX)) {
    const operation = field("operation");
    const resolution = field("resolution");
    if (typeof operation !== "string" || typeof resolution !== "string") {
      return undefined;
    }
    // First-occurrence (`summary: false`) and follow-up (`summary: true`)
    // reports on the same page describe the same unverified repair class
    // (prod RjaFmP1lp2iRyfQV + 0pLeLhGOgQKHDuyP). Keep `summary` in metadata
    // without splitting one bug into two groups.
    return [
      operation,
      resolution,
      field("translatedClass") === true,
      field("extensionMarkers"),
    ];
  }

  if (message === CHAT_ERROR_BUBBLE) {
    if (field("component") !== "ErrorMessageBubble") {
      return undefined;
    }
    // A structured error payload repeats the stream's error key; a plain one
    // leaves it null. The payload format is transport detail: one providerBusy
    // cause split into a plain and a structured group (prod CGf7G41KjkZFcqs2,
    // UHmaxfxkWu11OrUY, 2026-12-17). Only a structured key that names a
    // different error keeps its own group.
    const streamErrorKey = field("streamErrorKey");
    const structuredErrorKey = field("structuredErrorKey");
    const shape = [
      field("errorType"),
      streamErrorKey,
      structuredErrorKey === streamErrorKey ? null : structuredErrorKey,
      field("presentedErrorCode"),
      field("localOnly") === true,
      field("followsPartialAnswer") === true,
    ];
    // The server's presented cause (translation key or abort reason): an
    // overloaded model and a dropped connection share one error shape.
    const cause = field("streamErrorCause");
    return typeof cause === "string" ? [...shape, cause] : shape;
  }

  if (message === UNCENSORED_ROUTE_FILTER) {
    // The provider refusal is the same when the replacement succeeds or
    // fails. The paired replacement outcome stays in recent_evidence.
    return [field("apiProvider"), field("providerModel"), field("kind")];
  }

  if (ROUTE_FAILOVER_REPORTS.has(message)) {
    return [
      field("apiProvider"),
      field("providerModel"),
      field("kind"),
      field("recovered") === true ? "recovered" : field("ending"),
    ];
  }

  return undefined;
}

/**
 * Group foreign-source uncaught errors and unhandled rejections (browser
 * extensions, injected globals, opaque cross-origin scripts) by their
 * attributed source class instead of splitting one row per user extension ID,
 * minified error class name, or browser-specific error wording. Every report
 * is still persisted with its full metadata and stack trace.
 */
function foreignSourceEvidence(
  message: string,
  metadata: readonly LoggerMetadata[],
): EvidenceValue[] | undefined {
  if (
    !message.startsWith(CLIENT_UNCAUGHT_PREFIX) &&
    !message.startsWith(CLIENT_REJECTION_PREFIX)
  ) {
    return undefined;
  }
  const fields = new Map(
    metadata.filter(isEvidenceRecord).flatMap((entry) => Object.entries(entry)),
  );
  const field = (key: string): EvidenceValue => {
    const value = fields.get(key);
    return typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
      ? value
      : null;
  };
  const errorSource = field("errorSource");
  const translationFailure = field("chromeIosTranslationFailure");
  if (
    errorSource === "third-party-script" &&
    (translationFailure === "startup" ||
      translationFailure === "rejection" ||
      translationFailure === "recursion" ||
      translationFailure === "translate-html-request")
  ) {
    return ["browser-translator", "google", "chrome-ios", translationFailure];
  }
  if (typeof errorSource !== "string" || !isForeignErrorSource(errorSource)) {
    return undefined;
  }
  const source =
    field("source") ??
    (message.startsWith(CLIENT_REJECTION_PREFIX)
      ? "unhandledrejection"
      : "window.onerror");
  if (errorSource === "browser-extension") {
    const scheme =
      field("extensionScheme") ??
      ((): string | null => {
        const origin = field("extensionOrigin");
        if (typeof origin !== "string") {
          return null;
        }
        const colon = origin.indexOf("://");
        return colon > 0 ? origin.slice(0, colon) : null;
      })();
    // A known extension keeps its own row (MetaMask vs Urban VPN stay
    // distinguishable); unknown ids collapse per scheme so one row per user
    // extension cannot pile up.
    const identity = [
      "browser-extension",
      source,
      field("extensionName") ?? scheme,
    ];
    const failure = browserExtensionFailureKind(message);
    return failure ? [...identity, failure] : identity;
  }
  if (errorSource === "injected-global") {
    const global = field("injectedGlobal");
    const injector = field("injectedBy");
    const identity = ["injected-global", source, global];
    if (
      (global === "CONFIG" && injector === X_IOS_CONFIG_INJECTOR) ||
      (global === "__firefox__" && injector === BRAVE_IOS_READER_INJECTOR)
    ) {
      return [...identity, injector];
    }
    return identity;
  }
  // The hint is a small closed set of likely causes; keep it in the key so a
  // missing-CORS script is never merged with a WebView/extension injection.
  return ["opaque-cross-origin", source, field("opaqueErrorHint")];
}

/**
 * Web Storage disabled by the browser (src/vibe/ui/web/lib/storage.ts): one
 * row per environment (named in the message), area and failure kind. The
 * route and the first key that touched storage are per page view and stay
 * only on the stored sample.
 */
const STORAGE_DISABLED =
  /^\[client\] \[storage\] (localStorage|sessionStorage) disabled by the browser \(([\w-]+)\)/;

function storageDisabledEvidence(
  message: string,
  metadata: readonly LoggerMetadata[],
): EvidenceValue[] | undefined {
  const match = STORAGE_DISABLED.exec(message);
  if (!match) {
    return undefined;
  }
  const fields = new Map(
    metadata.filter(isEvidenceRecord).flatMap((entry) => Object.entries(entry)),
  );
  const field = (key: string): EvidenceValue => {
    const value = fields.get(key);
    return typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
      ? value
      : null;
  };
  return [
    match[1] ?? null,
    match[2] ?? null,
    field("errorName"),
    field("disabledAreas"),
  ];
}

/**
 * Fingerprint for high-volume reports with an explicit failure classification.
 * Legacy reports missing that classification keep the general fingerprint.
 */
export function fingerprintFromEvidence(
  level: ErrorLogLevel,
  errorType: string | null,
  message: string,
  metadata: readonly LoggerMetadata[],
  occurrence?: Readonly<Record<string, EvidenceValue>> | null,
): string | undefined {
  if (message.startsWith(DAILY_TASK_MISSED)) {
    const fields = fingerprintFields(metadata);
    const taskId = fingerprintField(fields.get("taskId"));
    const scheduledAt = fingerprintField(fields.get("scheduledAt"));
    if (typeof taskId === "string" && typeof scheduledAt === "string") {
      return createHash("sha256")
        .update(
          JSON.stringify([
            "evidence",
            DAILY_TASK_MISSED,
            level,
            taskId,
            scheduledAt.slice(0, 10),
          ]),
        )
        .digest("base64url")
        .slice(0, 16);
    }
  }
  if (message.startsWith(TASK_DURATION_BREACH)) {
    const fields = fingerprintFields(metadata);
    const taskName = fingerprintField(fields.get("taskName"));
    const limitMs = fingerprintField(fields.get("maxDurationMs"));
    if (
      fields.get("limit") === "duration" &&
      typeof taskName === "string" &&
      typeof limitMs === "number"
    ) {
      // The guard can discover the same duration breach before dispatch,
      // after billing, or during a sweep. Preserve the observed phase and
      // elapsed time on the sample and group by the route and actual ceiling.
      return createHash("sha256")
        .update(
          JSON.stringify([
            "evidence",
            "task-duration-breach",
            level,
            taskName,
            limitMs,
          ]),
        )
        .digest("base64url")
        .slice(0, 16);
    }
  }
  if (message.startsWith(TASK_BUDGET_BREACH)) {
    const fields = fingerprintFields(metadata);
    const scope = fingerprintField(fields.get("scope"));
    const capKey = fingerprintField(fields.get("capKey"));
    const phase = fingerprintField(fields.get("enforcementPhase"));
    const taskId = fingerprintField(fields.get("taskId"));
    if (scope && capKey && phase && taskId) {
      const spent = fields.get("spent");
      const cap = fields.get("cap");
      // An exhausted cap can be observed before dispatch and after billing.
      // Keep projected next-step refusals distinct from an exhausted cap.
      const cause =
        typeof spent === "number" && typeof cap === "number" && spent >= cap
          ? "cap-reached"
          : phase;
      return createHash("sha256")
        .update(
          JSON.stringify([
            "evidence",
            "task-budget-breach",
            level,
            scope,
            capKey,
            cause,
            taskId,
          ]),
        )
        .digest("base64url")
        .slice(0, 16);
    }
  }
  const storageEvidence = storageDisabledEvidence(message, metadata);
  if (storageEvidence) {
    return createHash("sha256")
      .update(
        JSON.stringify([
          "evidence",
          "storage-disabled",
          level,
          storageEvidence,
        ]),
      )
      .digest("base64url")
      .slice(0, 16);
  }
  if (message.startsWith(MAIL_DELIVERY_POLICY_BLOCK)) {
    const reason = evidenceValue(fingerprintFields(metadata).get("reason"));
    if (typeof reason === "string") {
      // One alert per provider block. Recipient counts and bounce ages
      // change on every alert and split one S3150 block into a new group
      // per alert (prod Z5Q6Q8hsOxRduSPX, OZQRQBRZmtwilvPG, eykBXYKItfJeFv7b).
      return createHash("sha256")
        .update(
          JSON.stringify([
            "evidence",
            "mail-delivery-policy",
            level,
            message,
            reason,
          ]),
        )
        .digest("base64url")
        .slice(0, 16);
    }
  }
  if (message.startsWith("[TTS] ")) {
    const fields = fingerprintFields(metadata);
    const provider = evidenceValue(fields.get("provider"));
    const failureClass = evidenceValue(fields.get("providerFailureClass"));
    if (typeof provider === "string" && typeof failureClass === "string") {
      return createHash("sha256")
        .update(
          JSON.stringify([
            "evidence",
            "tts-provider",
            level,
            provider,
            failureClass,
          ]),
        )
        .digest("base64url")
        .slice(0, 16);
    }
  }
  const foreignEvidence = foreignSourceEvidence(message, metadata);
  if (foreignEvidence) {
    return createHash("sha256")
      .update(
        JSON.stringify(["evidence", "foreign-source", level, foreignEvidence]),
      )
      .digest("base64url")
      .slice(0, 16);
  }
  if (
    !BROWSER_TRANSPORT.test(message) &&
    !BROWSER_CALL_FAILED.test(message) &&
    message !== NON_JSON_RESPONSE &&
    !EDGE_INCOMPLETE_RESPONSE.test(message) &&
    message !== EDGE_READINESS_HOST_CPU_STEAL &&
    !message.startsWith(RESOURCE_LOAD_PREFIX) &&
    !WS_DROPS.has(message) &&
    !WS_CHANNEL_FAILURES.has(message) &&
    !CHUNK_REPORTS.has(message) &&
    !EVENT_LOOP_REPORTS.has(message) &&
    !isHostCpuStealVendorWarning(message) &&
    !PROVIDER_ERROR_PARTS.has(message) &&
    message !== STREAM_ERROR &&
    !message.startsWith(`${STREAM_ERROR}: `) &&
    message !== MODELSLAB_RETRY_EXHAUSTED &&
    message !== STT_UPSTREAM_ERROR &&
    message !== PROVIDER_ERROR_FINISH &&
    message !== PROVIDER_CONTENT_FILTER &&
    !CHAT_PARENT_REPORTS.has(message) &&
    message !== PROXY_BODY_READ_FAILURE &&
    !UPSTREAM_RETRY_OPEN_FAILURE.test(message) &&
    !UPSTREAM_STREAM_ATTEMPT_FAILURE.test(message) &&
    message !== NANO_GPT_WIRE_ERROR_FINISH &&
    message !== TURN_WITHOUT_ANSWER &&
    message !== ROUTE_WITHOUT_ANSWER &&
    message !== CHAT_DELETE_CACHE_MISS &&
    !TTS_PLAYBACK_ERRORS.test(message) &&
    message !== REDIS_WARMUP &&
    message !== VIDEO_TERMINAL_FAILURE &&
    message !== WS_SUBSCRIBE_DENIED &&
    message !== IMAGE_NOT_FOUND &&
    message !== STREAM_NETWORK_FAILURE &&
    !STREAM_REQUEST_FAILURES.has(message) &&
    !STREAM_ROLLBACKS.has(message) &&
    message !== STREAM_UPLOAD_BLOCKED &&
    message !== REMOTE_INLINE_TIMEOUT &&
    !WS_IDLE_CLOSES.has(message) &&
    message !== PROTECTED_CONTEXT_OVERFLOW &&
    message !== PROMPT_CONTEXT_REFUSAL &&
    message !== SKILL_LOOKUP_REFUSAL &&
    message !== SCRAPER_FAILURE &&
    message !== SCRAPER_SITE_REFUSAL &&
    message !== OPENROUTER_IMAGE_FAILURE &&
    message !== OPENROUTER_IMAGE_REFUSAL &&
    message !== OPENROUTER_VIDEO_SUBMIT_FAILURE &&
    !AIMLAPI_ACCOUNT_RESTRICTIONS.has(message) &&
    !AIMLAPI_IMAGE_FAILURES.has(message) &&
    message !== IMAGE_ALL_BLACK &&
    message !== QUOTA_ROUTE_STATE_CHANGED &&
    message !== RUN_CODE_STOPPED &&
    message !== RUN_CODE_SANDBOX_GAP &&
    message !== ANSWER_MISSING_FILE &&
    message !== VENICE_VIDEO_RETRIEVE_FAILURE &&
    message !== COMPACTING_SUMMARIZER_RUNNING &&
    message !== COMPACTING_OUTPUT_BUDGET &&
    message !== MID_STREAM_COMPACTING_FAILED &&
    message !== IMAGE_ROUTE_FAILOVER &&
    message !== INVALID_MODEL_TOOL_ARGS &&
    message !== TOOL_CALL_FAILED &&
    message !== TOOL_CALLS_JSON_FAILURE &&
    !TOOL_MARKUP_UNPARSED.test(message) &&
    !GUEST_LEAD_DEADLINE_REPORTS.has(message) &&
    message !== GUEST_GEO_LOOKUP_LATE &&
    !PROXY_RENDERER_UNREACHABLE.has(message) &&
    message !== UPSTREAM_HTTP_FAILURE &&
    message !== TOOL_PERMISSION_REFUSAL &&
    message !== MICROPHONE_UNAVAILABLE &&
    !SCRAPER_RECOVERIES.has(message) &&
    message !== HUB_WS_ERROR &&
    message !== WS_UPGRADE_FAILED &&
    message !== WS_IDENTITY_MISSING &&
    message !== AIML_API_ERROR &&
    !PROVIDER_API_ERROR.test(message) &&
    message !== SLOW_TURN_PHASE &&
    !SLOW_UPSTREAM_WAIT.test(message) &&
    message !== OPENUNCENSORED_ATTEMPT_ESTIMATE &&
    message !== UPSTREAM_STEP_ESTIMATE &&
    !OPENUNCENSORED_STEP_ESTIMATES.has(message) &&
    !INDEXED_DB_FAILURE.test(message) &&
    !WEB_STORAGE_FAILURE.test(message) &&
    message !== NOWPAYMENTS_SIGNATURE_FAILURE &&
    message !== PAYMENT_REVERSAL_UNRECOVERED &&
    message !== PROTECTIVE_REFUND_WHOP_NON_OK &&
    !PROTECTIVE_REFUND_BALANCE_WAITS.has(message) &&
    !REMOTE_MEDIA_LOAD_FAILED.test(message) &&
    !MEDIA_VISION_FAILED.test(message) &&
    message !== OPENROUTER_VIDEO_REFUSAL_COST_UNVERIFIED &&
    message !== VIDEO_GEN_START_IMAGE_REQUIRED &&
    message !== UNCENSORED_AI_INTERRUPTED_FLAT_ESTIMATE &&
    message !== CONTEXT_OVERFLOW_BREAKDOWN &&
    !ROUTE_FAILOVER_REPORTS.has(message) &&
    !message.startsWith(DOM_GUARD_PREFIX) &&
    message !== CHAT_ERROR_BUBBLE
  ) {
    return undefined;
  }
  const evidence = getEvidence(message, metadata, occurrence);
  if (!evidence) {
    return undefined;
  }
  // A guest lead creation and a lookup stay apart even in the same pool phase:
  // a group shows the title of its first row, so three served lookups once read
  // as three lost guests (prod cELCsPrGcbx8SX33, 2026-12-27 03:17).
  let groupMessage = message;
  if (message === OPENUNCENSORED_BUSY && level === "warn") {
    groupMessage = OPENUNCENSORED_INTERRUPTED;
  } else if (message.startsWith(`${STREAM_ERROR}: `)) {
    groupMessage = STREAM_ERROR;
  } else if (message === NANO_GPT_WIRE_ERROR_FINISH) {
    groupMessage =
      evidence[0] === "malformed_tool_call"
        ? NANO_GPT_WIRE_MALFORMED
        : PROVIDER_ERROR_PART;
  } else if (
    message === NANO_GPT_API_ERROR &&
    evidence[0] === "malformed_tool_call"
  ) {
    groupMessage = NANO_GPT_WIRE_MALFORMED;
  } else if (message === ROUTE_EMPTY_WITHOUT_ALTERNATE) {
    // The existing group already distinguishes no-other-route by its ending.
    // Keep that identity when the emitted message names the actual outcome.
    groupMessage = ROUTE_REPEATED_EMPTY;
  } else if (
    EDGE_INCOMPLETE_RESPONSE.test(message) &&
    (evidence[0] === EDGE_RELAY_WRITER_CLOSED ||
      evidence[0] === EDGE_PUBLIC_WRITER_CLOSED)
  ) {
    // Both TCP peer-close errors and an HTTP/2 stream closure describe the
    // same failed write to the immediate consumer. Keep the wire reason in
    // the sample and distinguish the public writer from the relay writer.
    groupMessage = evidence[0];
  } else if (isHostCpuStealVendorWarning(message)) {
    groupMessage = HOST_CPU_STEAL_VENDOR_WARNING;
  } else if (TTS_PLAYBACK_ERRORS.test(message)) {
    groupMessage = message.replace(/\bchunk \d+\b/i, "chunk");
  }
  // The typed response supplies the class. The browser error wrapper can
  // change its constructor name across releases.
  const groupErrorType =
    STREAM_REQUEST_FAILURES.has(message) ||
    TTS_PLAYBACK_ERRORS.test(message) ||
    (message === WS_VISITOR_NETWORK_OUTAGE && evidence.length === 0) ||
    groupMessage === STREAM_ERROR
      ? null
      : errorType;
  return createHash("sha256")
    .update(
      JSON.stringify([
        "evidence",
        level,
        groupErrorType,
        groupMessage,
        evidence,
      ]),
    )
    .digest("base64url")
    .slice(0, 16);
}
