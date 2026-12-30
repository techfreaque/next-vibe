/** Coalesce server errors and deliver the durable local queue to PostgreSQL. */

import "server-only";

import { createHash } from "node:crypto";
import { join } from "node:path";
import { setInterval } from "node:timers";

import type { CountryLanguage } from "../core/i18n/core/config";
import { checkoutTimeoutEvidence } from "../database/checkout-evidence";
import { resolveEffectiveDatabaseUrl } from "../database/effective-url";
import {
  DATABASE_UNAVAILABLE,
  databaseUnavailableEvidence,
} from "../database/error-diagnostics";
import { pgCancellationEvidence } from "../database/pg-result-diagnostics";
import type { DbTransaction } from "../database/utils/repository-helpers";
import { RunningTaskRegistry } from "../tasks/watchdog/registry";
import {
  errorLogs,
  MAX_MESSAGE_LENGTH,
  MAX_STACK_LENGTH,
  type OccurrenceEvidence,
  RECENT_EVIDENCE_LIMIT,
} from "./error-monitor/db";
import { openErrorSpool, type PendingLog } from "./error-spool";
import {
  fingerprintFromEvidence,
  INVALID_MODEL_TOOL_ARGS,
  TOOL_CALL_FAILED,
} from "./fingerprint-evidence";
import {
  fingerprintFields,
  fingerprintFromSource,
  normalizeEndpointTemplate,
} from "./fingerprint-identity";
import { hostBoxLabel } from "./host-box";
import {
  formatHostCpuStealWarningMessage,
  isHostCpuStealVendorWarning,
} from "./host-cpu-steal";
import { httpRefusalFingerprint } from "./http-refusal";
import { REFUSAL_DETAIL_LOG_KEY } from "./refusal-detail";
import {
  HTTP_VALIDATION_DETAIL_KEY,
  SECURITY_REJECTION_DETAIL_KEY,
} from "./security-event";
import { serializeLogValue } from "./serialize";
import { sanitizeLogText } from "./telemetry-privacy";
import { type ErrorLogLevel, type LoggerMetadata } from "./types";

/** Truncate a string to maxLen, appending "..." if truncated */
function truncate(str: string | undefined | null, maxLen: number): string {
  if (!str) {
    return "";
  }
  if (str.length <= maxLen) {
    return str;
  }
  return `${str.slice(0, maxLen - 3)}...`;
}

function isMetadataRecord(
  value: LoggerMetadata,
): value is Readonly<Record<string, LoggerMetadata>> {
  return (
    value !== null &&
    typeof value === "object" &&
    !(value instanceof Error) &&
    !(value instanceof Date) &&
    !Array.isArray(value)
  );
}

/** Extract a short stack trace (first few frames) */
function extractStack(error: LoggerMetadata | undefined): string | undefined {
  if (error instanceof Error && error.stack) {
    return truncate(sanitizeLogText(error.stack), MAX_STACK_LENGTH);
  }
  return undefined;
}

/** Extract error type from metadata */
function extractErrorType(
  error: LoggerMetadata | undefined,
): string | undefined {
  if (error instanceof Error) {
    return error.constructor.name;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    !(error instanceof Date) &&
    !Array.isArray(error) &&
    "errorType" in error &&
    typeof error.errorType === "string"
  ) {
    return error.errorType;
  }
  return undefined;
}

/** Bounded machine-readable evidence from top-level exceptions and their causes. */
function errorDiagnostics(error: Error): LoggerMetadata[] {
  const chain: LoggerMetadata[] = [];
  let current: Error | undefined = error;
  while (current && chain.length < 4) {
    const status =
      "statusCode" in current
        ? current.statusCode
        : "status" in current
          ? current.status
          : undefined;
    chain.push({
      name: current.constructor.name,
      // The top error's message is the row message; a cause's message is
      // otherwise lost when the top message is long (a Drizzle "Failed
      // query: select ..." hid "Query read timeout" on prod, 2026-11-25).
      message:
        chain.length > 0 && current.message
          ? truncate(sanitizeLogText(current.message), 200)
          : undefined,
      code:
        "code" in current &&
        typeof current.code === "string" &&
        /^(?:[A-Z][A-Z0-9_]{1,39}|[0-9A-Z]{5})$/.test(current.code)
          ? current.code
          : undefined,
      status:
        typeof status === "number" &&
        Number.isInteger(status) &&
        status >= 100 &&
        status <= 599
          ? status
          : undefined,
      constraint:
        "constraint" in current &&
        typeof current.constraint === "string" &&
        /^[a-z_][a-z0-9_]{0,62}$/.test(current.constraint)
          ? current.constraint
          : undefined,
    });
    current = current.cause instanceof Error ? current.cause : undefined;
  }
  return chain;
}

/** Extract error message from various error shapes */
function extractMessage(
  message: string,
  error: LoggerMetadata | undefined,
): string {
  let fullMessage = message;
  if (error instanceof Error && error.message) {
    fullMessage = `${message}: ${error.message}`;
  } else if (typeof error === "string") {
    fullMessage = `${message}: ${error}`;
  }
  return truncate(sanitizeLogText(fullMessage), MAX_MESSAGE_LENGTH);
}

/**
 * Metadata keys left out of every fingerprint (callers add their own on top).
 * `locale` split one bug into one row per UI language; `payload` is the raw
 * request input (attacker controlled on a sweep: one row per probe).
 */
const BASE_FINGERPRINT_IGNORE_KEYS: ReadonlySet<string> = new Set([
  "locale",
  "payload",
  // Per-occurrence detail of a business refusal (out of credits, daily free
  // limit): model, thread, translated message, amounts. 2026-11-27: one
  // refusal class split into 47 "[AiStream] Setup failed" rows (one per
  // model x message x folder). The class keys stay at the top level; the row
  // keeps the latest detail and counts occurrences.
  REFUSAL_DETAIL_LOG_KEY,
  SECURITY_REJECTION_DETAIL_KEY,
  HTTP_VALIDATION_DETAIL_KEY,
  "httpCaller",
  "htmlConversionDetail",
  // Provider job ids are per-occurrence (2026-12-14: 39 AI/ML API Seedream
  // groups of one occurrence each, split only by providerJobId). The id stays
  // in the stored row metadata for vendor support.
  "providerJobId",
  "previousProviderJobId",
  // Email recipient and subject are per-occurrence (2026-12-20: 23 "Failed to
  // send email" groups for one SMTP rate-limit outage, split by recipient
  // address and per-country subject). Both stay in the stored sample metadata.
  "recipient",
  "to",
  "subject",
]);

/**
 * Replace the per-occurrence parts of a string (ids, numbers, timestamps,
 * addresses) with placeholders, so one error class gets one fingerprint.
 * 2026-11-18: 2,499 unresolved rows on prod, most of them one class split by
 * a user id in the message ("User <uuid> lacks required roles"), a thread id
 * or a credit balance in metadata. Applied to the fingerprint input only: the
 * stored message and metadata keep the full detail.
 *
 * Integers of up to 3 digits stay (status codes, error counts, small enums);
 * longer integers and every decimal become `<n>`.
 */
const MEASUREMENT_WITH_UNIT =
  /(?<![\w.])\d+(?:[.,]\d+)*\s?(?:%|ms|s|kb|mb|gb|tokens?|chars?|credits?|x)(?![\w%])/gi;

export function normalizeForFingerprint(input: string): string {
  return (
    input
      .replace(
        /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
        "<uuid>",
      )
      // Masked addresses ("ba***@bg2000.at"): the * broke the plain rule,
      // so a login failure got one row per address (2026-11-27 web lane).
      .replace(/[\w.+*-]*\*+[\w.+*-]*@[\w-]+(?:\.[\w-]+)+/g, "<email>")
      .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "<email>")
      .replace(
        /\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?/g,
        "<ts>",
      )
      .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, "<ip>")
      // Drizzle "Failed query" messages: the number of bound placeholders,
      // multi-row VALUES tuples, and the params dump vary per call
      // (`in ($1, $2, $3)`, `values ($1, $2, $3), ($4, $5, $6)`, and
      // JSON-escaped `\\nparams: ...` inside metadata), which split one DB
      // outage into many singleton fingerprints (2026-12-14 & 2026-12-21).
      .replace(
        /\(\$\d+(?:,\s*\$\d+)*\)(?:\s*,\s*\(\$\d+(?:,\s*\$\d+)*\))*/g,
        "($<list>)",
      )
      .replace(/(\n|\\n)params: (?:\\(?!n)|[^|\n"])*/g, "$1params: <p>")
      // URL query strings carry tokens, cache busters and tracking ids
      .replace(/\?[\w%.[\]-]+=[^\s"'\\)]*/g, "?<q>")
      // Zod echoes the rejected value: `(received "...")`
      .replace(/\(received [^)]*\)/g, "(received <v>)")
      // A number with a unit is a measurement of this occurrence ("77%
      // steal", "took 850ms", "1,200 tokens"): one row per value split one
      // class (prod 2026-12-19: "[EventLoop] Lag from host CPU steal ...
      // 77%" vs "82%"). Bare 1-3 digit numbers stay (status codes).
      .replace(MEASUREMENT_WITH_UNIT, "<num>")
      // decimals before hex: 0.30000000000000004 is a number, not an id
      .replace(/\d+\.\d+/g, "<n>")
      .replace(/\b(?=[0-9a-f]*\d)[0-9a-f]{12,}\b/gi, "<hex>")
      .replace(/\d{4,}/g, "<n>")
  );
}

/**
 * Metadata numbers that name a class: HTTP/upstream statuses, error and exit
 * codes, errno, signals. Every other number in metadata is a measurement or
 * a count of this occurrence.
 */
const CLASS_NUMBER_KEY = /(?:status|statuscode|code|errno|signal)$/i;

/**
 * JSON replacer for the fingerprint input: a metadata number is kept only
 * under a class key. Measurements, counts and settings vary per occurrence;
 * the 1-3 digit rule of normalizeForFingerprint kept them, so one class
 * split into a row per value (prod 7 days to 2026-12-19: 28 messages, ~110
 * extra groups, e.g. renderer stalls by CPU ms and steal %, lifecycle
 * alerts by send cap and waiting count, NanoGPT errors by message count).
 * Numbers inside strings keep the message rules.
 */
function fingerprintNumberReplacer(
  key: string,
  value: LoggerMetadata,
): LoggerMetadata {
  return typeof value === "number" && !CLASS_NUMBER_KEY.test(key)
    ? "<num>"
    : value;
}

/**
 * Serialize metadata to a stable string for fingerprinting.
 * Uses the metadata content (minus ignored keys, values normalized) so errors
 * with different context (endpoint, feature, schedule, ...) get separate rows.
 */
function serializeMetaForFingerprint(
  allMeta: LoggerMetadata[],
  ignoreKeys: ReadonlySet<string> | undefined,
): string {
  if (allMeta.length === 0) {
    return "";
  }
  const isIgnored = (k: string): boolean =>
    BASE_FINGERPRINT_IGNORE_KEYS.has(k) || (ignoreKeys?.has(k) ?? false);
  const stable = allMeta.flatMap((m): LoggerMetadata[] => {
    if (!isMetadataRecord(m)) {
      return [m];
    }
    const out: Record<string, LoggerMetadata> = {};
    for (const [k, v] of Object.entries<LoggerMetadata>(m)) {
      if (!isIgnored(k)) {
        out[k] = v;
      }
    }
    // A record made only of ignored keys (tabId, occurrences, ...) must
    // vanish entirely, or its presence alone would split the row.
    return Object.keys(out).length > 0 ? [out] : [];
  });
  try {
    return normalizeForFingerprint(
      JSON.stringify(stable, fingerprintNumberReplacer),
    );
  } catch {
    return String(allMeta.length);
  }
}

/** Level + type + normalized message prefix: one error class. */
function fingerprintBaseKey(
  level: ErrorLogLevel,
  errorType: string | null | undefined,
  message: string,
): string {
  return `${level}:${errorType ?? "unknown"}:${normalizeForFingerprint(message).slice(0, 100)}`;
}

/** Compute a deterministic fingerprint for error grouping/deduplication */
function computeFingerprint(
  baseKey: string,
  allMeta: LoggerMetadata[],
  ignoreKeys: ReadonlySet<string> | undefined,
): string {
  const metaStr = serializeMetaForFingerprint(allMeta, ignoreKeys);
  return createHash("sha256")
    .update(`${baseKey}:${metaStr}`)
    .digest("base64url")
    .slice(0, 16);
}

/**
 * A fingerprint written less than this long ago is not written again right
 * away: repeats are summed in SQLite and land as ONE upsert when the window
 * ends. A storm of the same error (2026-11-17: ~750 forged webhooks/s) then
 * costs one row update per second instead of one per hit (CPU + table bloat).
 */
const COALESCE_MS = 1000;
/**
 * When one message (level + type + message prefix) produces more than this many
 * distinct fingerprints inside VARIANT_WINDOW_MS, its metadata varies per
 * occurrence (request ids, signatures, attacker input) and every further
 * variant is counted on one collapsed row instead of inserting a new row each.
 * The error class stays fully reported: occurrences keep counting and the
 * latest metadata is kept as the sample.
 */
const MAX_VARIANTS = 50;
const VARIANT_WINDOW_MS = 10 * 60 * 1000;
/** Bound on tracked keys so the trackers can't grow without limit. */
const MAX_TRACKED_KEYS = 5000;

type PendingRow = PendingLog;

let spool: ReturnType<typeof openErrorSpool> | undefined;
let draining = false;
let replayTimer: ReturnType<typeof setInterval> | undefined;
let nextAttempt = 0;
export const LOG_REPLAY_INTERVAL_MS = 30_000;

/** Per-database directory on the volume that outlives the container. */
export function spoolDirectory(): string {
  const directory = process.env["VIBE_ERROR_SPOOL_DIR"];
  if (directory) {
    return directory;
  }
  const target = new URL(
    resolveEffectiveDatabaseUrl(
      process.env["DATABASE_URL"] ?? "file:./data.db",
    ),
  );
  const identity = createHash("sha256")
    .update(
      JSON.stringify([
        target.protocol,
        target.host,
        target.pathname,
        target.searchParams.get("schema"),
      ]),
    )
    .digest("hex")
    .slice(0, 24);
  return join(process.cwd(), ".tmp", "error-log-spool", identity);
}

function evidenceFailure(operation: string, error: Error | string): void {
  // The host archives this line. Calling the logger here would recurse.
  const codes: string[] = [];
  let cause = error instanceof Error ? error : undefined;
  while (cause && codes.length < 4) {
    const code =
      "code" in cause &&
      typeof cause.code === "string" &&
      /^[A-Z0-9_]{2,40}$/u.test(cause.code)
        ? cause.code
        : undefined;
    codes.push(code ? `${cause.name}(${code})` : cause.name);
    cause = cause.cause instanceof Error ? cause.cause : undefined;
  }
  process.stderr.write(
    `[ERROR] Error log ${operation}: ${codes.join(" caused by ") || String(error)}\n`,
  );
}

async function drainStoredLogs(): Promise<void> {
  if (draining || Date.now() < nextAttempt) {
    return;
  }
  draining = true;
  const endReplay = RunningTaskRegistry.beginPhase(
    "error-log:spool-replay",
    50,
  );
  try {
    spool ??= openErrorSpool(spoolDirectory());
    for (;;) {
      const entry = spool.oldest();
      if (!entry) {
        return;
      }
      await upsertErrorLog(entry.row, {
        source: spool.source,
        seq: entry.seq,
        at: entry.at,
      });
      spool.acknowledge(entry.seq);
    }
  } catch (error) {
    nextAttempt = Date.now() + LOG_REPLAY_INTERVAL_MS;
    evidenceFailure(
      "replay pending",
      error instanceof Error ? error : "storage unavailable",
    );
  } finally {
    endReplay();
    draining = false;
  }
}

function publishCoalesced(): void {
  const endPublish = RunningTaskRegistry.beginPhase(
    "error-log:spool-publish",
    50,
  );
  try {
    spool ??= openErrorSpool(spoolDirectory());
    spool.publishCoalesced();
  } catch (error) {
    evidenceFailure(
      "coalesced queue pending",
      error instanceof Error ? error : "storage unavailable",
    );
  } finally {
    endPublish();
  }
  void drainStoredLogs();
  void import("./error-monitor/operational-outcome-counter")
    .then(({ replayOperationalOutcomes }) => replayOperationalOutcomes())
    .catch((error: Error) =>
      evidenceFailure("outcome replay unavailable", error),
    );
}

// Shared DOM typings can describe the server interval as a numeric handle.
function unrefTimer(handle: number | { unref(): void }): void {
  if (typeof handle === "object") {
    handle.unref();
  }
}

export function startErrorLogReplay(): void {
  if (!replayTimer) {
    replayTimer = setInterval(publishCoalesced, LOG_REPLAY_INTERVAL_MS);
    unrefTimer(replayTimer);
    publishCoalesced();
  }
}

// The oldest entry is shared by all processes on the volume. Commit the
// watermark with the write so a lost acknowledgement cannot double-count it.
export async function claimSpoolEntry(
  tx: Pick<DbTransaction, "insert">,
  source: string,
  seq: number,
): Promise<boolean> {
  const { platformKv } = await import("../agent/cortex/db");
  const { sql } = await import("drizzle-orm");
  const sequence = String(seq);
  const [claimed] = await tx
    .insert(platformKv)
    .values({ key: `error-log-spool:${source}`, value: sequence })
    .onConflictDoUpdate({
      target: platformKv.key,
      set: { value: sequence, updatedAt: sql`now()` },
      setWhere: sql`CAST(${platformKv.value} AS bigint) < ${seq}`,
    })
    .returning({ key: platformKv.key });
  return Boolean(claimed);
}

const lastWriteAt = new Map<string, number>();
const variantTracker = new Map<
  string,
  { windowStart: number; fingerprints: Set<string> }
>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;

function enqueueRow(row: PendingRow): void {
  try {
    spool ??= openErrorSpool(spoolDirectory());
    startErrorLogReplay();
    if (row.message.startsWith(DATABASE_UNAVAILABLE_MESSAGE_PREFIX)) {
      // Keep every sample available for replay before updating the group.
      spool.append(row);
      void drainStoredLogs();
      return;
    }
    const now = Date.now();
    const last = lastWriteAt.get(row.fingerprint);
    if (last !== undefined && now - last < COALESCE_MS) {
      spool.coalesce(row);
      flushTimer ??= setTimeout(() => {
        flushTimer = null;
        publishCoalesced();
      }, COALESCE_MS);
      return;
    }
    // Forgetting a key merely sends its next event directly to the ready queue.
    if (lastWriteAt.size >= MAX_TRACKED_KEYS) {
      lastWriteAt.clear();
    }
    lastWriteAt.set(row.fingerprint, now);
    spool.append(row);
    void drainStoredLogs();
  } catch (error) {
    evidenceFailure(
      "spool write failed",
      error instanceof Error ? error : "storage unavailable",
    );
    void upsertErrorLog(row).catch(() => {
      process.stderr.write(
        `[ERROR] Both error persistence sinks failed: ${JSON.stringify(row)}\n`,
      );
    });
  }
}

/**
 * Returns the fingerprint to store under: the computed one, or the message's
 * collapsed fingerprint once it has produced more than MAX_VARIANTS distinct
 * ones in the current window.
 */
function resolveFingerprint(
  baseKey: string,
  fingerprint: string,
): { fingerprint: string; collapsed: boolean } {
  const now = Date.now();
  let entry = variantTracker.get(baseKey);
  if (!entry || now - entry.windowStart >= VARIANT_WINDOW_MS) {
    if (!entry && variantTracker.size >= MAX_TRACKED_KEYS) {
      variantTracker.clear();
    }
    entry = { windowStart: now, fingerprints: new Set() };
    variantTracker.set(baseKey, entry);
  }
  if (
    entry.fingerprints.has(fingerprint) ||
    entry.fingerprints.size < MAX_VARIANTS
  ) {
    entry.fingerprints.add(fingerprint);
    return { fingerprint, collapsed: false };
  }
  return {
    fingerprint: createHash("sha256")
      .update(`${baseKey}:variants-collapsed`)
      .digest("base64url")
      .slice(0, 16),
    collapsed: true,
  };
}

/**
 * Metadata key for one occurrence's classification signals. It never takes
 * part in the fingerprint and is not kept in `metadata`; the row keeps the
 * last RECENT_EVIDENCE_LIMIT of them in `recent_evidence`, so a class can be
 * judged across occurrences instead of from its latest sample only (prod
 * uY7z3JUZO2vRi-a2: 208 refusals, one caller sample).
 */
export const OCCURRENCE_EVIDENCE_LOG_KEY = "occurrenceEvidence";

/** Split the occurrence evidence (flat primitives only) off the metadata. */
export function takeOccurrenceEvidence(meta: readonly LoggerMetadata[]): {
  meta: LoggerMetadata[];
  evidence: OccurrenceEvidence | null;
} {
  let evidence: OccurrenceEvidence | null = null;
  const rest = meta.map((item): LoggerMetadata => {
    if (
      !isMetadataRecord(item) ||
      !Object.hasOwn(item, OCCURRENCE_EVIDENCE_LOG_KEY)
    ) {
      return item;
    }
    const entries = Object.entries<LoggerMetadata>(item);
    for (const [key, value] of entries) {
      if (key !== OCCURRENCE_EVIDENCE_LOG_KEY || !isMetadataRecord(value)) {
        continue;
      }
      const signals = Object.entries<LoggerMetadata>(value);
      const flat: OccurrenceEvidence = {};
      for (const [signal, signalValue] of signals) {
        if (typeof signalValue === "string") {
          flat[signal] = truncate(sanitizeLogText(signalValue), 120);
        } else if (
          signalValue === null ||
          typeof signalValue === "number" ||
          typeof signalValue === "boolean"
        ) {
          flat[signal] = signalValue;
        }
      }
      evidence = flat;
    }
    // Own properties only (fromEntries never touches the prototype).
    const copy: { [key: string]: LoggerMetadata } = Object.fromEntries(
      entries.filter(([key]) => key !== OCCURRENCE_EVIDENCE_LOG_KEY),
    );
    return copy;
  });
  return { meta: rest, evidence };
}

/** Optional context for a persisted error log. */
export interface PersistErrorLogOptions {
  /** Request correlation from the server logger, also kept in occurrence evidence. */
  requestId?: string;
  /** Add this many occurrences at once (client-side dedup flushes a count). */
  occurrences?: number;
  /** Stack trace captured elsewhere (e.g. the browser), used when `error` has none. */
  stackTrace?: string;
  /** Error class name captured elsewhere, used when `error` yields none. */
  errorType?: string;
  /**
   * Metadata keys that vary per occurrence (tab id, viewport, occurrence
   * count, ...) and must not split one error into many fingerprint rows.
   */
  fingerprintIgnoreKeys?: ReadonlySet<string>;
}

/**
 * Persist an error log to the database (fire-and-forget).
 * Repeated fingerprints merge on disk before their next PostgreSQL upsert.
 */
export function persistErrorLog(
  level: ErrorLogLevel,
  message: string,
  error: LoggerMetadata | undefined,
  extraMeta: LoggerMetadata[],
  locale: CountryLanguage,
  options?: PersistErrorLogOptions,
): void {
  try {
    enqueueRow(buildRow(level, message, error, extraMeta, locale, options));
  } catch (cause) {
    evidenceFailure(
      "row construction failed",
      cause instanceof Error ? cause : "invalid row",
    );
  }
}

const DATABASE_UNAVAILABLE_MESSAGE_PREFIX = "Database unavailable (";

function buildRow(
  level: ErrorLogLevel,
  message: string,
  error: LoggerMetadata | undefined,
  extraMeta: LoggerMetadata[],
  locale: CountryLanguage,
  options: PersistErrorLogOptions | undefined,
): PendingRow {
  const errorType = extractErrorType(error) ?? options?.errorType ?? null;
  const enrichedMessage = formatHostCpuStealWarningMessage(
    message,
    error,
    extraMeta,
  );
  const truncatedMessage = extractMessage(enrichedMessage, error);

  // Collect all metadata: include the error object itself when it's a plain
  // object (not an Error instance) so structured context isn't lost.
  // Exception diagnostics are attached separately after fingerprinting.
  const collected: LoggerMetadata[] = [{ locale }];
  if (isMetadataRecord(error)) {
    collected.push(error);
  }
  collected.push(...extraMeta);
  // Read the trusted server symbol before occurrence-evidence extraction
  // copies only string keys. Otherwise refusals split by caller metadata.
  const httpFingerprint = httpRefusalFingerprint(collected);
  const databaseUnavailable =
    collected.some(
      (entry) =>
        isMetadataRecord(entry) &&
        DATABASE_UNAVAILABLE in entry &&
        entry[DATABASE_UNAVAILABLE] === true,
    ) ||
    (error instanceof Error &&
      databaseUnavailableEvidence(error)[DATABASE_UNAVAILABLE] === true);
  // Per-occurrence signals go to recent_evidence, never into the fingerprint.
  const { meta: allMeta, evidence: loggedEvidence } =
    takeOccurrenceEvidence(collected);

  // Fingerprint includes stable context from metadata so the same error
  // from different code paths (e.g. different endpoints) gets separate rows.
  // Fingerprinting reads the same redacted values we persist. Walk each
  // metadata payload once, including large stall and provider diagnostics.
  const serializedMeta = allMeta.map(serializeLogValue);
  const stackTrace =
    extractStack(error) ??
    (options?.stackTrace
      ? truncate(sanitizeLogText(options.stackTrace), MAX_STACK_LENGTH)
      : null);
  const causes = error instanceof Error ? errorDiagnostics(error) : undefined;
  const outageNode = databaseUnavailable ? hostBoxLabel() : undefined;
  const outageMessage =
    outageNode === undefined
      ? undefined
      : `${DATABASE_UNAVAILABLE_MESSAGE_PREFIX}${outageNode})`;
  const sourceFingerprint =
    (outageMessage === undefined
      ? undefined
      : createHash("sha256")
          .update(outageMessage)
          .digest("base64url")
          .slice(0, 16)) ??
    httpFingerprint ??
    fingerprintFromEvidence(
      level,
      errorType,
      truncatedMessage,
      serializedMeta,
      loggedEvidence,
    );
  let fingerprint = sourceFingerprint;
  let collapsed = false;
  let storedTemplate: string | undefined;
  // Evidence-defined groups already have their final identity. In particular,
  // a CPU-steal warning must not do the generic normalization that it bypasses.
  if (!fingerprint) {
    const messageTemplate = truncate(
      sanitizeLogText(message),
      MAX_MESSAGE_LENGTH,
    );
    fingerprint = fingerprintFromSource(
      level,
      errorType,
      messageTemplate,
      stackTrace,
      causes ? [...serializedMeta, { errorCauses: causes }] : serializedMeta,
    );
    if (fingerprint) {
      storedTemplate = messageTemplate;
    } else {
      const baseKey = fingerprintBaseKey(level, errorType, truncatedMessage);
      ({ fingerprint, collapsed } = resolveFingerprint(
        baseKey,
        computeFingerprint(
          baseKey,
          serializedMeta,
          options?.fingerprintIgnoreKeys,
        ),
      ));
    }
  }
  if (causes) {
    serializedMeta.push(serializeLogValue({ errorCauses: causes }));
  }
  // After fingerprinting: pool counts vary per occurrence.
  const checkout =
    error instanceof Error ? checkoutTimeoutEvidence(error) : undefined;
  const checkoutState: Readonly<Record<string, LoggerMetadata>> | undefined =
    checkout ??
    allMeta
      .map((item) =>
        isMetadataRecord(item) && "checkoutFailure" in item
          ? item.checkoutFailure
          : undefined,
      )
      .find(isMetadataRecord);
  let evidence = loggedEvidence;
  const cancellation =
    error instanceof Error ? pgCancellationEvidence(error) : undefined;
  if (cancellation) {
    evidence = { ...evidence, ...cancellation, hostBox: hostBoxLabel() };
  }
  if (checkoutState) {
    const lastAttempt: Readonly<Record<string, LoggerMetadata>> | undefined =
      isMetadataRecord(checkoutState.lastAttemptPool)
        ? checkoutState.lastAttemptPool
        : undefined;
    const fields = {
      pgCheckoutAttempts: checkoutState.attempts,
      pgCheckoutWaitedMs: checkoutState.waitedMs,
      pgCheckoutPoolMax: checkoutState.poolMax,
      pgCheckoutPoolTotal: checkoutState.poolTotal,
      pgCheckoutPoolIdle: checkoutState.poolIdle,
      pgCheckoutPoolWaiting: checkoutState.poolWaiting,
      pgCheckoutLastAttemptPoolTotal: lastAttempt?.total,
      pgCheckoutLastAttemptPoolIdle: lastAttempt?.idle,
    };
    for (const [key, value] of Object.entries(fields)) {
      if (typeof value === "number" && Number.isFinite(value)) {
        evidence ??= {};
        evidence[key] = value;
      }
    }
  }
  if (checkout) {
    serializedMeta.push(serializeLogValue({ pgCheckoutTimeout: checkout }));
  }
  if (outageNode !== undefined) {
    const fields = fingerprintFields(serializedMeta);
    const places = [
      "endpointPath",
      "path",
      "route",
      "endpoint",
      "taskName",
      "what",
    ]
      .map((key) => fields.get(key))
      .filter((value) => typeof value === "string")
      .map((value) => normalizeEndpointTemplate(value))
      .filter((value) => value !== null && value !== "");
    serializedMeta.push({
      databaseUnavailableNode: outageNode,
      databaseUnavailableMessage: truncatedMessage,
      databaseUnavailableLevel: level,
    });
    serializedMeta.push({ databaseUnavailablePlaces: [...new Set(places)] });
    evidence = {
      ...evidence,
      level,
      message: truncatedMessage,
      places: places.join(", "),
    };
  }
  if (storedTemplate !== undefined) {
    serializedMeta.push(
      serializeLogValue({ logMessageTemplate: storedTemplate }),
    );
  }
  if (collapsed) {
    serializedMeta.push(
      serializeLogValue({
        fingerprintCollapsed: `metadata varied on more than ${String(MAX_VARIANTS)} occurrences within ${String(VARIANT_WINDOW_MS / 60_000)} min; further variants are counted on this row (latest sample kept)`,
      }),
    );
  }

  const occurrences =
    options?.occurrences !== undefined &&
    Number.isInteger(options.occurrences) &&
    options.occurrences > 0
      ? options.occurrences
      : 1;

  if (evidence && options?.requestId) {
    evidence["requestId"] = truncate(sanitizeLogText(options.requestId), 120);
  }

  if (
    evidence &&
    (message === INVALID_MODEL_TOOL_ARGS || message === TOOL_CALL_FAILED)
  ) {
    // Match the machine label used by host diagnostics during mixed releases.
    evidence["hostBox"] = truncate(sanitizeLogText(hostBoxLabel()), 120);
  }

  // Keep the database error code visible when the SQL fills the row.
  const databaseCause = error instanceof Error ? error.cause : undefined;
  const storedMessage =
    error instanceof Error &&
    error.message.startsWith("Failed query: ") &&
    databaseCause instanceof Error &&
    "code" in databaseCause &&
    typeof databaseCause.code === "string" &&
    /^[0-9A-Z]{5}$/.test(databaseCause.code)
      ? truncate(
          sanitizeLogText(
            `${enrichedMessage}: SQLSTATE ${databaseCause.code} | ${error.message}`,
          ),
          MAX_MESSAGE_LENGTH,
        )
      : truncatedMessage;

  return {
    message: outageMessage ?? storedMessage,
    errorType,
    stackTrace,
    // jsonb would store nested Errors as `{}` - keep message/stack/cause.
    metadata: serializedMeta,
    recentEvidence: evidence
      ? [{ at: new Date().toISOString(), ...evidence }]
      : [],
    fingerprint,
    occurrences,
    resolved: false,
    level,
  };
}

async function upsertErrorLog(
  row: PendingRow,
  replay?: { source: string; seq: number; at: Date },
): Promise<void> {
  // Dynamic import to avoid circular dependencies and module-level DB init
  const { db } = await import("../database");

  const { eq, sql } = await import("drizzle-orm");
  const { recordErrorLogDaily } = await import("./error-monitor/daily");
  const { upsertedMetadataSql } =
    await import("./error-monitor/cleared-details");
  const outage = row.message.startsWith(DATABASE_UNAVAILABLE_MESSAGE_PREFIX);
  const mergedOutageMetadata = sql`(
    SELECT coalesce(jsonb_agg(entry ORDER BY position), '[]'::jsonb)
    FROM jsonb_array_elements(${upsertedMetadataSql}) WITH ORDINALITY AS sample(entry, position)
    WHERE NOT (entry ? 'databaseUnavailablePlaces')
  ) || jsonb_build_array(
    jsonb_build_object('databaseUnavailablePlaces', (
      SELECT coalesce(jsonb_agg(DISTINCT place ORDER BY place), '[]'::jsonb)
      FROM jsonb_array_elements(coalesce(${errorLogs.metadata}, '[]'::jsonb)
        || coalesce(excluded.metadata, '[]'::jsonb)) entry
      CROSS JOIN LATERAL jsonb_array_elements(
        CASE WHEN jsonb_typeof(entry->'databaseUnavailablePlaces') = 'array'
          THEN entry->'databaseUnavailablePlaces' ELSE '[]'::jsonb END
      ) AS places(place)
    ))
  )`;
  // Merge markers belong to zero-count resolved rows created by the merge
  // transaction. Live metadata may contain arbitrary client-supplied keys.
  const mergedInto = sql<string | null>`CASE
      WHEN ${errorLogs.resolved} AND ${errorLogs.occurrences} = 0 THEN (
        SELECT entry->>'fingerprintMergedInto'
        FROM jsonb_array_elements(${errorLogs.metadata}) entry
        WHERE entry->>'fingerprintMergedInto' ~ '^[A-Za-z0-9_-]{16}$'
          AND entry->>'fingerprintMergedInto' <> ${errorLogs.fingerprint}
        LIMIT 1
      ) END`;

  await db.transaction(async (tx) => {
    if (replay && !(await claimSpoolEntry(tx, replay.source, replay.seq))) {
      return;
    }
    let fingerprint = row.fingerprint;
    const visited = new Set<string>();
    for (;;) {
      // Check the marker in the upsert so a concurrent merge cannot turn a
      // normal update into an alias reopening. Subsequent merges can create
      // a chain. A cycle means corrupt markers, so retain the event there.
      const [saved] = await tx
        .insert(errorLogs)
        .values({
          ...row,
          fingerprint,
          firstSeen: replay?.at,
          createdAt: replay?.at,
        })
        .onConflictDoUpdate({
          target: errorLogs.fingerprint,
          set: {
            occurrences: sql`${errorLogs.occurrences} + ${row.occurrences}`,
            ...(isHostCpuStealVendorWarning(row.message) ||
            /: SQLSTATE [0-9A-Z]{5} \| Failed query: /.test(row.message)
              ? {
                  message: sql`CASE WHEN excluded.created_at >= ${errorLogs.createdAt} THEN excluded.message ELSE ${errorLogs.message} END`,
                }
              : {}),
            stackTrace: sql`CASE WHEN excluded.created_at >= ${errorLogs.createdAt} THEN excluded.stack_trace ELSE ${errorLogs.stackTrace} END`,
            metadata: outage ? mergedOutageMetadata : upsertedMetadataSql,
            ...(outage && {
              level: sql`CASE WHEN ${errorLogs.level} = 'error' OR excluded.level = 'error'
                THEN 'error' ELSE 'warn' END`,
            }),
            // Ring of the last occurrences' signals, oldest first.
            recentEvidence: sql`CASE WHEN jsonb_array_length(excluded.recent_evidence) = 0 THEN ${errorLogs.recentEvidence} ELSE (
              SELECT coalesce(jsonb_agg(entry ORDER BY position), '[]'::jsonb)
              FROM (
                SELECT entry, position
                FROM jsonb_array_elements(${errorLogs.recentEvidence} || excluded.recent_evidence) WITH ORDINALITY AS ring(entry, position)
                ORDER BY position DESC
                LIMIT ${RECENT_EVIDENCE_LIMIT}
              ) AS kept
            ) END`,
            resolved: sql`CASE WHEN excluded.created_at >= ${errorLogs.createdAt} THEN false ELSE ${errorLogs.resolved} END`,
            firstSeen: sql`LEAST(${errorLogs.firstSeen}, excluded.first_seen)`,
            // The generated last_seen follows this timestamp on every recurrence.
            createdAt: sql`GREATEST(${errorLogs.createdAt}, excluded.created_at)`,
          },
          setWhere: visited.has(fingerprint)
            ? undefined
            : sql`${mergedInto} IS NULL`,
        })
        .returning({ fingerprint: errorLogs.fingerprint });
      if (saved) {
        // Keep the lifetime and daily counts in the same transaction so a
        // merge cannot copy one while the other is still being written.
        await recordErrorLogDaily(
          {
            fingerprint: saved.fingerprint,
            occurrences: row.occurrences,
            metadata: row.metadata,
            at: replay?.at,
          },
          tx,
        );
        return;
      }

      visited.add(fingerprint);
      const [alias] = await tx
        .select({ mergedInto })
        .from(errorLogs)
        .where(eq(errorLogs.fingerprint, fingerprint));
      fingerprint = alias?.mergedInto ?? fingerprint;
    }
  });
}
