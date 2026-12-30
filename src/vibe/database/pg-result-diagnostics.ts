import "server-only";

import { createHash } from "node:crypto";

import type { DatabaseError, PoolClient, Query } from "pg";
import type { RowDescriptionMessage } from "pg-protocol/dist/messages";

import type { LoggerMetadata } from "../logger/types";

const QUERY_LIMIT = 256;
const DECODE_LIMIT = 48;
const MIN_DECODE_MS = 10;
const LARGE_BATCH_ROWS = 128;
const QUERY_LABEL_SCAN_LIMIT = 16_384;
const QUERY_CONTEXTS = [
  "ai-ancestor-branch",
  "ai-sibling-tools",
  "ai-walk-to-leaf",
  "cortex-upload-listing",
  "credit-account-pool",
  "credit-guest-pool",
  "remote-capabilities-filter",
  "remote-capabilities-names",
  "remote-capability-check",
];
const LOGGABLE_PAYLOAD_COLUMNS = new Set([
  "capabilities",
  "config",
  "content",
  "data",
  "error_message",
  "metadata",
  "result",
  "search_vector",
  "task_input",
]);
// Labels may include these application relations. Arbitrary identifiers,
// comments, literals, and bound parameters stay out of error logs.
const LOGGABLE_RELATIONS = new Set([
  "ai_stream_runs",
  "chat_favorites",
  "chat_folders",
  "chat_messages",
  "chat_threads",
  "cortex_nodes",
  "credit_packs",
  "credit_transactions",
  "credit_wallets",
  "cron_task_executions",
  "cron_tasks",
  "error_logs",
  "finance_provider_snapshots",
  "geo_ip_databases",
  "growth_visits",
  "lead_lead_links",
  "leads",
  "notifications",
  "payment_invoices",
  "pipeline_datapoints",
  "pipeline_graphs",
  "pipeline_runs",
  "pipeline_signals",
  "remote_connections",
  "sessions",
  "ssh_connections",
  "studio_generations",
  "subscriptions",
  "user_lead_links",
  "users",
]);

interface QueryIdentity {
  queryName: string;
  caller: string | null;
}

interface PgResult {
  queryId: string;
  queryName: string;
  caller: string | null;
  relationOids: number[];
  columnCount: number;
  payloadColumns: string[];
  rowCount: number;
  complete: boolean;
}

interface DecodeBatch {
  result: PgResult;
  startedAt: number;
  endedAt: number;
  durationMs: number;
  rows: number;
  packetBytes: number;
}

interface PgDecodeState {
  dispatchOnly: boolean;
  queries: Map<string, QueryIdentity>;
  batches: DecodeBatch[];
  largeDispatches?: {
    at: number;
    queryId: string;
    queryName: string;
    caller: string | null;
    sqlChars: number;
    parameterCount: number;
  }[];
}

const observedClients = new WeakSet<PoolClient>();

interface PgCancellationEvidence {
  pgCanceledQuery: string;
  pgCanceledQueryId: string;
  pgCanceledQueryCaller?: string;
  pgCancellationReason: "statement-timeout" | "user-request" | "other";
  pgCancellationSessionPid?: number;
}

declare global {
  var __vibePgDecodeDiagnostics: PgDecodeState | undefined;
  var __vibePgCancellationEvidence:
    | WeakMap<Error, PgCancellationEvidence>
    | undefined;
}

export function enablePgResultDiagnostics({ dispatchOnly = false } = {}): void {
  if (!dispatchOnly && globalThis.__vibePgDecodeDiagnostics) {
    globalThis.__vibePgDecodeDiagnostics.dispatchOnly = false;
  }
  globalThis.__vibePgDecodeDiagnostics ??= {
    dispatchOnly,
    queries: new Map(),
    batches: [],
  };
}

export function pgStatementId(sql: string): string {
  return createHash("sha256").update(sql).digest("hex").slice(0, 16);
}

/** Label a statement using only its operation and known relations. */
export function describePgStatement(sql: string): string {
  const statement = sql
    .slice(0, QUERY_LABEL_SCAN_LIMIT)
    .replaceAll(
      /'(?:''|[^'])*'|--[^\n]*|\/\*[\s\S]*?\*\/|(\$(?:[a-z_][a-z_0-9]*)?\$)[\s\S]*?\1/gi,
      " ",
    );
  const operation =
    /^(select|with|insert|update|delete|values|show|explain|begin|commit|rollback|set)\b/i
      .exec(statement.trimStart())?.[1]
      ?.toUpperCase() ?? "OTHER";
  const tables = new Set<string>();
  for (const [, table] of statement.matchAll(
    /\b(?:from|join|update|into)\s+(?:"?public"?\.)?"?([a-z0-9_]+)"?/gi,
  )) {
    if (table && LOGGABLE_RELATIONS.has(table)) {
      tables.add(table);
    }
    if (tables.size === 4) {
      break;
    }
  }
  return [
    operation,
    ...tables,
    ...QUERY_CONTEXTS.filter((context) => sql.includes(`/* ${context} */`)),
  ].join(" ");
}

/** Capture the app call site when it is still present at Drizzle dispatch. */
export const pgDiagnosticQueryLogger = {
  logQuery(
    sql: string,
    parameters?: { readonly length: number },
    includeMidSizeDispatches = false,
  ): void {
    const state = globalThis.__vibePgDecodeDiagnostics;
    if (!state) {
      return;
    }
    const parameterCount = parameters?.length ?? 0;
    const sizable =
      parameterCount >= 128 ||
      sql.length >= QUERY_LABEL_SCAN_LIMIT ||
      (includeMidSizeDispatches &&
        (parameterCount >= 16 || sql.length >= 2048));
    if (state.dispatchOnly && !sizable) {
      return;
    }
    const id = pgStatementId(sql);
    let identity = state.queries.get(id);
    if (!identity) {
      // Only repo-relative source locations survive. SQL and bind values never
      // enter the diagnostic catalog, even for unparameterized statements.
      const caller = new Error().stack
        ?.match(/(?:^|[/\s(])(src\/[a-z0-9_./[\]-]+\.tsx?:\d+:\d+)/gi)
        ?.map((match) => match.slice(match.indexOf("src/")))
        .find(
          (frame) =>
            !frame.startsWith("src/vibe/database/pg-result-diagnostics.ts:") &&
            !frame.startsWith("src/vibe/database/recent-dispatches.ts:"),
        );
      identity = {
        queryName: describePgStatement(sql),
        caller: caller ?? null,
      };
      state.queries.set(id, identity);
      if (state.queries.size > QUERY_LIMIT) {
        const oldest = state.queries.keys().next().value;
        if (oldest !== undefined) {
          state.queries.delete(oldest);
        }
      }
    }

    // Drizzle dispatch follows SQL compilation and precedes pg's bind encoding.
    // Keep sizable dispatches even when their write returns no rows to decode.
    // Reuse the catalog identity to correlate them with pool and decode evidence.
    if (sizable) {
      const dispatches = (state.largeDispatches ??= []);
      dispatches.push({
        at: Date.now(),
        queryId: id,
        ...identity,
        sqlChars: sql.length,
        parameterCount,
      });
      if (dispatches.length > DECODE_LIMIT) {
        dispatches.shift();
      }
    }
  },
};

/** Dispatches inside the measured interval. Timing alone does not attribute CPU. */
export function largePgDispatchesDuring(
  startedAt: number,
  endedAt: number,
): LoggerMetadata[] | undefined {
  const matches = globalThis.__vibePgDecodeDiagnostics?.largeDispatches?.filter(
    ({ at }) => at >= startedAt && at <= endedAt,
  );
  return matches?.length ? matches.slice(-4) : undefined;
}

/** The pinned pg driver exposes the running query to its own wire handlers. */
export function getActivePgQuery(client: PoolClient): Query | null | undefined {
  if (
    "_getActiveQuery" in client &&
    typeof client._getActiveQuery === "function"
  ) {
    return client._getActiveQuery.call(client);
  }
  return undefined;
}

/** Correlate a busy socket with its recorded dispatch and decode evidence. */
export function describeActivePgQuery(client: PoolClient): {
  query: string | null;
  queryId?: string;
  queryCaller?: string;
} {
  const query = getActivePgQuery(client);
  if (!query) {
    return { query: null };
  }
  if (!("text" in query) || typeof query.text !== "string") {
    return { query: "OTHER" };
  }
  const id = pgStatementId(query.text);
  const dispatch = globalThis.__vibePgDecodeDiagnostics?.queries.get(id);
  return {
    query: dispatch?.queryName ?? describePgStatement(query.text),
    queryId: id,
    ...(dispatch?.caller ? { queryCaller: dispatch.caller } : {}),
  };
}

/** Capture SQLSTATE 57014 before pg clears its active query. */
export function observePgCancellation(client: PoolClient): void {
  client.connection.prependListener("errorMessage", (error: DatabaseError) => {
    if (error.code !== "57014") {
      return;
    }
    const { query, queryId, queryCaller } = describeActivePgQuery(client);
    if (!query || !queryId) {
      return;
    }
    const reason =
      error.message === "canceling statement due to statement timeout"
        ? "statement-timeout"
        : error.message === "canceling statement due to user request"
          ? "user-request"
          : "other";
    // A transaction pooler can supply its own session PID.
    const sessionPid =
      "processID" in client && typeof client.processID === "number"
        ? client.processID
        : undefined;
    const evidence = (globalThis.__vibePgCancellationEvidence ??=
      new WeakMap());
    evidence.set(error, {
      pgCanceledQuery: query,
      pgCanceledQueryId: queryId,
      ...(queryCaller && { pgCanceledQueryCaller: queryCaller }),
      pgCancellationReason: reason,
      ...(sessionPid && { pgCancellationSessionPid: sessionPid }),
    });
  });
}

export function pgCancellationEvidence(
  error: Error,
): PgCancellationEvidence | undefined {
  const recorded = globalThis.__vibePgCancellationEvidence;
  if (!recorded) {
    return undefined;
  }
  for (
    let cause: Error | undefined = error, depth = 0;
    cause && depth < 4;
    depth++
  ) {
    const evidence = recorded.get(cause);
    if (evidence) {
      return evidence;
    }
    cause = cause.cause instanceof Error ? cause.cause : undefined;
  }
  return undefined;
}

/** Observe wire decoding without replacing pg's handlers or accessing result values. */
export function observePgResultDecoding(client: PoolClient): void {
  const state = globalThis.__vibePgDecodeDiagnostics;
  if (!state || state.dispatchOnly || observedClients.has(client)) {
    return;
  }
  observedClients.add(client);
  const { connection } = client;
  const { stream } = connection;
  let result: PgResult | undefined;
  let packetStartedAt = 0;
  let packetStartTick = 0;
  const resultRows = new Map<PgResult, number>();

  // The registered pg-protocol data listener parses and dispatches all of a
  // packet synchronously. Bracketing it measures parser work even when a
  // single very large field arrives as part of a small row count.
  stream.prependListener("data", () => {
    packetStartedAt = Date.now();
    packetStartTick = performance.now();
  });
  connection.on("rowDescription", (message: RowDescriptionMessage) => {
    const query = getActivePgQuery(client);
    if (!query || !("text" in query) || typeof query.text !== "string") {
      return;
    }
    const id = pgStatementId(query.text);
    const entry = state.queries.get(id);
    result = {
      queryId: id,
      queryName: entry?.queryName ?? describePgStatement(query.text),
      caller: entry?.caller ?? null,
      relationOids: [...new Set(message.fields.map((field) => field.tableID))]
        .filter((oid) => oid > 0)
        .slice(0, 8),
      columnCount: message.fields.length,
      payloadColumns: [
        ...new Set(
          message.fields
            .filter(
              (field) =>
                field.tableID > 0 && LOGGABLE_PAYLOAD_COLUMNS.has(field.name),
            )
            .map((field) => field.name),
        ),
      ],
      rowCount: 0,
      complete: false,
    };
  });
  connection.on("dataRow", () => {
    if (result) {
      result.rowCount++;
      resultRows.set(result, (resultRows.get(result) ?? 0) + 1);
    }
  });
  connection.on("commandComplete", () => {
    if (result) {
      result.complete = true;
      result = undefined;
    }
  });
  connection.on("readyForQuery", () => {
    result = undefined;
  });
  connection.on("errorMessage", () => {
    result = undefined;
  });
  stream.on("data", (packet: Buffer) => {
    if (resultRows.size === 0) {
      return;
    }
    const endedAt = Date.now();
    const durationMs = performance.now() - packetStartTick;
    for (const [decoded, rows] of resultRows) {
      if (durationMs >= MIN_DECODE_MS || rows >= LARGE_BATCH_ROWS) {
        state.batches.push({
          result: decoded,
          rows,
          startedAt: packetStartedAt,
          endedAt,
          durationMs,
          // A packet can span multiple results. Count its bytes only
          // when a single result contributed rows to this packet.
          packetBytes: resultRows.size === 1 ? packet.byteLength : 0,
        });
      }
    }
    resultRows.clear();
    if (state.batches.length > DECODE_LIMIT) {
      state.batches.splice(0, state.batches.length - DECODE_LIMIT);
    }
  });
}

/** The result may still be arriving. In that case rowCount is the count seen so far. */
export function summarizePgResultDecodes(
  startedAt: number,
  endedAt: number,
): LoggerMetadata[] | undefined {
  const matches = new Map<
    PgResult,
    { rowsInBatches: number; batchMs: number; decodedPacketBytes: number }
  >();
  for (const batch of globalThis.__vibePgDecodeDiagnostics?.batches ?? []) {
    if (batch.endedAt < startedAt || batch.startedAt > endedAt) {
      continue;
    }
    const summary = matches.get(batch.result) ?? {
      rowsInBatches: 0,
      batchMs: 0,
      decodedPacketBytes: 0,
    };
    summary.rowsInBatches += batch.rows;
    summary.batchMs += batch.durationMs;
    summary.decodedPacketBytes += batch.packetBytes;
    matches.set(batch.result, summary);
  }
  if (matches.size === 0) {
    return undefined;
  }
  return [...matches]
    .toSorted((a, b) => b[1].batchMs - a[1].batchMs)
    .slice(0, 4)
    .map(([result, summary]) => ({
      ...result,
      rowsInBatches: summary.rowsInBatches,
      decodedPacketBytes: summary.decodedPacketBytes,
      batchMs: Math.round(summary.batchMs),
    }));
}
