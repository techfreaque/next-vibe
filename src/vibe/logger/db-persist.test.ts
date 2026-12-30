/**
 * Error log persistence under a storm: repeats of one fingerprint coalesce into
 * few upserts, and a message whose metadata varies per hit (forged webhook
 * signatures, 2026-11-17) collapses onto one row instead of one row per hit.
 */

import { mkdtempSync, readdirSync, rmdirSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { DrizzleQueryError, type SQL } from "drizzle-orm";
import { NextRequest } from "next-vibe/ui/lib/request";

import { scopedTranslation } from "../core/i18n/shared";
import { wrapErrorResponse } from "../core/route/next-response";
import { ErrorResponseTypes, fail } from "../core/route/response.schema";
import {
  databaseFailureDiagnostics,
  databaseUnavailableEvidence,
} from "../database/error-diagnostics";
import { createLogger } from "./create-logger";
import type {
  normalizeForFingerprint as normalizeForFingerprintFn,
  persistErrorLog as persistErrorLogFn,
} from "./db-persist";
import {
  CLIENT_LOG_FINGERPRINT_IGNORE_KEYS,
  FOREIGN_SOURCE_FINGERPRINT_IGNORE_KEYS,
} from "./error-monitor/client-log/fingerprint-keys";
import {
  fingerprintFromEvidence,
  INVALID_MODEL_TOOL_ARGS,
  TOOL_CALL_FAILED,
} from "./fingerprint-evidence";
import { hostBoxLabel } from "./host-box";
import { HOST_CPU_STEAL_VENDOR_WARNING } from "./host-cpu-steal";
import { describeHttpCaller, httpRefusalMetadata } from "./http-refusal";
import {
  logSecurityRejection,
  SECURITY_REJECTION_MESSAGE,
  withRouteFailureSource,
} from "./security-event";
import {
  createEndpointLogger,
  SERVER_LOG_FINGERPRINT_IGNORE_KEYS,
} from "./server";
import type { LoggerMetadata } from "./types";

interface UpsertedRow {
  fingerprint: string;
  occurrences: number;
  message: string;
  metadata: LoggerMetadata[];
  recentEvidence?: Record<string, string | number | boolean | null>[];
  updatesMessageOnConflict?: boolean;
}

// Every isolated test process has a private durable outbox, including its cursor.
const spoolDirectory = mkdtempSync(join(tmpdir(), "error-log-test-"));
const previousSpool = process.env["VIBE_ERROR_SPOOL_DIR"];
process.env["VIBE_ERROR_SPOOL_DIR"] = spoolDirectory;
afterAll(() => {
  if (previousSpool === undefined) {
    delete process.env["VIBE_ERROR_SPOOL_DIR"];
  } else {
    process.env["VIBE_ERROR_SPOOL_DIR"] = previousSpool;
  }
  for (const file of readdirSync(spoolDirectory)) {
    unlinkSync(join(spoolDirectory, file));
  }
  rmdirSync(spoolDirectory);
});
const upserts: UpsertedRow[] = [];
const watermarks = new Map<string, number>();
const aliases = new Map<string, string>();
const dailyFingerprints: string[] = [];
let lastAlias: string | undefined;
let transactionComplete = Promise.withResolvers<void>();
let confirmedOccurrences = 0;

function captureErrorLogRow(
  row: UpsertedRow | { key: string; value: string },
): {
  onConflictDoUpdate: (config?: { set?: { message?: SQL } }) => {
    returning: () => Promise<{ fingerprint: string }[]>;
  };
} {
  return {
    onConflictDoUpdate: (config?: { set?: { message?: SQL } }) => ({
      returning: (): Promise<{ fingerprint: string }[]> => {
        if ("key" in row) {
          const seq = Number(row.value);
          if (seq <= (watermarks.get(row.key) ?? 0)) {
            return Promise.resolve([]);
          }
          watermarks.set(row.key, seq);
          return Promise.resolve([{ fingerprint: row.key }]);
        }
        if (aliases.has(row.fingerprint)) {
          lastAlias = row.fingerprint;
          return Promise.resolve([]);
        }
        upserts.push({
          ...row,
          updatesMessageOnConflict: Boolean(config?.set?.message),
        });
        return Promise.resolve([{ fingerprint: row.fingerprint }]);
      },
    }),
  };
}

const logWriter = {
  insert: (): { values: typeof captureErrorLogRow } => ({
    values: captureErrorLogRow,
  }),
  select: (): {
    from: () => {
      where: () => Promise<{ mergedInto: string | undefined }[]>;
    };
  } => ({
    from: (): {
      where: () => Promise<{ mergedInto: string | undefined }[]>;
    } => ({
      where: (): Promise<{ mergedInto: string | undefined }[]> =>
        Promise.resolve([{ mergedInto: lastAlias && aliases.get(lastAlias) }]),
    }),
  }),
};
void mock.module("../database", () => ({
  db: {
    transaction: async (
      write: (tx: typeof logWriter) => Promise<void>,
    ): Promise<void> => {
      const firstRow = upserts.length;
      await write(logWriter);
      for (const row of upserts.slice(firstRow)) {
        confirmedOccurrences += row.occurrences;
      }
      const completed = transactionComplete;
      transactionComplete = Promise.withResolvers<void>();
      completed.resolve();
    },
  },
}));
void mock.module("./error-monitor/daily", () => ({
  recordErrorLogDaily: ({
    fingerprint,
  }: {
    fingerprint: string;
  }): Promise<void> => {
    dailyFingerprints.push(fingerprint);
    return Promise.resolve();
  },
}));

let persistErrorLog: typeof persistErrorLogFn;
let normalizeForFingerprint: typeof normalizeForFingerprintFn;

beforeAll(async () => {
  ({ persistErrorLog, normalizeForFingerprint } = await import("./db-persist"));
});

function fingerprintsFor(prefix: string): Set<string> {
  return new Set(
    upserts
      .filter((r) => r.message.startsWith(prefix))
      .map((r) => r.fingerprint),
  );
}

async function waitForOccurrences(count: number): Promise<void> {
  // Wait for replay to commit both the lifetime and daily counts.
  const expected = confirmedOccurrences + count;
  let observed = confirmedOccurrences;
  while (observed < expected) {
    await transactionComplete.promise;
    observed = confirmedOccurrences;
  }
  expect(observed).toBe(expected);
}

function occurrencesFor(message: string): number {
  return upserts
    .filter((r) => r.message === message)
    .reduce((sum, r) => sum + r.occurrences, 0);
}

describe("persistErrorLog", () => {
  it("groups a database disconnect across SQL, paths, levels and a translated API response", async () => {
    const disconnect = Object.assign(new Error("connect failed"), {
      code: "ECONNREFUSED",
    });
    const failedQuery = new DrizzleQueryError("select 1", [], disconnect);
    const message = `Database unavailable (${hostBoxLabel()})`;
    const before = upserts.length;

    persistErrorLog("error", "Could not read the document", failedQuery, [
      { path: "/en-US/story" },
    ], "en-US");
    persistErrorLog("warn", "Read will be retried", undefined, [
      { what: "look up active session", ...databaseFailureDiagnostics(disconnect) },
    ], "de-DE");
    const { t } = scopedTranslation.scopedT("en-US");
    const apiFailure = {
      ...fail({
        message: t("errors.internalDetail", { error: "session unavailable" }),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      }),
      ...databaseUnavailableEvidence(failedQuery),
    };
    const response = wrapErrorResponse(apiFailure, createLogger(false, "en-US", persistErrorLog), "en-US");
    expect(response.headers.get("x-vibe-handled-outcome")).toBe("database-unavailable");
    await waitForOccurrences(3);

    const rows = upserts.slice(before);
    expect(rows.map((row) => row.message)).toEqual([message, message, message]);
    expect(new Set(rows.map((row) => row.fingerprint)).size).toBe(1);
    expect(rows.flatMap((row) => row.recentEvidence ?? [])).toEqual([
      expect.objectContaining({ level: "error", places: "story" }),
      expect.objectContaining({ level: "warn", places: "look up active session" }),
      expect.objectContaining({ level: "error" }),
    ]);

    persistErrorLog("error", "Provider connection failed", disconnect, [], "en-US");
    persistErrorLog("error", "Query is broken", new DrizzleQueryError("select 2", [], Object.assign(new Error("missing column"), { code: "42703" })), [], "en-US");
    await waitForOccurrences(2);
    expect(upserts.slice(-2).every((row) => row.fingerprint !== rows[0]?.fingerprint)).toBe(true);
  });

  it("groups a replay gap by channel class and retains the latest occurrence", async () => {
    const message = "[client] [WS Client] Replay gap has no recovery handler";
    const first = {
      channel: "user/11111111-1111-4111-8111-111111111111/incognito-page/22222222-2222-4222-8222-222222222222",
      route: "/en-US/chat/incognito",
      since: 20,
      cursor: 48,
    };
    const latest = {
      channel: "user/33333333-3333-4333-8333-333333333333/incognito-page/44444444-4444-4444-8444-444444444444",
      route: "/de-DE/chat/incognito",
      since: 85,
      cursor: 95,
    };
    for (const sample of [first, latest]) {
      persistErrorLog("error", message, undefined, [sample], "en-US", {
        fingerprintIgnoreKeys: CLIENT_LOG_FINGERPRINT_IGNORE_KEYS,
      });
      await waitForOccurrences(1);
    }

    expect(fingerprintsFor(message).size).toBe(1);
    expect(upserts.findLast((row) => row.message === message)?.metadata).toContainEqual(
      latest,
    );
    expect(occurrencesFor(message)).toBe(2);
  });

  it("keeps distinct replay channel kinds, endpoint families and failure causes", () => {
    const gap = "[client] [WS Client] Replay gap has no recovery handler";
    const readFailure = "[WS] Replay read failed - client will refetch";
    const owner = "11111111-1111-4111-8111-111111111111";
    const thread = "22222222-2222-4222-8222-222222222222";
    const endpoint = 'ws-chat-threads-[threadId]-GET-{"threadId":"first"}';
    const channelClasses = [
      `user/${owner}/incognito-page/${thread}`,
      `user/${owner}/chat-compaction/${thread}`,
      `user/${owner}/${endpoint}`,
      endpoint,
      'ws-chat-folders-[folderId]-GET-{"folderId":"first"}',
    ];
    const groups = channelClasses.map((channel) =>
      fingerprintFromEvidence("error", null, gap, [{ channel }]),
    );
    expect(groups).not.toContain(undefined);
    expect(new Set(groups).size).toBe(channelClasses.length);
    expect(
      fingerprintFromEvidence("error", null, gap, [
        { channel: endpoint.replace("first", "second") },
      ]),
    ).toBe(groups[3]);
    const failures = ["Replay storage unavailable", "Replay data malformed"].map(
      (error) =>
        fingerprintFromEvidence("warn", null, readFailure, [
          { channel: endpoint, error },
        ]),
    );
    expect(failures).not.toContain(undefined);
    expect(new Set(failures).size).toBe(2);
  });

  it.each([
    ["error", "[client] [WS Client] Resync handler threw", { reason: "resume-reconcile" }],
    ["error", "[client] [WS Client] Event handler threw", { event: "message" }],
    ["warn", "[WS] Replay read failed - client will refetch", { error: "Replay storage unavailable" }],
    ["warn", "[WS] Upgrade channel denied", { denialReason: "identity-mismatch" }],
  ] as const)("groups %s channel occurrences for %s", (level, message, cause) => {
    const key = fingerprintFromEvidence(level, null, message, [
      { ...cause, channel: "user/first/ws-chat-GET-key-a", route: "/first", since: 20 },
    ]);
    expect(key).toBeDefined();
    expect(
      fingerprintFromEvidence(level, null, message, [
        { ...cause, channel: "user/second/ws-chat-GET-key-b", route: "/second", since: 80 },
      ]),
    ).toBe(key);
  });

  it("routes an existing merged fingerprint and its daily count to the canonical row", async () => {
    const message = "historical merged error";
    persistErrorLog("warn", message, undefined, [], "en-US");
    await waitForOccurrences(1);
    const original = upserts.find(
      (row) => row.message === message,
    )?.fingerprint;
    if (!original) {
      expect(original).toBeDefined();
      return;
    }
    const previousMerge = "merge_target_001";
    const canonical = "merge_target_002";
    aliases.set(original, previousMerge);
    aliases.set(previousMerge, canonical);
    try {
      persistErrorLog("warn", message, undefined, [], "en-US", {
        occurrences: 4,
      });
      await waitForOccurrences(4);
      expect(upserts.filter((row) => row.message === message)).toEqual([
        expect.objectContaining({ fingerprint: original, occurrences: 1 }),
        expect.objectContaining({ fingerprint: canonical, occurrences: 4 }),
      ]);
      expect(
        dailyFingerprints.filter((key) => key === previousMerge),
      ).toHaveLength(0);
      expect(dailyFingerprints.filter((key) => key === canonical)).toHaveLength(
        1,
      );
    } finally {
      aliases.delete(original);
      aliases.delete(previousMerge);
    }
  });

  it("counts HTTP refusals across routes and preserves caller and class boundaries", async () => {
    const message = "structured API refusal";
    const request = new NextRequest("https://example.test/api/en-US/a", {
      headers: { "x-forwarded-for": "192.0.2.14", "user-agent": "Edg/1.0" },
    });
    const report = (route: string, refusalClass: string, account = 0): void => {
      const userId = `00000000-0000-4000-8000-${String(account).padStart(12, "0")}`;
      persistErrorLog(
        "warn",
        message,
        undefined,
        [
          {
            ...httpRefusalMetadata(
              refusalClass,
              describeHttpCaller(request, {
                userId,
                leadId: null,
              }),
            ),
            route,
          },
        ],
        "en-US",
      );
    };
    for (let i = 0; i < 55; i++) {
      report("a", "permission", i);
    }
    report("b", "permission");
    report("c", "validation");
    await waitForOccurrences(57);
    expect(occurrencesFor(message)).toBe(57);
    expect(fingerprintsFor(message).size).toBe(56);
    const sample = upserts
      .filter((row) => row.message === message)
      .flatMap((row) => row.metadata)
      .findLast(
        (entry) =>
          entry &&
          typeof entry === "object" &&
          "route" in entry &&
          entry.route === "b",
      );
    expect(sample).toMatchObject({
      route: "b",
      httpCaller: { ip: "192.0.2.14", userAgentFamily: "edge" },
    });
  });

  it("uses the same typed refusal fingerprint when occurrence evidence varies", async () => {
    const message = "structured API payment refusal with occurrence evidence";
    const request = new NextRequest("https://example.test/api/en-US/api-keys");
    const caller = describeHttpCaller(request);
    const refusal = httpRefusalMetadata(
      "http-402:errorTypes.payment_required",
      caller,
      undefined,
      ["api-keys", "POST", "api-key-no-qualifying-entitlement"],
    );
    const verification = httpRefusalMetadata(
      "http-402:errorTypes.payment_required",
      caller,
      undefined,
      ["api-keys", "POST", "api-key-payment-risk-verification"],
    );
    persistErrorLog(
      "warn",
      message,
      undefined,
      [{ ...refusal, occurrenceEvidence: { userAgentFamily: "chrome" } }],
      "en-US",
    );
    persistErrorLog(
      "warn",
      message,
      undefined,
      [{ ...refusal, occurrenceEvidence: { userAgentFamily: "safari" } }],
      "de-DE",
    );
    persistErrorLog(
      "warn",
      message,
      undefined,
      [{ ...verification, occurrenceEvidence: { userAgentFamily: "chrome" } }],
      "en-US",
    );

    await waitForOccurrences(3);

    expect(fingerprintsFor(message)).toEqual(
      new Set([refusal.httpRefusalGroup, verification.httpRefusalGroup]),
    );
    const entitlementRows = upserts.filter(
      (row) => row.fingerprint === refusal.httpRefusalGroup,
    );
    expect(
      entitlementRows.reduce((count, row) => count + row.occurrences, 0),
    ).toBe(2);
    expect(
      entitlementRows
        .flatMap((row) => row.recentEvidence ?? [])
        .map((evidence) => evidence["userAgentFamily"]),
    ).toEqual(["chrome", "safari"]);
  });

  it("keeps the emitting machine in model tool failure occurrence evidence", async () => {
    for (const message of [INVALID_MODEL_TOOL_ARGS, TOOL_CALL_FAILED]) {
      persistErrorLog(
        "error",
        message,
        undefined,
        [
          {
            toolName: "rename-thread",
            occurrenceEvidence: { model: "fixture" },
          },
        ],
        "en-US",
      );
    }

    await waitForOccurrences(2);

    for (const message of [INVALID_MODEL_TOOL_ARGS, TOOL_CALL_FAILED]) {
      const row = upserts.findLast((entry) => entry.message === message);
      expect(row?.recentEvidence).toContainEqual(
        expect.objectContaining({ hostBox: hostBoxLabel(), model: "fixture" }),
      );
      expect(JSON.stringify(row?.metadata)).not.toContain("hostBox");
    }
  });

  it("coalesces a storm of one fingerprint into few upserts without losing counts", async () => {
    const message = "storm same fingerprint";
    for (let i = 0; i < 2000; i++) {
      persistErrorLog("error", message, { path: "/x" }, [], "en-GLOBAL");
    }
    await waitForOccurrences(2000);
    const rows = upserts.filter((r) => r.message === message);
    expect(new Set(rows.map((r) => r.fingerprint)).size).toBe(1);
    expect(rows.length).toBeLessThanOrEqual(3);
    expect(occurrencesFor(message)).toBe(2000);
  });

  it("collapses per-hit varying metadata onto one row after the variant cap", async () => {
    const message = "storm varying metadata";
    for (let i = 0; i < 3000; i++) {
      persistErrorLog(
        "error",
        message,
        { receivedSignature: `sig-${String(i)}` },
        [],
        "en-GLOBAL",
      );
    }
    await waitForOccurrences(3000);
    const rows = upserts.filter((r) => r.message === message);
    // 50 distinct variants + the collapsed row
    expect(new Set(rows.map((r) => r.fingerprint)).size).toBe(51);
    expect(occurrencesFor(message)).toBe(3000);
  });

  it("keeps occurrence evidence out of the fingerprint and metadata, ring-merged when coalesced", async () => {
    const message = "evidence ring refusal";
    for (let i = 0; i < 25; i++) {
      persistErrorLog(
        "warn",
        message,
        {
          path: "/api/x",
          occurrenceEvidence: {
            ua: i % 2 === 0 ? "chrome" : "script",
            ipTag: `tag-${String(i)}`,
            acceptLanguage: false,
            nested: "kept as text",
          },
        },
        [],
        "en-GLOBAL",
      );
    }
    await waitForOccurrences(25);
    const rows = upserts.filter((r) => r.message === message);
    expect(new Set(rows.map((r) => r.fingerprint)).size).toBe(1);
    expect(occurrencesFor(message)).toBe(25);
    expect(JSON.stringify(rows.map((r) => r.metadata))).not.toContain(
      "occurrenceEvidence",
    );
    // First occurrence goes straight out; the other 24 coalesce in the spool,
    // which keeps the newest 20 in order.
    expect(rows[0]?.recentEvidence?.map((entry) => entry["ipTag"])).toEqual([
      "tag-0",
    ]);
    const coalesced = rows.at(-1)?.recentEvidence ?? [];
    expect(coalesced.map((entry) => entry["ipTag"])).toEqual(
      Array.from(
        Array<string>(20).keys(),
        (index) => `tag-${String(index + 5)}`,
      ),
    );
    expect(typeof coalesced[0]?.["at"]).toBe("string");
  });

  it("keeps distinct upstream causes and request IDs on one HTTP warning group", async () => {
    const previousTarget = process.env["VIBE_LOG_TARGET"];
    const locale = "en-US";
    const { t } = scopedTranslation.scopedT(locale);
    const request = new NextRequest("https://example.test/api/en-US/upstream");
    const failures = [
      { requestId: "req-fixture-01", denialCode: null },
      { requestId: "req-fixture-02", denialCode: "upstream-unavailable" },
    ];
    process.env["VIBE_LOG_TARGET"] = "db";
    try {
      for (const { requestId, denialCode } of failures) {
        const error = withRouteFailureSource(
          fail({
            message: t("errorTypes.external_service_error"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          "handler-result",
          denialCode ?? undefined,
          { internalDetail: "fixture-private-detail" },
        );
        const logger = createEndpointLogger(false, locale, { requestId });
        expect(wrapErrorResponse(error, logger, locale, null, request).status).toBe(
          500,
        );
      }
      await waitForOccurrences(failures.length);
    } finally {
      if (previousTarget === undefined) {
        delete process.env["VIBE_LOG_TARGET"];
      } else {
        process.env["VIBE_LOG_TARGET"] = previousTarget;
      }
    }

    const message = "API Error: external service error [errorTypes.external_service_error / 500]";
    const rows = upserts.filter((row) => row.message === message);
    expect(fingerprintsFor(message).size).toBe(1);
    expect(occurrencesFor(message)).toBe(failures.length);
    const evidence = rows.flatMap((row) => row.recentEvidence ?? []);
    expect(evidence).toEqual(
      failures.map((failure) => ({
        ...failure,
        at: expect.any(String),
        stage: "handler-result",
      })),
    );
  });

  it("counts every upstream wait and keeps a sample from each serving model", async () => {
    const message = "[AI Stream] Slow upstream wait: nano-gpt";
    for (const [providerModel, slowPhase, servingHost] of [
      ["model-one", "provider-first-byte", "host-one"],
      ["model-two", "provider-first-output", "host-two"],
      ["model-three", "provider-response-headers", "host-three"],
    ]) {
      persistErrorLog(
        "warn",
        message,
        {
          model: providerModel,
          slowPhase,
          slowTurnTiming: {
            providerAttempts: [{ apiProvider: "nano-gpt", providerModel }],
          },
          occurrenceEvidence: { providerModel, servingHost, phase: slowPhase },
        },
        [],
        "en-GLOBAL",
      );
    }
    await waitForOccurrences(3);

    const rows = upserts.filter((row) => row.message === message);
    const [fingerprint] = fingerprintsFor(message);
    expect(fingerprintsFor(message).size).toBe(1);
    expect(occurrencesFor(message)).toBe(3);
    expect(dailyFingerprints.filter((key) => key === fingerprint)).toHaveLength(
      rows.length,
    );
    expect(rows.flatMap((row) => row.recentEvidence ?? [])).toEqual([
      expect.objectContaining({
        providerModel: "model-one",
        servingHost: "host-one",
      }),
      expect.objectContaining({
        providerModel: "model-two",
        servingHost: "host-two",
      }),
      expect.objectContaining({
        providerModel: "model-three",
        servingHost: "host-three",
      }),
    ]);
  });

  it("groups renderer stalls of different lengths and profiles on one row", async () => {
    const message = "[Renderer] Event loop stalled while taking traffic";
    // Shapes of prod rows vF2XySrZjrjP8ifx and u3E_HHThzzA2OPmX (one per stall).
    const stalls = [
      {
        stallMs: 9574,
        streakMs: 16,
        rssMb: 874,
        profileEvidence: "short-streak",
        hotStacks: "o chunks/971504.js:1 x1",
        stallStartedAt: "2026-12-20T00:46:22.184Z",
        inFlightAtRecovery: "none",
        timerStallAlignment: { uncertaintyMs: 10601, possibleSamples: 1 },
      },
      {
        stallMs: 18572,
        streakMs: 6153,
        rssMb: 1965,
        profileEvidence: "matching-streak",
        hotStacks: "i8 chunks/716603.js:1 x106",
        stallStartedAt: "2026-12-19T06:20:12.948Z",
        inFlightAtRecovery: "POST vibe/agent/ai-stream/stream handler age=10s",
        timerStallAlignment: { uncertaintyMs: 3, possibleSamples: 4 },
      },
    ];
    for (const stall of stalls) {
      persistErrorLog(
        "error",
        message,
        stall,
        [{ node: "fixture-node" }],
        "en-GLOBAL",
        {
          fingerprintIgnoreKeys: SERVER_LOG_FINGERPRINT_IGNORE_KEYS,
        },
      );
    }
    // The second stall coalesces in the spool and lands after the window.
    await waitForOccurrences(2);
    expect(fingerprintsFor(message).size).toBe(1);
    expect(occurrencesFor(message)).toBe(2);
  });

  it("keeps distinct errors on separate rows", async () => {
    persistErrorLog("error", "distinct a", undefined, [], "en-GLOBAL");
    persistErrorLog("error", "distinct b", undefined, [], "en-GLOBAL");
    await waitForOccurrences(2);
    expect(occurrencesFor("distinct a")).toBe(1);
    expect(occurrencesFor("distinct b")).toBe(1);
  });

  it("uses the same serialized diagnostic for the fingerprint and the stored row", async () => {
    let samples = 0;
    const message = "Synthetic diagnostic sampled once";
    persistErrorLog(
      "warn",
      message,
      {
        get diagnostic() {
          samples++;
          return { receivedBytes: 512 };
        },
      },
      [],
      "en-GLOBAL",
    );
    await waitForOccurrences(1);
    expect(samples).toBe(1);
    expect(
      upserts.find((row) => row.message === message)?.metadata,
    ).toContainEqual({ diagnostic: { receivedBytes: 512 } });
  });

  it("retains bounded cause diagnostics without storing response bodies or changing the fingerprint", async () => {
    const privateBody = "private upstream response";
    const cause = Object.assign(new TypeError("request failed"), {
      code: "ETIMEDOUT",
      statusCode: 504,
      responseBody: privateBody,
    });
    persistErrorLog(
      "error",
      "wrapped upstream error",
      new Error("request failed", { cause }),
      [],
      "en-GLOBAL",
    );
    persistErrorLog(
      "error",
      "wrapped upstream error",
      new Error("request failed"),
      [],
      "en-GLOBAL",
    );
    await waitForOccurrences(2);
    const rows = upserts.filter((r) =>
      r.message.startsWith("wrapped upstream error"),
    );
    expect(new Set(rows.map((r) => r.fingerprint)).size).toBe(1);
    expect(
      rows.some((r) =>
        JSON.stringify(r.metadata).includes('"code":"ETIMEDOUT"'),
      ),
    ).toBe(true);
    expect(
      rows.some((r) => JSON.stringify(r.metadata).includes('"status":504')),
    ).toBe(true);
    expect(
      rows.some((r) => JSON.stringify(r.metadata).includes(privateBody)),
    ).toBe(false);
  });

  it("stores the pool state of a checkout timeout without splitting the row", async () => {
    const { recordCheckoutTimeoutEvidence } =
      await import("../database/checkout-evidence");
    for (const waiting of [3, 7]) {
      const pgError = new Error("timeout exceeded when trying to connect");
      recordCheckoutTimeoutEvidence(pgError, {
        poolMax: 10,
        poolTotal: 10,
        poolIdle: 0,
        poolWaiting: waiting,
        attempts: 2,
        waitedMs: 1_000 + waiting,
        lastAttemptPool: { total: waiting, idle: 0 },
        oldestCheckouts: [{ endpoint: "private-checkout-label" }],
      });
      persistErrorLog(
        "error",
        "checkout timeout probe",
        // Drizzle/parseError wrap the pg error: evidence is found via cause.
        new Error("Failed query", { cause: pgError }),
        [],
        "en-GLOBAL",
      );
    }
    await waitForOccurrences(2);
    const rows = upserts.filter((r) =>
      r.message.startsWith("checkout timeout probe"),
    );
    expect(new Set(rows.map((r) => r.fingerprint)).size).toBe(1);
    expect(
      rows.some((r) =>
        JSON.stringify(r.metadata).includes(
          '"pgCheckoutTimeout":{"poolMax":10',
        ),
      ),
    ).toBe(true);
    const evidence = rows.flatMap((row) => row.recentEvidence ?? []);
    expect(evidence).toContainEqual(
      expect.objectContaining({
        pgCheckoutPoolWaiting: 3,
        pgCheckoutPoolMax: 10,
        pgCheckoutPoolTotal: 10,
        pgCheckoutPoolIdle: 0,
        pgCheckoutAttempts: 2,
        pgCheckoutWaitedMs: 1_003,
        pgCheckoutLastAttemptPoolTotal: 3,
        pgCheckoutLastAttemptPoolIdle: 0,
      }),
    );
    expect(evidence).toContainEqual(
      expect.objectContaining({
        pgCheckoutPoolWaiting: 7,
        pgCheckoutWaitedMs: 1_007,
        pgCheckoutLastAttemptPoolTotal: 7,
      }),
    );
    expect(JSON.stringify(evidence)).not.toContain("private-checkout-label");
  });

  it("keeps the database error code visible when SQL fills the error row", async () => {
    const cause = Object.assign(
      new Error("canceling statement due to statement timeout"),
      { code: "57014" },
    );
    const message = "Reporting statement failed";
    const sql = `Failed query: SELECT ${"column_name, ".repeat(75)}id FROM sample WHERE id = $1`;
    const recorded = (globalThis.__vibePgCancellationEvidence ??= new WeakMap());
    recorded.set(cause, {
      pgCanceledQuery: "SELECT",
      pgCanceledQueryId: "0123456789abcdef",
      pgCancellationReason: "statement-timeout",
    });
    persistErrorLog(
      "error",
      message,
      new Error(`${sql}\nparams: private-bound-value`, { cause }),
      [],
      "en-GLOBAL",
    );

    await waitForOccurrences(1);
    const row = upserts.find((entry) => entry.message.startsWith(message));
    expect(row?.message).toContain("SQLSTATE 57014 | Failed query: SELECT");
    expect(row?.updatesMessageOnConflict).toBe(true);
    expect(row?.recentEvidence).toContainEqual(
      expect.objectContaining({
        pgCanceledQueryId: "0123456789abcdef",
        pgCancellationReason: "statement-timeout",
      }),
    );
    expect(JSON.stringify(row)).not.toContain("private-bound-value");
  });

  it("puts one error class on one row when only ids and numbers vary", async () => {
    const users = [
      "71df9839-1f3d-412f-8fa9-014580b9d7d9",
      "ad22ba94-ea94-4dd2-b257-18cd6114aad9",
      "7f8a5811-3476-41a0-a18d-af0fe1fd36dc",
    ];
    for (const [i, uid] of users.entries()) {
      persistErrorLog(
        "warn",
        `API Error: User ${uid} lacks required roles: Admin [errorTypes.forbidden / 403]`,
        {
          threadId: uid,
          balance: 0.1 * (i + 1),
          path: `/api/en-US/chat/threads/${uid}?cb=${String(i)}`,
          email: `user${String(i)}@example.com`,
          at: `2026-11-1${String(i)}T10:00:00Z`,
        },
        [],
        i === 0 ? "en-US" : "de-DE",
      );
    }
    // repeats of one fingerprint coalesce for 1 s before the next upsert
    await waitForOccurrences(3);
    expect(fingerprintsFor("API Error: User ").size).toBe(1);
    expect(
      upserts
        .filter((r) => r.message.startsWith("API Error: User "))
        .reduce((sum, r) => sum + r.occurrences, 0),
    ).toBe(3);
  });

  it("counts missing-cost warnings by cause while retaining the latest invoice evidence", async () => {
    const message =
      "[AI Stream] Upstream cost missing for step - billing fallback price";
    for (const [i, reason] of [
      "router-name-unlisted",
      "router-name-unlisted",
      "tariff-missing",
    ].entries()) {
      persistErrorLog(
        "warn",
        message,
        {
          model: "glm-5.3-uncensored",
          upstreamCostEvidence: reason,
          cacheWriteTokens: i,
          reportedUsage: {
            inputTokens: i + 12,
            providerRequestId: `req_fixture_${i}`,
          },
        },
        [],
        "en-US",
        { fingerprintIgnoreKeys: SERVER_LOG_FINGERPRINT_IGNORE_KEYS },
      );
    }
    await waitForOccurrences(3);
    expect(fingerprintsFor(message).size).toBe(2);
    expect(occurrencesFor(message)).toBe(3);
    expect(
      upserts
        .filter((row) => row.message === message)
        .some((row) => JSON.stringify(row.metadata).includes("req_fixture_1")),
    ).toBe(true);
  });

  it("groups by class numbers only: measurements, counts and settings never split a row", async () => {
    // Prod 2026-12-19: the lifecycle alert split when the send cap went from
    // 25 to 80, renderer stalls split per CPU ms and steal %.
    const message = "[Fixture] Backlog waiting past the alert window";
    for (const [cap, waiting, status] of [
      [25, 646, 503],
      [80, 549, 503],
      [80, 12, 502],
    ]) {
      persistErrorLog(
        "error",
        message,
        {
          maxSendsPerRun: cap,
          upstreamStatus: status,
          detail: { waiting, oldestWaitMinutes: waiting / 3 },
        },
        [],
        "en-US",
        { fingerprintIgnoreKeys: SERVER_LOG_FINGERPRINT_IGNORE_KEYS },
      );
    }
    await waitForOccurrences(3);
    // 503 vs 502 is a class; cap, waiting and minutes are not.
    expect(fingerprintsFor(message).size).toBe(2);
    expect(occurrencesFor(message)).toBe(3);
  });

  it("keeps critical startup lag grouped while persisting the startup phase sample", async () => {
    const message = "[EventLoop] CRITICAL lag - server may appear frozen";
    for (const phase of ["redis-import:connector", "realtime-listener-start"]) {
      persistErrorLog(
        "error",
        message,
        { startupPhaseOverlaps: [{ phase, overlapMs: 2000 }] },
        [],
        "en-US",
        { fingerprintIgnoreKeys: SERVER_LOG_FINGERPRINT_IGNORE_KEYS },
      );
    }
    await waitForOccurrences(2);
    expect(fingerprintsFor(message).size).toBe(1);
    expect(occurrencesFor(message)).toBe(2);
    expect(
      upserts
        .filter((row) => row.message === message)
        .some((row) =>
          JSON.stringify(row.metadata).includes("realtime-listener-start"),
        ),
    ).toBe(true);
  });

  it("persists HTTP and WebSocket rejections as one incident with the latest evidence", async () => {
    const logger = {
      ...createEndpointLogger(false, "en-US"),
      warn: (message: string, ...metadata: LoggerMetadata[]): void => {
        persistErrorLog("warn", message, undefined, metadata, "en-US");
      },
    };
    logSecurityRejection(logger, {
      endpoint: "test/HTTP",
      reason: "unsafe-request-key",
      keys: ["constructor"],
      ip: "192.0.2.1",
    });
    logSecurityRejection(logger, {
      endpoint: "/ws",
      reason: "descriptor-mismatch",
      keys: ["channel", "descriptor"],
      ip: "198.51.100.1",
      channelKeyMismatch: "request-data",
    });
    await waitForOccurrences(2);
    expect(fingerprintsFor(SECURITY_REJECTION_MESSAGE).size).toBe(1);
    expect(occurrencesFor(SECURITY_REJECTION_MESSAGE)).toBe(2);
    expect(
      upserts.findLast((row) => row.message === SECURITY_REJECTION_MESSAGE)
        ?.metadata,
    ).toContainEqual({
      securityRejectionDetail: {
        endpoint: "/ws",
        reason: "descriptor-mismatch",
        keys: ["channel", "descriptor"],
        ip: "198.51.100.1",
        channelKeyMismatch: "request-data",
      },
    });
  });

  it("keeps different status codes and endpoints apart", async () => {
    persistErrorLog("warn", "split status", { errorCode: 403 }, [], "en-US");
    persistErrorLog("warn", "split status", { errorCode: 500 }, [], "en-US");
    persistErrorLog(
      "warn",
      "split endpoint",
      { endpoint: "a/GET" },
      [],
      "en-US",
    );
    persistErrorLog(
      "warn",
      "split endpoint",
      { endpoint: "b/GET" },
      [],
      "en-US",
    );
    await waitForOccurrences(4);
    expect(fingerprintsFor("split status").size).toBe(2);
    expect(fingerprintsFor("split endpoint").size).toBe(2);
  });

  it("groups foreign-source client errors across routes, keeps route in metadata", async () => {
    const message =
      "[client] Uncaught error [injected-global: __firefox__]: Can't find variable: __firefox__";
    for (const route of ["/en-US", "/de-DE/threads", "/pl-PL/story"]) {
      persistErrorLog(
        "error",
        message,
        undefined,
        [
          {
            source: "window.onerror",
            file: route,
            line: 1,
            column: 12,
            errorSource: "injected-global",
            injectedGlobal: "__firefox__",
          },
          { platform: "web", route },
        ],
        "en-US",
        { fingerprintIgnoreKeys: FOREIGN_SOURCE_FINGERPRINT_IGNORE_KEYS },
      );
    }
    await waitForOccurrences(3);
    const rows = upserts.filter((r) => r.message === message);
    expect(new Set(rows.map((r) => r.fingerprint)).size).toBe(1);
    expect(occurrencesFor(message)).toBe(3);
    expect(JSON.stringify(rows[0]?.metadata)).toContain('"route"');
  });

  it("keeps our own client errors split per route", async () => {
    const message = "[client] Uncaught error: our split";
    for (const route of ["/en-US", "/de-DE/threads"]) {
      persistErrorLog(
        "error",
        message,
        undefined,
        [{ errorSource: "our-bundle" }, { route }],
        "en-US",
        { fingerprintIgnoreKeys: CLIENT_LOG_FINGERPRINT_IGNORE_KEYS },
      );
    }
    await waitForOccurrences(2);
    expect(fingerprintsFor(message).size).toBe(2);
  });

  it("keeps a Caddy error on the original fingerprint when a host receipt is added", async () => {
    const message = "[client] Caddy admission returned HTTP 503";
    const receipt = {
      edgePhase: "drained-peer-admission",
      edgePath: "/_ha/admit",
    };
    const options = {
      fingerprintIgnoreKeys: CLIENT_LOG_FINGERPRINT_IGNORE_KEYS,
    };
    const host = { reportedBy: "s1", container: "caddy" };
    persistErrorLog("error", message, undefined, [host], "en-US", options);
    persistErrorLog(
      "error",
      message,
      undefined,
      [{ ...host, hostRuntimeReceipt: receipt }],
      "en-US",
      options,
    );

    await waitForOccurrences(2);
    expect(fingerprintsFor(message).size).toBe(1);
    expect(occurrencesFor(message)).toBe(2);
    expect(
      upserts.filter((row) => row.message === message).at(-1)?.metadata,
    ).toContainEqual({
      ...host,
      hostRuntimeReceipt: receipt,
    });
  });

  it("counts matching browser transport failures together and keeps the samples", async () => {
    const endpoint = "[client] Endpoint transport failed: credits/GET";
    for (const requestId of ["fixture-transport-a", "fixture-transport-b"]) {
      persistErrorLog(
        "warn",
        endpoint,
        undefined,
        [
          {
            responseReceived: false,
            networkFailureKind: "late-failure",
            failurePhase: "fetch",
            preRequestFailure: "unknown",
            route: `/en-US/${requestId}`,
            requestId,
            fetchTimingCandidate: {
              url: `/api/${requestId}`,
              transferSize: requestId.length,
            },
            error: { stack: `at ${requestId}:18:2` },
          },
        ],
        "en-US",
        { errorType: "TypeError" },
      );
    }
    await waitForOccurrences(2);
    expect(fingerprintsFor(endpoint).size).toBe(1);
    expect(occurrencesFor(endpoint)).toBe(2);
    const samples = upserts.filter((row) => row.message === endpoint);
    expect(JSON.stringify(samples.at(-1)?.metadata)).toContain(
      "fixture-transport-b",
    );
  });

  it("keeps a catalog gateway failure grouped when retry evidence is added", async () => {
    const message = "[client] callApi: non-JSON response";
    const context = { endpoint: "vibe/help-tool/GET", status: 504 };
    const retryEvidence = {
      helpToolInstanceSelectorPresent: true,
      retryPendingProgress: { phase: "fetch", elapsedMs: 120 },
      retryFailureProgress: { phase: "response-body", elapsedMs: 310 },
      edgeUploadReceipt: {
        serverReceipt: "found",
        serverReceiptReceivedBytes: 120,
      },
      priorAttemptServerReceipt: { serverReceipt: "none-recorded" },
      responseIngressIdMismatch: true,
    };
    const options = {
      fingerprintIgnoreKeys: CLIENT_LOG_FINGERPRINT_IGNORE_KEYS,
    };
    persistErrorLog("error", message, undefined, [context], "en-US", options);
    persistErrorLog(
      "error",
      message,
      undefined,
      [{ ...context, ...retryEvidence }],
      "en-US",
      options,
    );

    await waitForOccurrences(2);
    expect(fingerprintsFor(message).size).toBe(1);
    expect(occurrencesFor(message)).toBe(2);
    expect(
      upserts.filter((row) => row.message === message).at(-1)?.metadata,
    ).toContainEqual({ ...context, ...retryEvidence });
  });

  it("keeps one refusal class in one row whatever its refusalDetail", async () => {
    const message = "[AiStream] Setup failed: refusal collapse";
    for (const [model, text] of [
      [
        "kimi-k3",
        "Not enough credits: this request costs 9, your balance is 7.",
      ],
      ["glm-5.3", "To zapytanie przekracza Twój dzisiejszy bezpłatny limit."],
    ]) {
      persistErrorLog(
        "warn",
        message,
        undefined,
        [
          {
            errorKey: "errorTypes.payment_required",
            userKind: "user",
            refusalDetail: { model, message: text },
          },
        ],
        "en-US",
      );
    }
    await waitForOccurrences(2);
    const rows = upserts.filter((r) => r.message === message);
    expect(new Set(rows.map((r) => r.fingerprint)).size).toBe(1);
    expect(occurrencesFor(message)).toBe(2);
  });

  it("groups one provider failure across provider job ids", async () => {
    const message = "[Provider Images] No image URL in response (job-id test)";
    for (const providerJobId of [
      "VK3iyBjkj4nuHnroO3PC3",
      "AbNN2TmtMI-uFf85dGOc1",
    ]) {
      persistErrorLog(
        "error",
        message,
        undefined,
        [{ model: "m", status: 200, providerJobId }],
        "en-US",
      );
    }
    await waitForOccurrences(2);
    const rows = upserts.filter((r) => r.message === message);
    expect(new Set(rows.map((r) => r.fingerprint)).size).toBe(1);
    expect(occurrencesFor(message)).toBe(2);
  });

  it("normalizes masked emails like plain ones", () => {
    expect(
      normalizeForFingerprint("Login failed for ba***@bg2000.at and a@b.co"),
    ).toBe("Login failed for <email> and <email>");
  });

  it("collapses numbers with a unit but keeps bare status codes", () => {
    const steal = (pct: number): string =>
      normalizeForFingerprint(
        `[EventLoop] Lag from host CPU steal on Hostinger (S1): ${String(pct)}% steal`,
      );
    expect(steal(77)).toBe(steal(82));
    expect(steal(77)).toContain("(S1)");
    expect(normalizeForFingerprint("took 850ms")).toBe(
      normalizeForFingerprint("took 912ms"),
    );
    expect(normalizeForFingerprint("Upstream answered 503")).not.toBe(
      normalizeForFingerprint("Upstream answered 502"),
    );
    expect(normalizeForFingerprint("1,200 tokens in 4.5 s, 3x")).toBe(
      "<num> in <num>, <num>",
    );
    // Hex and ids are not measurements.
    expect(normalizeForFingerprint("code 0x1f")).toBe("code 0x1f");
  });

  it("groups drizzle failed queries with differing placeholder counts", () => {
    const a = normalizeForFingerprint(
      'Failed query: delete from "credit_holds" where "id" in ($1, $2)\nparams: 167ad329-5400-4a9b-8b0b-111111111111,e3ac3174-105d-448d-8cd5-222222222222',
    );
    const b = normalizeForFingerprint(
      'Failed query: delete from "credit_holds" where "id" in ($1, $2, $3, $4)\nparams: 1,2,3,4',
    );
    expect(a).toBe(b);
  });

  it("normalizes per-occurrence parts but keeps the shape", () => {
    expect(
      normalizeForFingerprint(
        'cost: 5.46, balance: 0.039999999999992 at 94.59.19.246 id deadbeef1234cafe (received "x")',
      ),
    ).toBe("cost: <n>, balance: <n> at <ip> id <hex> (received <v>)");
    expect(normalizeForFingerprint("Validation failed (7 errors) [403]")).toBe(
      "Validation failed (7 errors) [403]",
    );
    expect(normalizeForFingerprint("No account yet? Sign up /a?b=1&c=2")).toBe(
      "No account yet? Sign up /a?<q>",
    );
  });
});

describe("fingerprintFromEvidence", () => {
  it("groups scraper failures across hosts and keeps distinct HTTP outcomes", () => {
    const message = "Fetch URL error";
    const first = {
      ok: false,
      mode: "browser",
      failureStage: "proxy-headers",
      deadlineFired: true,
    };
    const last = {
      ok: false,
      mode: "request",
      failureStage: "target-status",
      upstreamStatus: 200,
      targetStatusCode: 404,
      solutionVerified: true,
    };
    const sample = {
      provider: "scrappey",
      targetHost: "first.example",
      phases: [{ ...first, elapsedMs: 55_000 }, last],
    };
    const fingerprint = fingerprintFromEvidence("error", null, message, [
      sample,
    ]);

    expect(fingerprint).toBeDefined();
    expect(
      fingerprintFromEvidence("error", null, message, [
        {
          ...sample,
          targetHost: "second.example",
          phases: [
            { ...first, elapsedMs: 55_150, proxyRequestId: "next-browser" },
            { ...last, proxyRequestId: "next-request" },
          ],
        },
      ]),
    ).toBe(fingerprint);
    expect(
      fingerprintFromEvidence("error", null, message, [
        { ...sample, phases: [first, { ...last, targetStatusCode: 401 }] },
      ]),
    ).not.toBe(fingerprint);
    expect(
      fingerprintFromEvidence("error", null, message, [
        { ...sample, phases: [{ ...first, deadlineFired: false }, last] },
      ]),
    ).not.toBe(fingerprint);
    expect(
      fingerprintFromEvidence("error", null, message, [
        { ...sample, phases: [{ mode: "browser", ok: true }] },
      ]),
    ).toBeUndefined();
  });

  it("groups recovered scraper attempts by the browser failure stage", () => {
    const message = "Fetch URL recovered via scraper request mode";
    const failed = {
      mode: "browser",
      ok: false,
      failureStage: "proxy-body",
      proxyBodyRead: "stream-error",
      upstreamStatus: 200,
    };
    const recovered = { mode: "request", ok: true, upstreamStatus: 200 };
    const sample = { provider: "scrappey", phases: [failed, recovered] };
    const fingerprint = fingerprintFromEvidence("warn", null, message, [
      sample,
    ]);

    expect(fingerprint).toBeDefined();
    expect(
      fingerprintFromEvidence("warn", null, message, [
        {
          ...sample,
          phases: [failed, { ...recovered, proxySessionId: "next-session" }],
        },
      ]),
    ).toBe(fingerprint);
    expect(
      fingerprintFromEvidence("warn", null, message, [
        {
          ...sample,
          phases: [{ ...failed, proxyBodyRead: "invalid-json" }, recovered],
        },
      ]),
    ).not.toBe(fingerprint);
    const changedPath = (requestedPathTag: string): string | undefined =>
      fingerprintFromEvidence("warn", null, message, [
        {
          ...sample,
          phases: [
            failed,
            {
              ...recovered,
              targetUrlEvidence: {
                reportedRelation: "different-path",
                requestedPathTag,
              },
            },
          ],
        },
      ]);
    expect(changedPath("first-target")).toBeDefined();
    expect(changedPath("first-target")).not.toBe(fingerprint);
    expect(changedPath("second-target")).toBe(changedPath("first-target"));
  });

  it("groups malformed skill lookups without losing the caller or refusal cause", () => {
    const message = "Skill lookup found no skill visible to this user";
    const refusalDetail = {
      reason: "invalid-id-shape",
      source: "single-skill-endpoint",
      refererPage: "threads",
      containsWhitespace: true,
      containsPathSeparator: false,
    };
    const malformed = {
      skillId: null,
      skillIdLength: 33,
      idShape: "other",
      isPublic: false,
      hasExplicitVariant: false,
      refusalDetail,
    };
    const fingerprint = fingerprintFromEvidence("warn", null, message, [
      malformed,
    ]);

    expect(fingerprint).toBe("aFVKO4mUwr1d9Xnp");
    expect(
      fingerprintFromEvidence("warn", null, message, [
        { ...malformed, skillIdLength: 26, requestId: "next-lookup" },
      ]),
    ).toBe(fingerprint);
    expect(
      fingerprintFromEvidence("warn", null, message, [
        {
          ...malformed,
          refusalDetail: { ...refusalDetail, containsPathSeparator: true },
        },
      ]),
    ).not.toBe(fingerprint);
    expect(
      fingerprintFromEvidence("warn", null, message, [
        {
          ...malformed,
          refusalDetail: { ...refusalDetail, refererPage: "tools" },
        },
      ]),
    ).not.toBe(fingerprint);
    expect(
      fingerprintFromEvidence("warn", null, message, [
        {
          ...malformed,
          refusalDetail: { ...refusalDetail, reason: "not-visible" },
        },
      ]),
    ).toBeUndefined();
  });

  it("keeps the endpoint, response phase, and observed browser failure distinct", () => {
    const message = "[client] Endpoint transport failed: credits/GET";
    const evidence = {
      responseReceived: false,
      networkFailureKind: "late-failure",
      failurePhase: "fetch",
    };
    const fingerprint = fingerprintFromEvidence("error", "TypeError", message, [
      evidence,
    ]);
    expect(fingerprint).toBeDefined();
    expect(
      fingerprintFromEvidence("error", "TypeError", message, [
        { ...evidence, networkFailureKind: "offline" },
      ]),
    ).not.toBe(fingerprint);
    expect(
      fingerprintFromEvidence("error", "TypeError", message, [
        { ...evidence, retryOfRequestId: "original" },
      ]),
    ).toBe(fingerprint);
    expect(
      fingerprintFromEvidence("error", "TypeError", message, [
        { ...evidence, responseReceived: true },
      ]),
    ).toBeUndefined();
    expect(
      fingerprintFromEvidence(
        "error",
        "TypeError",
        message.replace("credits", "newsletter/status"),
        [evidence],
      ),
    ).not.toBe(fingerprint);
  });

  it("groups a socket drop across pages and retry outcomes while keeping close codes separate", () => {
    const message = "[client] [WS Client] Connection lost";
    const evidence = { code: 1006, dropCause: "silent-drop", recovered: false };
    const fingerprint = fingerprintFromEvidence("error", null, message, [
      evidence,
    ]);
    expect(fingerprint).toBeDefined();
    expect(
      fingerprintFromEvidence("error", null, message, [
        { ...evidence, route: "/de-DE/story", reconnectHandshakeMs: 19 },
      ]),
    ).toBe(fingerprint);
    expect(
      fingerprintFromEvidence("error", null, message, [
        { ...evidence, code: 4002, dropCause: "heartbeat-timeout" },
      ]),
    ).not.toBe(fingerprint);
    expect(
      fingerprintFromEvidence("error", null, message, [
        { ...evidence, recovered: true },
      ]),
    ).toBe(fingerprint);
    expect(
      fingerprintFromEvidence("error", null, message, [{ code: 1006 }]),
    ).toBeUndefined();
  });

  it("groups chunk and build hashes while keeping build changes and delivery failures separate", () => {
    const message =
      "[client] [chunk] Load still failing after an automatic reload";
    const evidence = {
      chunkFailKind: "error",
      source: "route-error",
      responseStatus: 404,
      buildIdBefore: "build-a",
      buildIdAfter: "build-a",
    };
    const fingerprint = fingerprintFromEvidence(
      "error",
      "ChunkLoadError",
      message,
      [evidence],
    );
    expect(fingerprint).toBeDefined();
    expect(
      fingerprintFromEvidence("error", "ChunkLoadError", message, [
        {
          ...evidence,
          chunkUrl: "/_next/static/chunks/settings-deadbeef00.js",
          stack: "at loader (settings-deadbeef00.js:971:20)",
          buildIdBefore: "build-b",
          buildIdAfter: "build-b",
        },
      ]),
    ).toBe(fingerprint);
    expect(
      fingerprintFromEvidence("error", "ChunkLoadError", message, [
        { ...evidence, buildIdAfter: "build-b" },
      ]),
    ).not.toBe(fingerprint);
    expect(
      fingerprintFromEvidence("error", "ChunkLoadError", message, [
        { ...evidence, responseStatus: 503 },
      ]),
    ).not.toBe(fingerprint);
  });

  it("groups scheduler measurements by the observed cause", () => {
    const message = "[EventLoop] Elevated lag";
    const evidence = {
      schedulerEvidence: "runnable-wait",
      profileEvidence: "covered",
    };
    const fingerprint = fingerprintFromEvidence("warn", null, message, [
      evidence,
    ]);
    expect(fingerprint).toBeDefined();
    expect(
      fingerprintFromEvidence("warn", null, message, [
        { ...evidence, windowHostCpuStealPct: 15, timerStallSamples: [81, 96] },
      ]),
    ).toBe(fingerprint);
    expect(
      fingerprintFromEvidence("warn", null, message, [
        { ...evidence, schedulerEvidence: "no-scheduler-sample" },
      ]),
    ).not.toBe(fingerprint);
  });

  it("groups network-loss transport failures by cause across endpoints", () => {
    const message = "[client] Endpoint transport failed: GET request";
    const evidence = {
      responseReceived: false,
      networkFailureKind: "page-hidden",
      failurePhase: "fetch",
      keepalive: false,
      isPublicUser: false,
      requestTrigger: "after-online-event",
    };
    const credits = fingerprintFromEvidence("error", "TypeError", message, [
      { ...evidence, endpoint: "credits/GET", onlineEventBeforeStartMs: 2 },
    ]);
    const folders = fingerprintFromEvidence("error", "TypeError", message, [
      {
        ...evidence,
        endpoint: "vibe/agent/chat/folders/[rootFolderId]/GET",
        onlineEventBeforeStartMs: 4,
      },
    ]);
    expect(credits).toBeDefined();
    expect(folders).toBe(credits);
    // The trigger is timing evidence; an explicit hidden-read recovery is a
    // different branch.
    expect(
      fingerprintFromEvidence("error", "TypeError", message, [
        { ...evidence, requestTrigger: "steady" },
      ]),
    ).toBe(credits);
    expect(
      fingerprintFromEvidence("error", "TypeError", message, [
        { ...evidence, hiddenTabRecovered: true },
      ]),
    ).not.toBe(credits);
    // Automation behind a per-request rotating proxy is its own class
    expect(
      fingerprintFromEvidence("error", "TypeError", message, [
        evidence,
        { leadNetworkPattern: "per-request-rotation" },
      ]),
    ).not.toBe(credits);
    expect(
      fingerprintFromEvidence("error", "TypeError", message, [
        evidence,
        { leadNetworkPattern: "changed", recentEngagementCount: 3 },
      ]),
    ).toBe(credits);
    // Reads and writes stay apart
    expect(
      fingerprintFromEvidence(
        "error",
        "TypeError",
        "[client] Endpoint transport failed: POST request",
        [evidence],
      ),
    ).not.toBe(credits);
  });

  it("normalizes dynamic-segment browser transport endpoints", () => {
    const message =
      "[client] Endpoint transport failed: vibe/agent/chat/folder-contents/[rootFolderId]/GET";
    const evidence = {
      responseReceived: false,
      networkFailureKind: "page-hidden",
      failurePhase: "fetch",
      keepalive: false,
      isPublicUser: false,
    };
    const fp1 = fingerprintFromEvidence("error", "TypeError", message, [
      { locale: "en-US" },
      evidence,
      { route: "/en-US/threads/private/new" },
    ]);
    const fp2 = fingerprintFromEvidence("error", "TypeError", message, [
      { locale: "de-DE" },
      evidence,
      { route: "/de-DE/threads/public/:id/new" },
    ]);
    expect(fp1).toBeDefined();
    expect(fp2).toBe(fp1);
  });

  it("groups dom-guard and chat error bubble reports by cause instead of locale or message id", () => {
    const domMessage =
      "[client] [dom-guard] Foreign DOM mutation tolerated: removeChild (alreadyDetached)";
    const domFp1 = fingerprintFromEvidence("warn", null, domMessage, [
      { locale: "en-US" },
      {
        summary: false,
        operation: "removeChild",
        resolution: "alreadyDetached",
        translatedClass: true,
        extensionMarkers: "googleTranslateFrame,fontWrappers",
        path: "/en-US/threads/incognito/new",
      },
    ]);
    const domFp2 = fingerprintFromEvidence("warn", null, domMessage, [
      { locale: "es-PE" },
      {
        summary: false,
        operation: "removeChild",
        resolution: "alreadyDetached",
        translatedClass: true,
        extensionMarkers: "googleTranslateFrame,fontWrappers",
        path: "/es-PE/threads/private/123",
      },
    ]);
    expect(domFp1).toBeDefined();
    expect(domFp2).toBe(domFp1);

    const bubbleMessage = "[client] Chat: Error message bubble shown to user";
    const bubbleFp1 = fingerprintFromEvidence("error", null, bubbleMessage, [
      { locale: "en-GLOBAL" },
      {
        component: "ErrorMessageBubble",
        errorType: "STREAM_ERROR",
        streamErrorKey: "provider.overloaded",
        presentedErrorCode: 503,
        localOnly: false,
        followsPartialAnswer: false,
        messageId: "11111111-1111-1111-1111-111111111111",
        threadId: "22222222-2222-2222-2222-222222222222",
        errorText: "This model is overloaded right now.",
      },
    ]);
    const bubbleFp2 = fingerprintFromEvidence("error", null, bubbleMessage, [
      { locale: "fr-FR" },
      {
        component: "ErrorMessageBubble",
        errorType: "STREAM_ERROR",
        streamErrorKey: "provider.overloaded",
        presentedErrorCode: 503,
        localOnly: false,
        followsPartialAnswer: false,
        messageId: "33333333-3333-3333-3333-333333333333",
        threadId: "44444444-4444-4444-4444-444444444444",
        errorText: "Ce modele est surcharge.",
      },
    ]);
    const bubbleFp3 = fingerprintFromEvidence("error", null, bubbleMessage, [
      { locale: "en-GLOBAL" },
      {
        component: "ErrorMessageBubble",
        errorType: "CONTENT_FILTERED",
        streamErrorKey: null,
        presentedErrorCode: null,
        localOnly: false,
        followsPartialAnswer: false,
      },
    ]);
    expect(bubbleFp1).toBeDefined();
    expect(bubbleFp2).toBe(bubbleFp1);
    expect(bubbleFp3).not.toBe(bubbleFp1);
  });

  it("groups foreign-source browser extensions, injected globals, and opaque errors while keeping our bundle separate", () => {
    const extErr1 = fingerprintFromEvidence(
      "error",
      "TypeError",
      "[client] Uncaught error [browser-extension: chrome-extension://dcmdiknbnpjcbecpfpipeadobeldbijh]: Cannot read properties of undefined (reading 'onMessage')",
      [
        {
          source: "window.onerror",
          errorSource: "browser-extension",
          extensionScheme: "chrome-extension",
          extensionOrigin:
            "chrome-extension://dcmdiknbnpjcbecpfpipeadobeldbijh",
        },
      ],
    );
    const extErr2 = fingerprintFromEvidence(
      "error",
      "i",
      "[client] Uncaught error [browser-extension: MetaMask (chrome-extension://nkbihfbeogaeaoehlefnkodbefgpgknn)]: Failed to connect to MetaMask",
      [
        {
          source: "window.onerror",
          errorSource: "browser-extension",
          extensionScheme: "chrome-extension",
          extensionName: "MetaMask",
          extensionOrigin:
            "chrome-extension://nkbihfbeogaeaoehlefnkodbefgpgknn",
        },
      ],
    );
    const extRej = fingerprintFromEvidence(
      "error",
      "TypeError",
      "[client] Unhandled promise rejection [browser-extension: Urban VPN Proxy (chrome-extension://eppiocemhmnlbhjplcgkofciiegomcon)]: Cannot read properties of undefined (reading 'M_ID')",
      [
        {
          source: "unhandledrejection",
          errorSource: "browser-extension",
          extensionScheme: "chrome-extension",
          extensionName: "Urban VPN Proxy",
          extensionOrigin:
            "chrome-extension://eppiocemhmnlbhjplcgkofciiegomcon",
        },
      ],
    );
    const extErr3 = fingerprintFromEvidence(
      "error",
      "Error",
      "[client] Uncaught error [browser-extension: MetaMask (chrome-extension://nkbihfbeogaeaoehlefnkodbefgpgknn)]: another failure",
      [
        {
          source: "window.onerror",
          errorSource: "browser-extension",
          extensionScheme: "chrome-extension",
          extensionName: "MetaMask",
          extensionOrigin:
            "chrome-extension://nkbihfbeogaeaoehlefnkodbefgpgknn",
        },
      ],
    );
    const extUnknown2 = fingerprintFromEvidence(
      "error",
      "Error",
      "[client] Uncaught error [browser-extension: chrome-extension://aaaabbbbccccddddeeeeffffgggghhhh]: Cannot read properties of undefined (reading 'onMessage')",
      [
        {
          source: "window.onerror",
          errorSource: "browser-extension",
          extensionScheme: "chrome-extension",
          extensionOrigin:
            "chrome-extension://aaaabbbbccccddddeeeeffffgggghhhh",
        },
      ],
    );
    expect(extErr1).toBeDefined();
    // Unknown ids with the same scheme and failure kind share a row.
    expect(extUnknown2).toBe(extErr1);
    expect(extErr2).not.toBe(extErr1);
    expect(extErr3).toBe(extErr2);
    expect(extRej).toBeDefined();
    expect(extRej).not.toBe(extErr1);

    const ethSafari = fingerprintFromEvidence(
      "error",
      "TypeError",
      "[client] Uncaught error [injected-global: ethereum]: undefined is not an object",
      [
        {
          source: "window.onerror",
          errorSource: "injected-global",
          injectedGlobal: "ethereum",
        },
      ],
    );
    const ethChrome = fingerprintFromEvidence(
      "error",
      "TypeError",
      "[client] Uncaught error [injected-global: ethereum]: Cannot set properties of undefined",
      [
        {
          source: "window.onerror",
          errorSource: "injected-global",
          injectedGlobal: "ethereum",
        },
      ],
    );
    const firefoxReader = fingerprintFromEvidence(
      "error",
      "ReferenceError",
      "[client] Uncaught error [injected-global: __firefox__]: Can't find variable: __firefox__",
      [
        {
          source: "window.onerror",
          errorSource: "injected-global",
          injectedGlobal: "__firefox__",
        },
      ],
    );
    expect(ethSafari).toBeDefined();
    expect(ethChrome).toBe(ethSafari);
    expect(firefoxReader).not.toBe(ethSafari);

    const opaque1 = fingerprintFromEvidence(
      "error",
      null,
      "[client] Uncaught error [opaque-cross-origin]: Script error.",
      [
        {
          source: "window.onerror",
          errorSource: "opaque-cross-origin",
          opaqueErrorHint: "ios-brave-webkit",
          sameOriginScriptsWithoutCors: 0,
        },
      ],
    );
    const opaque2 = fingerprintFromEvidence(
      "error",
      null,
      "[client] Uncaught error [opaque-cross-origin]: Script error.",
      [
        {
          source: "window.onerror",
          errorSource: "opaque-cross-origin",
          opaqueErrorHint: "ereader-qtwebengine",
          sameOriginScriptsWithoutCors: 12,
        },
      ],
    );
    expect(opaque1).toBeDefined();
    // Different likely causes stay on separate rows; sibling counters do not split.
    expect(opaque2).not.toBe(opaque1);
    const opaque3 = fingerprintFromEvidence(
      "error",
      null,
      "[client] Uncaught error [opaque-cross-origin]: Script error.",
      [
        {
          source: "window.onerror",
          errorSource: "opaque-cross-origin",
          opaqueErrorHint: "ios-brave-webkit",
          sameOriginScriptsWithoutCors: 7,
        },
      ],
    );
    expect(opaque3).toBe(opaque1);

    expect(
      fingerprintFromEvidence(
        "error",
        "TypeError",
        "[client] Uncaught error: Cannot read properties of null",
        [{ source: "window.onerror", errorSource: "our-bundle" }],
      ),
    ).toBeUndefined();
  });

  it("groups resource load bursts by failure evidence while keeping broken same-origin assets separate", () => {
    const chunkA = fingerprintFromEvidence(
      "warn",
      null,
      "[client] Resource failed to load: <script>",
      [
        {
          tag: "script",
          resource: "/_next/static/chunks/501705-1c700a5595b3f402.js",
          applicationBundle: true,
          resourceOrigin: "same-origin",
          resourceFailureKind: "no-resource-timing",
          responseStatus: null,
          responseSource: null,
          recoveredLater: false,
          foreignElement: false,
        },
      ],
    );
    const chunkB = fingerprintFromEvidence(
      "warn",
      null,
      "[client] Resource failed to load: <script>",
      [
        {
          tag: "script",
          resource: "/_next/static/chunks/530200.57fe6b9280031a5b.js",
          applicationBundle: true,
          resourceOrigin: "same-origin",
          resourceFailureKind: "no-resource-timing",
          responseStatus: null,
          responseSource: null,
          recoveredLater: false,
          foreignElement: false,
        },
      ],
    );
    expect(chunkA).toBeDefined();
    expect(chunkB).toBe(chunkA);

    const brokenImgA = fingerprintFromEvidence(
      "warn",
      null,
      "[client] Resource failed to load: <img>",
      [
        {
          tag: "img",
          resource: "/images/badges/a.png",
          applicationBundle: false,
          resourceOrigin: "same-origin",
          resourceFailureKind: "http-client-error",
          responseStatus: 404,
          responseSource: "edge",
          recoveredLater: false,
          foreignElement: false,
        },
      ],
    );
    const brokenImgB = fingerprintFromEvidence(
      "warn",
      null,
      "[client] Resource failed to load: <img>",
      [
        {
          tag: "img",
          resource: "/images/badges/b.png",
          applicationBundle: false,
          resourceOrigin: "same-origin",
          resourceFailureKind: "http-client-error",
          responseStatus: 404,
          responseSource: "edge",
          recoveredLater: false,
          foreignElement: false,
        },
      ],
    );
    expect(brokenImgA).toBeDefined();
    expect(brokenImgB).not.toBe(brokenImgA);

    const bodyLossA = fingerprintFromEvidence(
      "error",
      "TypeError",
      "[client] Endpoint call failed: leads/tracking/POST",
      [
        {
          failurePhase: "response-body",
          networkFailureKind: "page-hidden",
          status: 200,
          keepalive: true,
          isPublicUser: true,
          retryOfRequestId: null,
        },
      ],
    );
    const bodyLossB = fingerprintFromEvidence(
      "error",
      "TypeError",
      "[client] Endpoint call failed: leads/tracking/POST",
      [
        {
          failurePhase: "response-body",
          networkFailureKind: "page-hidden",
          status: 200,
          keepalive: true,
          isPublicUser: true,
          retryOfRequestId: null,
        },
      ],
    );
    expect(bodyLossA).toBeDefined();
    expect(bodyLossB).toBe(bodyLossA);
  });

  it("refreshes the stored message on conflict for host CPU steal warnings only", async () => {
    const plainMessage = "plain non-steal message";
    persistErrorLog("warn", plainMessage, undefined, [], "en-GLOBAL");
    // logger.warn passes structured metadata in extraMeta with error=undefined.
    persistErrorLog(
      "warn",
      HOST_CPU_STEAL_VENDOR_WARNING,
      undefined,
      [
        {
          vendor: "ExampleHost",
          box: "node-1",
          dayUtc: "2026-12-14",
          stallHostCpuStealPct: 67,
          lagMs: 109,
        },
        { node: "node-1-container" },
      ],
      "en-GLOBAL",
    );
    await waitForOccurrences(2);

    const plainRow = upserts.find((row) => row.message === plainMessage);
    const stealRow = upserts.find((row) =>
      row.message.includes("ExampleHost (node-1): 67% steal, 109 ms lag"),
    );
    expect(plainRow?.updatesMessageOnConflict).toBe(false);
    expect(stealRow?.updatesMessageOnConflict).toBe(true);
  });

  it("ignores per-email recipient, to and subject when fingerprinting SMTP send failures", async () => {
    const message = "Failed to send email";
    persistErrorLog(
      "error",
      message,
      {
        recipient: "alice@example.invalid",
        subject: "New signup | Italy",
        error:
          "Sending to domain:example.invalid is paced, the next slot opens in 31 s",
      },
      [],
      "en-GLOBAL",
    );
    persistErrorLog(
      "error",
      message,
      {
        recipient: "bob@other.invalid",
        subject: "New signup | Canada",
        error:
          "Sending to domain:example.invalid is paced, the next slot opens in 12 s",
      },
      [],
      "en-GLOBAL",
    );
    persistErrorLog(
      "error",
      message,
      {
        recipient: "bob@other.invalid",
        subject: "New signup | Canada",
        error:
          'SMTP failure: Message failed: 451 4.7.1 Ratelimit "mailcow" exceeded',
      },
      [],
      "en-GLOBAL",
    );
    await waitForOccurrences(3);
    const rows = upserts.filter((row) => row.message === message);
    expect(new Set(rows.map((row) => row.fingerprint)).size).toBe(2);
    expect(occurrencesFor(message)).toBe(3);
  });

  it("groups Drizzle multi-row VALUES and JSON-escaped params lines in metadata while keeping DB causes distinct", async () => {
    const message = "Failed to flush verified crawler page visits";
    persistErrorLog(
      "warn",
      message,
      {
        error:
          'Failed query: insert into "crawler_page_visits" ("bucket_day", "path", "visit_count") values ($1, $2, $3) on conflict do update\nparams: 2026-12-21T00:00:00.000Z,/en-US/story,1 | cause: Query read timeout',
        buckets: 1,
      },
      [],
      "en-GLOBAL",
    );
    persistErrorLog(
      "warn",
      message,
      {
        error:
          'Failed query: insert into "crawler_page_visits" ("bucket_day", "path", "visit_count") values ($1, $2, $3), ($4, $5, $6), ($7, $8, $9) on conflict do update\nparams: 2026-12-21T00:00:00.000Z,/de-DE/chat,2,2026-12-21T00:00:00.000Z,/en-US/pricing,3,2026-12-21T00:00:00.000Z,/fr-FR/story,1 | cause: Query read timeout',
        buckets: 3,
      },
      [],
      "en-GLOBAL",
    );
    persistErrorLog(
      "warn",
      message,
      {
        error:
          'Failed query: insert into "crawler_page_visits" ("bucket_day", "path", "visit_count") values ($1, $2, $3) on conflict do update\nparams: 2026-12-21T00:00:00.000Z,/en-US/story,1 | cause: timeout exceeded when trying to connect',
        buckets: 1,
      },
      [],
      "en-GLOBAL",
    );
    await waitForOccurrences(3);
    const rows = upserts.filter((row) => row.message === message);
    // Two distinct DB causes (Query read timeout vs connect timeout), NOT three rows
    expect(new Set(rows.map((row) => row.fingerprint)).size).toBe(2);
    expect(occurrencesFor(message)).toBe(3);
  });
});
