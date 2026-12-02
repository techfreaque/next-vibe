/**
 * Admin credit grant audit against the real schema (every migration on an
 * in-memory PGlite): a grant writes its credit_grant_audit row in the same
 * transaction, mails both ops inboxes after the commit, survives a failed
 * mail, and a grant without an actor writes nothing (incident 2026-12-01).
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import * as databaseModule from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

const pg = new PGlite();
const testDb = drizzle(pg);
const database = { ...databaseModule };
mock.module("next-vibe/database", () => ({
  ...database,
  db: testDb,
  isPglite: true,
}));
afterAll(() => pg.close());

const TARGET_ID = "13000000-0000-4000-8000-000000000001";
const ADMIN_ID = "13000000-0000-4000-8000-000000000002";
const ADMIN_LEAD_ID = "13000000-0000-4000-8000-000000000003";

beforeAll(async () => {
  const journal: { entries: Array<{ tag: string }> } = JSON.parse(
    readFileSync(join(process.cwd(), "drizzle", "meta", "_journal.json"), "utf8"),
  );
  for (const { tag } of journal.entries) {
    await pg.exec(
      readFileSync(join(process.cwd(), "drizzle", `${tag}.sql`), "utf8")
        .replaceAll(/CREATE EXTENSION IF NOT EXISTS vector[^;]*;/gi, "")
        .replaceAll(/vector\(\d+\)/gi, "text"),
    );
  }
  for (const [id, email] of [
    [TARGET_ID, "target.person@example.com"],
    [ADMIN_ID, "admin.person@example.com"],
  ] as const) {
    await pg.query(
      "INSERT INTO users (id, email, password, private_name, public_name, locale) VALUES ($1, $2, 'x', 'Test', 'Test', 'en-GLOBAL')",
      [id, email],
    );
  }
}, 180_000);

const logger = createEndpointLogger(false, defaultLocale);

function adminActor(): import("./grant-actor").CreditGrantActor {
  return {
    actorUserId: ADMIN_ID,
    actorLeadId: ADMIN_LEAD_ID,
    actorRoles: [UserPermissionRole.ADMIN],
    surface: "enums.grantSurface.remote",
    platform: Platform.CLI,
    remoteInstanceId: "hermes",
    remoteUserId: null,
    threadId: null,
    toolCallId: null,
    aiMessageId: null,
    cronTaskId: null,
    requestId: "req-audit-test",
    ip: "203.0.113.7",
  };
}

it("audits the grant in its transaction and alerts both inboxes", async () => {
  const { AdminAddCreditsRepository } = await import("./repository");
  const { creditGrantAudit, creditTransactions } = await import("../db");
  const { CreditGrantReason } = await import("../enum");
  const sent: Array<{ to: string; subject: string; text: string }> = [];
  const result = await AdminAddCreditsRepository.addCredits(
    { targetUserId: TARGET_ID, amount: 3000, reason: CreditGrantReason.TESTER },
    adminActor(),
    logger,
    defaultLocale,
    {
      enabled: () => true,
      send: async (mail) => {
        sent.push(mail);
        return { ok: true, detail: "sent" };
      },
    },
  );
  expect(result.success).toBe(true);
  if (!result.success || !result.data.packId) {
    return expect.unreachable("Expected a granted pack");
  }
  const [audit] = await testDb
    .select()
    .from(creditGrantAudit)
    .where(eq(creditGrantAudit.packId, result.data.packId));
  expect(audit).toMatchObject({
    targetUserId: TARGET_ID,
    amount: 3000,
    grantReason: CreditGrantReason.TESTER,
    actorUserId: ADMIN_ID,
    actorRoles: [UserPermissionRole.ADMIN],
    surface: "enums.grantSurface.remote",
    remoteInstanceId: "hermes",
    requestId: "req-audit-test",
    ip: "203.0.113.7",
  });
  const [ledger] = await testDb
    .select({ id: creditTransactions.id })
    .from(creditTransactions)
    .where(eq(creditTransactions.packId, result.data.packId));
  expect(audit?.transactionId).toBe(ledger?.id ?? "missing");

  expect(sent.map((mail) => mail.to)).toEqual([
    "hi@unbottled.ai",
    "thea@unbottled.ai",
  ]);
  const [mail] = sent;
  expect(mail?.subject).toContain("3,000 credits");
  expect(mail?.text).toContain(`Target: ta***@example.com (${TARGET_ID})`);
  expect(mail?.text).toContain(`Granted by: ad***@example.com (${ADMIN_ID})`);
  expect(mail?.text).toContain("Remote instance: hermes");
  expect(mail?.text).toContain("IP: 203.0.113.7");
  expect(mail?.text).not.toContain("target.person@");
});

it("keeps the grant when the alert mail fails", async () => {
  const { AdminAddCreditsRepository } = await import("./repository");
  const { CreditGrantReason } = await import("../enum");
  const errors: string[] = [];
  const result = await AdminAddCreditsRepository.addCredits(
    { targetUserId: TARGET_ID, amount: 5, reason: CreditGrantReason.FEEDBACK },
    adminActor(),
    { ...logger, error: (message: string) => errors.push(message) },
    defaultLocale,
    {
      enabled: () => true,
      send: async () => ({ ok: false, detail: "smtp down" }),
    },
  );
  expect(result.success).toBe(true);
  expect(errors).toEqual([
    "Credit grant alert mail failed",
    "Credit grant alert mail failed",
  ]);
});

it("writes nothing for a grant without an actor", async () => {
  const { AdminAddCreditsRepository } = await import("./repository");
  const { CreditGrantReason } = await import("../enum");
  const before = await pg.query<{ n: number }>(
    "SELECT count(*)::int AS n FROM credit_packs",
  );
  const sent: string[] = [];
  const result = await AdminAddCreditsRepository.addCredits(
    { targetUserId: TARGET_ID, amount: 10500, reason: CreditGrantReason.TESTER },
    { ...adminActor(), actorUserId: null, actorLeadId: null },
    logger,
    defaultLocale,
    {
      enabled: () => true,
      send: async (mail) => {
        sent.push(mail.to);
        return { ok: true, detail: "sent" };
      },
    },
  );
  expect(result.success).toBe(false);
  const after = await pg.query<{ n: number }>(
    "SELECT count(*)::int AS n FROM credit_packs",
  );
  expect(after.rows[0]?.n).toBe(before.rows[0]?.n ?? -1);
  expect(sent).toEqual([]);
});
