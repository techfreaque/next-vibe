import { afterEach, describe, expect, it } from "bun:test";

import {
  enablePgResultDiagnostics,
  largePgDispatchesDuring,
  pgStatementId,
} from "./pg-result-diagnostics";
import { pgDispatchLogger } from "./recent-dispatches";

describe("mid-size dispatches reach the existing lag-row array", () => {
  afterEach(() => {
    globalThis.__vibePgDecodeDiagnostics = undefined;
  });

  it("mirrors 16-127 parameter statements into largeDispatches only", () => {
    enablePgResultDiagnostics();
    const startedAt = Date.now();
    pgDispatchLogger.logQuery("select 1", { length: 3 });
    const statement = `insert into "chat_messages" (id) values ${"($1),".repeat(30)}`;
    pgDispatchLogger.logQuery(statement, { length: 30 });
    const mirrored = largePgDispatchesDuring(startedAt, Date.now());
    expect(mirrored).toHaveLength(1);
    expect(mirrored?.[0]).toMatchObject({
      queryId: pgStatementId(statement),
      queryName: "INSERT chat_messages",
      parameterCount: 30,
      caller: expect.stringMatching(
        /^src\/vibe\/database\/recent-dispatches\.test\.ts:\d+:\d+$/,
      ),
    });
  });

  it("leaves statements the diagnostics logger already keeps, and does nothing when diagnostics are off", () => {
    const startedAt = Date.now();
    pgDispatchLogger.logQuery("select 1", { length: 40 });
    expect(largePgDispatchesDuring(startedAt, Date.now())).toBeUndefined();
    enablePgResultDiagnostics();
    pgDispatchLogger.logQuery(
      `insert into "chat_messages" (id) values ${"($1),".repeat(200)}`,
      { length: 200 },
    );
    expect(largePgDispatchesDuring(startedAt, Date.now())).toEqual([
      expect.objectContaining({ parameterCount: 200 }),
    ]);
  });
});
