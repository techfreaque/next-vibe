import { PGlite } from "@electric-sql/pglite";
import { expect, it } from "bun:test";

import { partitionCountsQuery } from "./query";
import { extractReadyRevisions } from "./registers";

it("counts unresolved groups once using the zero-pass precedence and UTC window", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      CREATE TABLE error_logs (
        message text NOT NULL,
        resolved boolean NOT NULL,
        last_seen timestamp NOT NULL
      );
      INSERT INTO error_logs VALUES
        ('[Proxy] provider error', false, (now() at time zone 'UTC') - interval '20 minutes'),
        ('[client] OpenAI error', false, (now() at time zone 'UTC') - interval '70 minutes'),
        ('AI/ML API failed', false, now() at time zone 'UTC'),
        ('unclassified failure', true, now() at time zone 'UTC');
    `);
    const { rows } = await db.query<{ report: string }>(partitionCountsQuery);
    expect(JSON.parse(rows[0]?.report ?? "null")).toEqual({
      partitions: {
        infra: { open: 1, recent: 1 },
        ai: { open: 1, recent: 1 },
        client: { open: 1, recent: 0 },
        rest: { open: 0, recent: 0 },
      },
    });
  } finally {
    await db.close();
  }
});

it("reads READY declarations without harvesting historical references from prose", () => {
  expect(extractReadyRevisions([
    "**READY TO DEPLOY** `abcdef1234`, `cdef123456` are on origin/dev.",
    "- READY on origin/dev `123abc4567`.",
    "READY TO DEPLOY: none new (all in live r1214p 7317f56f1f)",
    "Already deployed 934567abcf.",
    "**READY** `abcdef1234` for issue deadbeef01.",
  ].join("\n"))).toEqual(["abcdef1234", "cdef123456", "123abc4567"]);
});
