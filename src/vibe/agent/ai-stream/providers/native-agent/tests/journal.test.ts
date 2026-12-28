import assert from "node:assert/strict";
import { join } from "node:path";
import { after, test } from "node:test";

import {
  AgentStatus,
  CodingAgentProvider,
} from "../../../../coding-agent/enum";
import {
  readJournal,
  readSourcePolicyRows,
  startJournalTurn,
} from "../runtime/journal";
import { removeTestDirs, testDir } from "./test-paths.fixture";

after(removeTestDirs);

const writer = join(import.meta.dirname, "journal-writer.fixture.ts");

test("independent concurrent writers and readers preserve cursor order across pages", async () => {
  const dir = testDir("agent-journal-");
  const names = ["bravo", "alpha", "delta", "charlie", "foxtrot", "echo"];
  const children = names.map((name) =>
    Bun.spawn([process.execPath, writer, dir, name, "20"], {
      stdout: "ignore",
      stderr: "inherit",
    }),
  );
  let cursor = 0;
  let completed = 0;
  const observed: number[] = [];
  const exits = Promise.all(
    children.map(async (child) => {
      const code = await child.exited;
      completed++;
      return code;
    }),
  );
  while (completed < children.length) {
    const page = readJournal(dir, cursor, undefined, 7);
    cursor = page.nextCursor;
    observed.push(...page.events.map((event) => event.cursor));
    await Bun.sleep(5);
  }
  assert.deepEqual(
    await exits,
    names.map(() => 0),
  );
  let more = true;
  while (more) {
    const page = readJournal(dir, cursor, undefined, 7);
    cursor = page.nextCursor;
    observed.push(...page.events.map((event) => event.cursor));
    more = page.hasMore;
  }
  const total = names.length * 42;
  assert.equal(observed.length, total);
  for (const [index, observedCursor] of observed.entries()) {
    assert.equal(observedCursor, index + 1);
  }
  assert.deepEqual(readJournal(dir, cursor), {
    events: [],
    nextCursor: total,
    hasMore: false,
  });
  for (const name of names) {
    const page = readJournal(dir, 0, name);
    assert.deepEqual(
      page.events.map((event) => event.type),
      [
        "start",
        ...Array.from({ length: 20 }, () => ["message", "tool"]).flat(),
        "completed",
      ],
    );
    assert.equal(new Set(page.events.map((event) => event.turnId)).size, 1);
    assert.equal(page.nextCursor, total);
  }
});

test("replays after a filtered checkpoint and recovers a dead writer once", async () => {
  const dir = testDir("agent-journal-reconnect-");
  const live = startJournalTurn(dir, "named", CodingAgentProvider.CLAUDE_CODE);
  live.progress("message", "first");
  const first = readJournal(dir, 0, "named", 1);
  assert.equal(first.hasMore, true);
  assert.equal(first.nextCursor, first.events[0]?.cursor);
  const child = Bun.spawn(
    [process.execPath, writer, dir, "orphan", "abandon"],
    {
      stdout: "ignore",
      stderr: "inherit",
    },
  );
  assert.equal(await child.exited, 0);
  live.finish(AgentStatus.INTERRUPTED);
  live.close();

  const replay = readJournal(dir, first.nextCursor, "named");
  assert.deepEqual(
    replay.events.map((event) => event.type),
    ["message", "interrupted"],
  );
  const orphan = readJournal(dir, 0, "orphan");
  assert.deepEqual(
    orphan.events.map((event) => event.type),
    ["start", "failed"],
  );
  assert.equal(orphan.nextCursor, replay.nextCursor);
  assert.deepEqual(readJournal(dir, undefined), {
    events: [],
    nextCursor: replay.nextCursor,
    hasMore: false,
  });
});

test("processes changing one usage rule at the same time lose no change", async () => {
  const dir = testDir("agent-source-policies-");
  const fixture = join(import.meta.dirname, "source-policy-writer.fixture.ts");
  const children = Array.from({ length: 8 }, () =>
    Bun.spawn([process.execPath, fixture, dir, "10"], {
      stdout: "ignore",
      stderr: "inherit",
    }),
  );
  let reads = 0;
  let running = true;
  const exits = Promise.all(children.map((child) => child.exited)).finally(
    () => {
      running = false;
    },
  );
  while (running) {
    readSourcePolicyRows(dir);
    reads++;
    await Bun.sleep(5);
  }
  assert.deepEqual(
    await exits,
    children.map(() => 0),
  );
  assert.ok(reads > 0);
  assert.equal(readSourcePolicyRows(dir)[0]?.pacing, "80");
});
