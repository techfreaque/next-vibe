import { PGlite } from "@electric-sql/pglite";
import { afterAll, expect, it } from "bun:test";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";

import { leadEmailUniqueViolation } from "../../database/error-diagnostics";
import { leadEmailPeerQuery } from "./email-index-evidence";

const pg = new PGlite();
const db = drizzle(pg);

afterAll(async () => {
  await pg.close();
});

const TARGET_ID = "00000000-0000-4000-8000-000000000001";
const PEER_ID = "00000000-0000-4000-8000-000000000002";

it("confirms an exact email peer and excludes self and case variants", async () => {
  for (const [peerEmail, expected] of [
    ["same@example.invalid", true],
    ["SAME@example.invalid", false],
    [null, false],
  ] as const) {
    const { rows } = await db.execute<{ hasPeer: boolean }>(sql`
      WITH leads(id, email) AS (
        VALUES (${TARGET_ID}::uuid, 'same@example.invalid'::text),
               (${PEER_ID}::uuid, ${peerEmail}::text)
      )
      ${leadEmailPeerQuery(TARGET_ID)}
    `);
    expect(rows).toEqual([{ hasPeer: expected }]);
  }
});

it("reports only safe evidence for the lead email constraint", () => {
  const failure = Object.assign(new Error("private driver message"), {
    code: "23505",
    constraint: "leads_email_unique",
  });
  expect(
    leadEmailUniqueViolation(new Error("bound query text", { cause: failure })),
  ).toEqual({ databaseCode: "23505", constraint: "leads_email_unique" });
  const unrelated = new Error("unrelated");
  unrelated.cause = unrelated;
  expect(leadEmailUniqueViolation(unrelated)).toBeUndefined();
});
