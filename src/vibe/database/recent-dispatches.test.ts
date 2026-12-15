import { afterEach, describe, expect, it } from "bun:test";

import {
  pgDispatchesAroundStall,
  recordPgDispatch,
  resetPgDispatchesForTests,
} from "./recent-dispatches";

describe("recent pg dispatches", () => {
  afterEach(() => {
    resetPgDispatchesForTests();
  });

  it("returns the dispatches in and just after a stall, largest first", () => {
    recordPgDispatch("select 1", { length: 0 }, 900);
    recordPgDispatch("select 2", { length: 3 }, 1_050);
    recordPgDispatch(
      `insert into "chat_messages" (id) values ${"($1),".repeat(40)}`,
      { length: 400 },
      1_210,
    );
    recordPgDispatch("select 3", { length: 1 }, 2_000);
    const found = pgDispatchesAroundStall(1_000, 1_200);
    expect(found.map((entry) => entry.parameterCount)).toEqual([400, 3]);
    expect(found[0]?.atMsAfterStall).toBe(10);
    expect(found[0]?.queryName).toContain("chat_messages");
    expect(found[1]?.queryName).toBeNull();
  });

  it("keeps only the newest 32 dispatches", () => {
    for (let i = 0; i < 40; i++) {
      recordPgDispatch("select 1", { length: i }, 100 + i);
    }
    expect(pgDispatchesAroundStall(0, 1_000)[0]?.parameterCount).toBe(39);
    expect(globalThis.__vibeRecentPgDispatches).toHaveLength(32);
    expect(globalThis.__vibeRecentPgDispatches?.[0]?.parameterCount).toBe(8);
  });
});
