import { afterEach, describe, expect, it } from "bun:test";

import { pgDispatchLogger } from "./recent-dispatches";

describe("mid-size dispatches reach the existing lag-row array", () => {
  afterEach(() => {
    globalThis.__vibePgDecodeDiagnostics = undefined;
  });

  it("mirrors 16-127 parameter statements into largeDispatches only", () => {
    globalThis.__vibePgDecodeDiagnostics = { queries: new Map(), batches: [] };
    pgDispatchLogger.logQuery("select 1", { length: 3 });
    pgDispatchLogger.logQuery(
      `insert into "chat_messages" (id) values ${"($1),".repeat(30)}`,
      { length: 30 },
    );
    const mirrored = globalThis.__vibePgDecodeDiagnostics.largeDispatches;
    expect(mirrored).toHaveLength(1);
    expect(mirrored?.[0]?.parameterCount).toBe(30);
    expect(mirrored?.[0]?.queryName).toContain("chat_messages");
  });

  it("leaves statements the diagnostics logger already keeps, and does nothing when diagnostics are off", () => {
    pgDispatchLogger.logQuery("select 1", { length: 40 });
    globalThis.__vibePgDecodeDiagnostics = { queries: new Map(), batches: [] };
    pgDispatchLogger.logQuery(
      `insert into "chat_messages" (id) values ${"($1),".repeat(200)}`,
      { length: 200 },
    );
    const entries = globalThis.__vibePgDecodeDiagnostics.largeDispatches ?? [];
    expect(entries.filter((entry) => entry.parameterCount === 200)).toHaveLength(1);
  });
});
