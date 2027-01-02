import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { defaultLocale } from "../../../core/i18n/core/config";
import { ErrorResponseTypes } from "../../../core/route/response.schema";
import { AnalyticsRange } from "../../../unified-ui/analytics/enum";
import { httpFailureSource } from "../../security-event";
import { createEndpointLogger } from "../../server";
import { upsertedMetadataSql } from "../cleared-details";
import type { recordErrorLogDaily as RecordErrorLogDaily } from "../daily";
import { errorLogDaily, errorLogs } from "../db";
import { type ErrorLogsPatchRequestOutput, GET, PATCH } from "./definition";
import {
  ErrorLogSourceFilter,
  ErrorLogStatusFilter,
  ErrorLogTrendSplit,
} from "./enum";
import { scopedTranslation } from "./i18n";
import type { ErrorLogsRepository as ErrorLogsRepositoryType } from "./repository";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("../../../database", () => ({ db }));

let ErrorLogsRepository: typeof ErrorLogsRepositoryType;
let recordErrorLogDaily: typeof RecordErrorLogDaily;
const { t } = scopedTranslation.scopedT(defaultLocale);
const logger = createEndpointLogger(false, defaultLocale);
const firstId = "8b6fa4b2-174a-438c-a664-478e9688c458";
const lastSeen = new Date("2026-11-24T08:12:00.000Z");
const clientFirstSeen = new Date("2026-11-23T08:00:00.000Z");

beforeAll(async () => {
  ({ ErrorLogsRepository } = await import("./repository"));
  ({ recordErrorLogDaily } = await import("../daily"));
  await pg.exec(`
    ${looseTable(errorLogs)}
    ${looseTable(errorLogDaily)}
    ALTER TABLE error_logs ADD UNIQUE (fingerprint);
    ALTER TABLE error_log_daily ADD PRIMARY KEY (fingerprint, day);
    ALTER TABLE error_log_daily ADD FOREIGN KEY (fingerprint)
      REFERENCES error_logs(fingerprint) ON DELETE CASCADE;
  `);
  await db.insert(errorLogs).values([
    {
      id: firstId,
      message: "Could not read job settings",
      fingerprint: "6f7c1b82d9e1",
      firstSeen: new Date("2026-11-19T08:00:00.000Z"),
      createdAt: lastSeen,
    },
    {
      message: "[client] Job X matching",
      fingerprint: "aaaaaaaaaaaa",
      metadata: [{ route: "/en-US/threads/private/new" }],
      createdAt: lastSeen,
      firstSeen: clientFirstSeen,
    },
    {
      message: "Settings key job_% does not exist",
      fingerprint: "bbbbbbbbbbbb",
      resolved: true,
      createdAt: lastSeen,
    },
  ]);
});

afterAll(async () => {
  await pg.close();
});

it("records which operation or target was missing from an error log update", async () => {
  const missingOperation = await ErrorLogsRepository.updateStatus(
    { fingerprint: "6f7c1b82d9e1" },
    firstId,
    t,
    logger,
  );
  const missingTarget = await ErrorLogsRepository.updateStatus(
    { resolved: true },
    firstId,
    t,
    logger,
  );
  expect(missingOperation).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  expect(httpFailureSource(missingOperation)).toMatchObject({
    stage: "handler-result",
    denialCode: "error-log-update-needs-one-operation",
  });
  expect(missingTarget).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  expect(httpFailureSource(missingTarget)).toMatchObject({
    stage: "handler-result",
    denialCode: "error-log-update-missing-target",
  });
});

it("changes nothing for an empty list of fingerprints", async () => {
  const result = await ErrorLogsRepository.updateStatus(
    { fingerprints: [], resolved: true },
    firstId,
    t,
    logger,
  );
  expect(result).toMatchObject({ success: true, data: { affectedRows: 0 } });
});

it("keeps a handover note beside a status as that status's note", async () => {
  const resolved = await ErrorLogsRepository.updateStatus(
    {
      fingerprint: "6f7c1b82d9e1",
      resolved: true,
      handoverNote: "fixed in abc",
    },
    firstId,
    t,
    logger,
  );
  const [row] = await db
    .select({ resolved: errorLogs.resolved, note: errorLogs.resolutionNote })
    .from(errorLogs)
    .where(eq(errorLogs.fingerprint, "6f7c1b82d9e1"));
  await ErrorLogsRepository.updateStatus(
    { fingerprint: "6f7c1b82d9e1", resolved: false },
    firstId,
    t,
    logger,
  );
  expect(resolved.success).toBe(true);
  expect(row).toEqual({ resolved: true, note: "fixed in abc" });
});

it("looks up a fingerprint or partial log ID and matches case-insensitive message text", async () => {
  for (const search of ["6f7c1b82", "8B6FA4B2", "JOB SETTINGS"]) {
    const result = await ErrorLogsRepository.getLogs(
      GET.requestSchema.parse({
        search,
        range: AnalyticsRange.ALL_TIME,
        group: false,
      }),
      t,
      logger,
    );
    expect(result.success && result.data.logs.map((log) => log.id)).toEqual([
      firstId,
    ]);
  }
});

it("matches literal percent and underscore without counting unrelated groups", async () => {
  const result = await ErrorLogsRepository.getLogs(
    GET.requestSchema.parse({
      search: "job_%",
      range: AnalyticsRange.ALL_TIME,
      status: ErrorLogStatusFilter.RESOLVED,
    }),
    t,
    logger,
  );
  expect(result.success && result.data.totalCount).toBe(1);
  expect(result.success && result.data.unresolvedCount).toBe(2);
});

it("counts unresolved classes within the selected period as well as filters", async () => {
  const result = await ErrorLogsRepository.getLogs(
    GET.requestSchema.parse({
      range: AnalyticsRange.CUSTOM,
      from: "2026-11-20",
      to: "2026-11-22",
      search: "job",
      group: false,
    }),
    t,
    logger,
  );
  expect(result.success && result.data.kpis).toMatchObject({
    unresolved: 2,
    unresolvedMatching: 2,
    unresolvedInView: 1,
  });
  expect(result.success && result.data.totalCount).toBe(1);
});

it("uses the requested page size and keeps equal timestamps in deterministic order", async () => {
  const firstPage = await ErrorLogsRepository.getLogs(
    GET.requestSchema.parse({
      limit: 1,
      offset: 0,
      group: false,
      range: AnalyticsRange.ALL_TIME,
    }),
    t,
    logger,
  );
  const nextPage = await ErrorLogsRepository.getLogs(
    GET.requestSchema.parse({
      limit: 1,
      offset: 1,
      group: false,
      range: AnalyticsRange.ALL_TIME,
    }),
    t,
    logger,
  );
  expect(firstPage.success && firstPage.data.hasMore).toBe(true);
  expect(nextPage.success && nextPage.data.hasMore).toBe(false);
  expect(firstPage.success && firstPage.data.logs[0]?.id).not.toBe(
    nextPage.success && nextPage.data.logs[0]?.id,
  );
});

it("records daily occurrences with distinct users and charts them", async () => {
  const userA = "11111111-1111-4111-8111-111111111111";
  const userB = "22222222-2222-4222-8222-222222222222";
  const lead = "33333333-3333-4333-8333-333333333333";
  // The backfilled lifetime total predates daily counting and stays excluded.
  await recordErrorLogDaily({
    fingerprint: "6f7c1b82d9e1",
    occurrences: 100,
    metadata: [],
    at: new Date("2026-11-21T09:00:00.000Z"),
  });
  await recordErrorLogDaily({
    fingerprint: "aaaaaaaaaaaa",
    occurrences: 2,
    metadata: [{ userId: userA, leadId: lead }],
    at: clientFirstSeen,
  });
  await recordErrorLogDaily({
    fingerprint: "aaaaaaaaaaaa",
    occurrences: 3,
    metadata: [{ userId: userB }, { userId: userA }],
    at: lastSeen,
  });
  await recordErrorLogDaily({
    fingerprint: "6f7c1b82d9e1",
    occurrences: 4,
    metadata: [],
    at: lastSeen,
  });

  const result = await ErrorLogsRepository.getLogs(
    GET.requestSchema.parse({
      range: AnalyticsRange.CUSTOM,
      from: "2026-11-01",
      to: "2026-11-30",
      group: false,
      split: ErrorLogTrendSplit.NEW_VS_RECURRING,
    }),
    t,
    logger,
  );
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  const { kpis, trend, logs, byEndpoint } = result.data;
  expect(kpis.unresolved).toBe(2);
  expect(kpis.occurrences.value).toBe(9);
  expect(kpis.affectedUsers.value).toBe(2);
  expect(kpis.affectedLeads.value).toBe(1);
  const total = (key: string): number =>
    trend.series
      .find((s) => s.key === key)
      ?.values.reduce((a, b) => a + b, 0) ?? 0;
  // The first two client hits are new, and the later hits are recurring.
  expect(total("new")).toBe(2);
  expect(total("recurring")).toBe(3 + 4);
  // ordered by hits in period
  expect(logs.map((l) => l.fingerprint)).toEqual([
    "aaaaaaaaaaaa",
    "6f7c1b82d9e1",
  ]);
  expect(logs[0]?.windowOccurrences).toBe(5);
  expect(logs[0]?.source).toBe("client");
  expect(logs[0]?.endpoint).toBe("/threads/private/new");
  expect(logs[0]?.userIds).toEqual([userA, userB]);
  expect(
    byEndpoint.find((r) => r.key === "/threads/private/new")?.metrics,
  ).toEqual({ occurrences: 5, classes: 1, unresolved: 1 });

  const server = await ErrorLogsRepository.getLogs(
    GET.requestSchema.parse({
      range: AnalyticsRange.CUSTOM,
      from: "2026-11-01",
      to: "2026-11-30",
      source: ErrorLogSourceFilter.SERVER,
    }),
    t,
    logger,
  );
  expect(server.success && server.data.logs.map((l) => l.fingerprint)).toEqual([
    "6f7c1b82d9e1",
  ]);
  expect(server.success && server.data.kpis.occurrences.value).toBe(4);
});

it("resolves several fingerprints at once and reopens them", async () => {
  const fingerprints = ["6f7c1b82d9e1", "aaaaaaaaaaaa"];
  const resolved = await ErrorLogsRepository.updateStatus(
    PATCH.requestSchema.parse({
      fingerprints: JSON.stringify(fingerprints),
      resolved: true,
    }),
    undefined,
    t,
    logger,
  );
  expect(resolved.success && resolved.data.affectedRows).toBe(2);
  const after = await ErrorLogsRepository.getLogs(
    GET.requestSchema.parse({ range: AnalyticsRange.ALL_TIME }),
    t,
    logger,
  );
  expect(after.success && after.data.kpis.unresolved).toBe(0);
  const reopened = await ErrorLogsRepository.updateStatus(
    PATCH.requestSchema.parse({
      fingerprints: fingerprints.join(", "),
      resolved: false,
    }),
    undefined,
    t,
    logger,
  );
  expect(reopened.success && reopened.data.affectedRows).toBe(2);
});

it("takes the 8 characters a listing prints, unless they fit two groups", async () => {
  await db.insert(errorLogs).values([
    { message: "Short A", fingerprint: "3G4KI2FAaaaaaaaa", createdAt: lastSeen },
    { message: "Short B", fingerprint: "RET_qm8ybbbbbbbb", createdAt: lastSeen },
    { message: "Twin", fingerprint: "TwinTwin11111111", createdAt: lastSeen },
    { message: "Twin", fingerprint: "TwinTwin22222222", createdAt: lastSeen },
  ]);
  const resolved = await ErrorLogsRepository.updateStatus(
    { fingerprints: ["3G4KI2FA", "RET_qm8y"], resolved: true },
    undefined,
    t,
    logger,
  );
  expect(resolved.success && resolved.data.affectedRows).toBe(2);
  const single = await ErrorLogsRepository.updateStatus(
    { fingerprint: "3G4KI2FA", resolved: false },
    undefined,
    t,
    logger,
  );
  expect(single.success && single.data.responseFingerprint).toBe(
    "3G4KI2FAaaaaaaaa",
  );
  const shown = await ErrorLogsRepository.getLogs(
    GET.requestSchema.parse({
      range: AnalyticsRange.ALL_TIME,
      fingerprint: "RET_qm8y",
      status: ErrorLogStatusFilter.ALL,
    }),
    t,
    logger,
  );
  expect(shown.success && shown.data.logs.map((l) => l.fingerprint)).toEqual([
    "RET_qm8ybbbbbbbb",
  ]);
  const twins = await ErrorLogsRepository.updateStatus(
    { fingerprint: "TwinTwin", resolved: true },
    undefined,
    t,
    logger,
  );
  expect(twins).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  await db.delete(errorLogs).where(inArray(errorLogs.fingerprint, [
    "3G4KI2FAaaaaaaaa",
    "RET_qm8ybbbbbbbb",
    "TwinTwin11111111",
    "TwinTwin22222222",
  ]));
});

it("rejects malformed or mixed-type JSON fingerprint lists before lookup", () => {
  for (const fingerprints of ['["abc123"', '["abc123", 42]']) {
    expect(
      PATCH.requestSchema.safeParse({ fingerprints, resolved: true }).success,
    ).toBe(false);
  }
});

it.each([
  ["id", { id: "00000000", resolved: true }, [1, 1, 0, 1]],
  [
    "fingerprint",
    { fingerprint: "AbCd-Ef_GhIjKlMn", resolved: true },
    [1, 1, 1, 0],
  ],
  [
    "fingerprints",
    {
      fingerprints: [
        "AbCd-Ef_GhIjKlMn",
        "00000000-0000-0000-0000-000000000000",
        "missing-fingerprint",
        "missing-fingerprint",
      ],
      resolved: true,
    },
    [4, 3, 1, 1],
  ],
  [
    "similarTo",
    { similarTo: "missing-reference", resolved: true },
    [1, 1, 0, 0],
  ],
] satisfies Array<
  [string, ErrorLogsPatchRequestOutput, [number, number, number, number]]
>)(
  "reports a missing %s selector without logging its values",
  async (
    selectorKind,
    selector,
    [
      selectorCount,
      distinctSelectorCount,
      fingerprintShapedCount,
      rowIdShapedCount,
    ],
  ) => {
    const warning = spyOn(logger, "warn").mockImplementation(() => undefined);
    try {
      const result = await ErrorLogsRepository.updateStatus(
        selector,
        undefined,
        t,
        logger,
      );
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.NOT_FOUND,
        message:
          selectorKind !== "id" && rowIdShapedCount > 0
            ? t("patch.fields.id.description")
            : expect.stringMatching(/^No group matches [^{]+\. A fingerprint/),
      });
      expect(warning.mock.calls).toEqual([
        [
          "[ErrorLogs] Status update selector matched no rows",
          {
            selectorKind,
            refusalDetail: {
              selectorCount,
              distinctSelectorCount,
              fingerprintShapedCount,
              rowIdShapedCount,
              selectorLengths: expect.any(Array),
              matchedRows: 0,
            },
          },
        ],
      ]);
    } finally {
      warning.mockRestore();
    }
  },
);

it("groups classes with the same message and resolves the whole group", async () => {
  await db.insert(errorLogs).values([
    {
      message: "Same failure",
      fingerprint: "grp-a",
      occurrences: 5,
      createdAt: lastSeen,
    },
    {
      message: "Same failure",
      fingerprint: "grp-b",
      occurrences: 2,
      createdAt: lastSeen,
    },
  ]);
  const grouped = await ErrorLogsRepository.getLogs(
    GET.requestSchema.parse({
      range: AnalyticsRange.ALL_TIME,
      search: "Same failure",
    }),
    t,
    logger,
  );
  expect(grouped.success && grouped.data.logs.length).toBe(1);
  expect(grouped.success && grouped.data.logs[0]?.fingerprint).toBe("grp-a");
  expect(grouped.success && grouped.data.logs[0]?.similar).toBe(1);
  expect(grouped.success && grouped.data.logs[0]?.occurrences).toBe(7);

  const resolved = await ErrorLogsRepository.updateStatus(
    { similarTo: "grp-b", resolved: true },
    undefined,
    t,
    logger,
  );
  expect(resolved.success && resolved.data.affectedRows).toBe(2);
});

it("keeps the resolution note, who and when on the row through a reopen", async () => {
  await db.insert(errorLogs).values({
    message: "Noted failure",
    fingerprint: "note-a",
    occurrences: 1,
    createdAt: lastSeen,
  });
  const resolver = "123e4567-e89b-12d3-a456-426614174000";
  const resolved = await ErrorLogsRepository.updateStatus(
    PATCH.requestSchema.parse({
      fingerprint: "note-a",
      resolved: true,
      resolutionNote: "  Retry ignored Retry-After; fixed in 1b0311f52e.  ",
    }),
    resolver,
    t,
    logger,
  );
  expect(resolved.success && resolved.data.affectedRows).toBe(1);
  const read = async (): Promise<
    | {
        resolved: boolean;
        resolutionNote: string | null;
        resolvedBy: string | null;
        resolvedAt: string | null;
      }
    | undefined
  > => {
    const list = await ErrorLogsRepository.getLogs(
      GET.requestSchema.parse({
        range: AnalyticsRange.ALL_TIME,
        search: "Noted failure",
        status: ErrorLogStatusFilter.ALL,
      }),
      t,
      logger,
    );
    return list.success ? list.data.logs[0] : undefined;
  };
  const afterResolve = await read();
  expect(afterResolve).toMatchObject({
    resolved: true,
    resolutionNote: "Retry ignored Retry-After; fixed in 1b0311f52e.",
    resolvedBy: resolver,
  });
  expect(afterResolve?.resolvedAt).toEqual(expect.any(String));

  // Reopening keeps the last resolution for the next reader.
  await ErrorLogsRepository.updateStatus(
    PATCH.requestSchema.parse({ fingerprint: "note-a", resolved: false }),
    resolver,
    t,
    logger,
  );
  expect(await read()).toMatchObject({
    resolved: false,
    resolutionNote: "Retry ignored Retry-After; fixed in 1b0311f52e.",
  });

  // A later resolve without a note replaces the stale explanation.
  await ErrorLogsRepository.updateStatus(
    PATCH.requestSchema.parse({ fingerprint: "note-a", resolved: true }),
    undefined,
    t,
    logger,
  );
  expect(await read()).toMatchObject({
    resolved: true,
    resolutionNote: null,
    resolvedBy: null,
  });
});

it("saves a note that is sent together with the open status", async () => {
  const message = "Synthetic open note case";
  await db.insert(errorLogs).values([
    { fingerprint: "open-note-a", message, resolutionNote: "Earlier fix" },
    {
      fingerprint: "open-note-b",
      message,
      resolved: true,
      resolutionNote: "Reviewed",
    },
  ]);
  const notes = (): Promise<
    { resolved: boolean; resolutionNote: string | null }[]
  > =>
    db
      .select({
        resolved: errorLogs.resolved,
        resolutionNote: errorLogs.resolutionNote,
      })
      .from(errorLogs)
      .where(eq(errorLogs.message, message))
      .orderBy(errorLogs.fingerprint);

  const single = await ErrorLogsRepository.updateStatus(
    PATCH.requestSchema.parse({
      fingerprint: "open-note-a",
      resolved: false,
      handoverNote: "Still open, check the trace.",
    }),
    undefined,
    t,
    logger,
  );
  expect(single.success && single.data.affectedRows).toBe(1);
  expect(await notes()).toEqual([
    { resolved: false, resolutionNote: "Still open, check the trace." },
    { resolved: true, resolutionNote: "Reviewed" },
  ]);

  const similar = await ErrorLogsRepository.updateStatus(
    PATCH.requestSchema.parse({
      similarTo: "open-note-a",
      resolved: false,
      resolutionNote: "Both came back.",
    }),
    undefined,
    t,
    logger,
  );
  expect(similar.success && similar.data.affectedRows).toBe(2);
  expect(await notes()).toEqual([
    { resolved: false, resolutionNote: "Both came back." },
    { resolved: false, resolutionNote: "Both came back." },
  ]);
});

it("saves a handover note on open members without reopening resolved siblings", async () => {
  const message = "Synthetic handover case";
  const resolvedAt = new Date("2026-11-25T10:00:00Z");
  await db.insert(errorLogs).values([
    { fingerprint: "handover-a", message },
    { fingerprint: "handover-b", message, resolvedAt },
    {
      fingerprint: "handover-c",
      message,
      resolved: true,
      resolutionNote: "Reviewed",
    },
  ]);

  const result = await ErrorLogsRepository.updateStatus(
    PATCH.requestSchema.parse({
      similarTo: "handover-a",
      handoverNote: "  Reproduce with the test account.  ",
    }),
    undefined,
    t,
    logger,
  );
  expect(result.success && result.data).toMatchObject({
    responseResolved: false,
    affectedRows: 2,
  });

  const list = await ErrorLogsRepository.getLogs(
    GET.requestSchema.parse({ search: message, group: false }),
    t,
    logger,
  );
  expect(list.success && list.data.logs).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        fingerprint: "handover-a",
        resolved: false,
        resolutionNote: "Reproduce with the test account.",
        resolvedAt: null,
      }),
      expect.objectContaining({
        fingerprint: "handover-b",
        resolved: false,
        resolutionNote: "Reproduce with the test account.",
        resolvedAt: resolvedAt.toISOString(),
      }),
    ]),
  );
  const { rows } = await pg.query<{
    resolved: boolean;
    resolution_note: string;
  }>(
    "SELECT resolved, resolution_note FROM error_logs WHERE fingerprint = 'handover-c'",
  );
  expect(rows).toEqual([{ resolved: true, resolution_note: "Reviewed" }]);

  await db.insert(errorLogs).values({
    fingerprint: "handover-new",
    message,
    occurrences: 10,
  });
  const grouped = await ErrorLogsRepository.getLogs(
    GET.requestSchema.parse({
      search: message,
      group: true,
      status: ErrorLogStatusFilter.ACTIVE,
    }),
    t,
    logger,
  );
  expect(grouped.success && grouped.data.logs).toEqual([
    expect.objectContaining({
      fingerprint: "handover-new",
      resolutionNote: "Reproduce with the test account.",
    }),
  ]);
});

it("clears the stored details of named groups only, and says when and by whom", async () => {
  const secret = "PRIVATE-TEXT";
  const message = `Synthetic leak ${secret}`;
  const row = {
    message,
    stackTrace: `Error: ${secret}`,
    metadata: [{ args: { [secret]: "x" } }],
    recentEvidence: [{ note: secret }],
    resolutionNote: "Check the parser next.",
    occurrences: 7,
    firstSeen: clientFirstSeen,
    createdAt: lastSeen,
  };
  await db.insert(errorLogs).values([
    { ...row, fingerprint: "leak-named" },
    { ...row, fingerprint: "leak-sibling" },
    {
      ...row,
      fingerprint: "leak-merged",
      resolved: true,
      occurrences: 0,
      metadata: [{ note: secret, fingerprintMergedInto: "abcdefghijklmnop" }],
    },
  ]);
  const clear = (
    input: ErrorLogsPatchRequestOutput,
  ): ReturnType<typeof ErrorLogsRepository.updateStatus> =>
    ErrorLogsRepository.updateStatus(input, firstId, t, logger);

  // Never without named fingerprints, never together with a status or note.
  for (const input of [
    { clearDetails: true },
    { clearDetails: true, fingerprints: [] },
    { clearDetails: true, similarTo: "leak-named" },
    { clearDetails: true, id: firstId },
    { clearDetails: true, fingerprint: "leak-named", similarTo: "leak-named" },
    { clearDetails: true, fingerprint: "leak-named", resolved: true },
    { clearDetails: true, fingerprint: "leak-named", handoverNote: "x" },
    { clearMessage: true, fingerprint: "leak-named" },
  ]) {
    const refused = await clear(input);
    expect(refused.success).toBe(false);
  }
  const before = await pg.query<{ n: number }>(
    "SELECT count(*)::int AS n FROM error_logs WHERE stack_trace LIKE '%PRIVATE-TEXT%'",
  );
  expect(before.rows[0]?.n).toBe(3);

  const result = await clear({
    fingerprints: ["leak-named", "leak-merged"],
    clearDetails: true,
    clearMessage: true,
  });
  expect(result.success && result.data.affectedRows).toBe(2);
  expect(JSON.stringify(result)).not.toContain(secret);

  const stored = await pg.query<{
    fingerprint: string;
    metadata: Record<string, string>[];
    content: string;
    resolution_note: string;
    occurrences: number;
    created_at: Date;
  }>(
    "SELECT *, e::text AS content FROM error_logs e WHERE fingerprint LIKE 'leak-%'",
  );
  const byName = new Map(stored.rows.map((r) => [r.fingerprint, r]));
  expect(byName.get("leak-named")?.content).not.toContain(secret);
  expect(byName.get("leak-merged")?.content).not.toContain(secret);
  expect(byName.get("leak-sibling")?.content).toContain(secret);
  expect(byName.get("leak-named")).toMatchObject({
    message: "[cleared] leak-named",
    occurrences: 7,
    resolution_note: "Check the parser next.",
  });
  // A merged group still points at the group its occurrences go to.
  expect(byName.get("leak-merged")?.metadata[0]).toEqual({
    fingerprintMergedInto: "abcdefghijklmnop",
  });

  // A new occurrence brings its own details and keeps the mark.
  await db
    .insert(errorLogs)
    .values({
      fingerprint: "leak-named",
      message,
      metadata: [{ route: "/en-US/threads" }],
    })
    .onConflictDoUpdate({
      target: errorLogs.fingerprint,
      set: { metadata: upsertedMetadataSql },
    });
  const list = await ErrorLogsRepository.getLogs(
    GET.requestSchema.parse({
      search: "leak-named",
      range: AnalyticsRange.ALL_TIME,
      group: false,
    }),
    t,
    logger,
  );
  expect(list.success && list.data.logs).toEqual([
    expect.objectContaining({
      metadata: [{ route: "/en-US/threads" }],
      detailsCleared: {
        detailsClearedAt: result.success && result.data.detailsClearedAt,
        detailsClearedBy: firstId,
      },
    }),
  ]);
});
