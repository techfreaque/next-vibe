import { readFile } from "node:fs/promises";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { installationModuleSettings } from "next-vibe/core/installation-modules/db";
import { drizzle } from "drizzle-orm/pglite";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import definitions from "./definition";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const migration = new URL(
  "../../../../drizzle/20261203054528_system_mailbox_suppression.sql",
  import.meta.url,
);
const admin: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  isPublic: false,
  roles: [UserRole.ADMIN],
};
// Fingerprints from the invented import fixture for the address and domain.
const exact = "53dbc72aca15b087d623bfba1ccaba0ad1b26864dd356acf7c1d8e54781d5157";
const domain = "1f30273176bf43428242811a3bd5e04653804cff849e2ac73a14aa6e00c66a48";

beforeAll(async () => {
  await pg.exec(looseTable(installationModuleSettings));
  await pg.exec(await readFile(migration, "utf8"));
  await pg.exec(
    `CREATE TABLE IF NOT EXISTS "users" ("id" uuid PRIMARY KEY, "is_banned" boolean NOT NULL DEFAULT false, "is_active" boolean NOT NULL DEFAULT true);`,
  );
  await pg.query(
    `INSERT INTO "users" ("id", "is_banned", "is_active") VALUES ($1, false, true);`,
    [admin.id],
  );
});
afterAll(() => pg.close());

it("imports rules through the admin endpoint and applies the shared policy", async () => {
  const { lookupSystemMailboxSuppression: lookup } = await import("./lookup");
  const toolExecutionContext = rootlessToolExecutionContext();
  const submit = (
    ruleTokens: string[],
    user = admin,
  ): ReturnType<typeof sendTestRequest<typeof definitions.POST>> =>
    sendTestRequest({
      endpoint: definitions.POST,
      data: { ruleTokens },
      user,
      toolExecutionContext,
    });

  expect(await lookup("no-reply@example.com")).toBeNull();
  expect(await submit([exact, domain], { ...admin, roles: [UserRole.CUSTOMER] })).toMatchObject({
    success: false,
  });
  expect(await lookup("no-reply@example.com")).toBeNull();

  expect(await submit([])).toMatchObject({ success: false });
  const invalid = "invalid@example.net";
  const refused = await submit([invalid]);
  expect(refused).toMatchObject({ success: false });
  expect(JSON.stringify(refused)).not.toContain(invalid);
  expect(await lookup("no-reply@example.com")).toBeNull();

  expect(await submit([exact, domain, exact])).toMatchObject({
    success: true,
    data: { accepted: 2, added: 2 },
  });
  expect(await submit([domain])).toMatchObject({
    success: true,
    data: { accepted: 1, added: 0 },
  });
  expect(await lookup(" No-Reply@EXAMPLE.COM ")).toBe(true);
  expect(await lookup("other@example.com")).toBe(false);
  expect(await lookup("other@blocked.example")).toBe(true);
  expect(await lookup("other@a.blocked.example")).toBe(true);
  expect(await lookup("other@unblocked.example")).toBe(false);
});

it("batches large cohort lookups across event-loop turns with deduplicated domain hashes", async () => {
  const { listSystemMailboxSuppressedEmails } = await import("./lookup");
  const cohort = Array.from({ length: 250 }, (_, index) =>
    index === 0
      ? "No-Reply@EXAMPLE.COM"
      : index === 180
        ? "user@sub.blocked.example"
        : `member-${index}@unblocked.example`,
  );

  let macrotaskTurns = 0;
  let running = true;
  const tick = (): void => {
    macrotaskTurns += 1;
    if (running) {
      setImmediate(tick);
    }
  };
  setImmediate(tick);

  const hits = await listSystemMailboxSuppressedEmails(cohort);
  running = false;

  expect(macrotaskTurns).toBeGreaterThanOrEqual(2);
  expect([...hits].toSorted()).toEqual([
    "No-Reply@EXAMPLE.COM",
    "user@sub.blocked.example",
  ]);
});
