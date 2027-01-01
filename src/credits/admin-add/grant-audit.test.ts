import type { PGlite } from "@electric-sql/pglite";
/**
 * Admin credit grant audit against the migrated schema: a grant writes its credit_grant_audit row in the same
 * transaction, mails both ops inboxes only when it is unusual, survives a failed
 * mail, and a grant without an actor writes nothing (incident 2026-12-01).
 */

import { afterAll, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import * as databaseModule from "next-vibe/database";
import { REMOTE_ORIGIN_INSTANCE_HEADER } from "next-vibe/execute-tool/constants";
import { withDirectDispatchContext } from "next-vibe/execute-tool/repository/transport/direct-context";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { scopedTranslation as aiTranslation } from "next-vibe/platforms/ai/i18n";
import { Platform } from "next-vibe/platforms/platforms";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
import { NextRequest } from "next-vibe/ui/lib/request";

import { BEARER_LEAD_ID_SEPARATOR } from "@/env/constants";

let pg: PGlite;
let testDb: ReturnType<typeof drizzle>;
const database = { ...databaseModule };
afterAll(() => pg.close());

const TARGET_ID = "13000000-0000-4000-8000-000000000001";
const ADMIN_ID = "13000000-0000-4000-8000-000000000002";
const ADMIN_LEAD_ID = "13000000-0000-4000-8000-000000000003";
const REMOTE_USER_ID = "13000000-0000-4000-8000-000000000004";
const connector: JwtPrivatePayloadType = {
  id: ADMIN_ID,
  leadId: ADMIN_LEAD_ID,
  isPublic: false,
  roles: [UserPermissionRole.ADMIN],
};

beforeAll(async () => {
  pg = await createTestDatabase();
  testDb = drizzle(pg);
  mock.module("next-vibe/database", () => ({
    ...database,
    db: testDb,
    isPglite: true,
  }));
  for (const [id, email] of [
    [TARGET_ID, "target.person@example.com"],
    [ADMIN_ID, "admin.person@example.com"],
    [REMOTE_USER_ID, "hermes.person@example.com"],
  ] as const) {
    await pg.query(
      "INSERT INTO users (id, email, password, private_name, public_name, locale) VALUES ($1, $2, 'x', 'Test', 'Test', 'en-GLOBAL')",
      [id, email],
    );
  }
  await pg.query(
    "INSERT INTO user_roles (user_id, role) VALUES ($1, $2)",
    [ADMIN_ID, UserPermissionRole.ADMIN],
  );
  await pg.query(
    `INSERT INTO remote_connections
       (user_id, instance_id, remote_url, token, lead_id, remote_user_id, sync_scope)
     VALUES
       ($1::uuid, 'hermes', 'https://hermes.example.test', 'fixture', $2, $3::uuid::text, '{}'),
       ($3::uuid, 'thea', 'https://thea.example.test', 'fixture', $2, $1::uuid::text, '{}')`,
    [ADMIN_ID, ADMIN_LEAD_ID, REMOTE_USER_ID],
  );
  await pg.query(
    "INSERT INTO instance_identities (user_id, instance_id) VALUES ($1, 'hermes')",
    [REMOTE_USER_ID],
  );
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
    remoteUserId: REMOTE_USER_ID,
    threadId: null,
    toolCallId: null,
    aiMessageId: null,
    cronTaskId: null,
    requestId: "req-audit-test",
    ip: "203.0.113.7",
  };
}

it("audits the grant and mails both inboxes about a new way to grant", async () => {
  const { AdminAddCreditsRepository } = await import("./repository");
  const { creditGrantAudit, creditTransactions } = await import("../db");
  const { CreditGrantReason } = await import("../enum");
  const sent: Array<{
    to: string;
    subject: string;
    text: string;
    locale: string;
  }> = [];
  const result = await AdminAddCreditsRepository.addCredits(
    { targetUserId: TARGET_ID, amount: 3000, reason: CreditGrantReason.TESTER },
    adminActor(),
    logger,
    "de-DE",
    {
      enabled: () => true,
      send: async (mail, _logger, locale) => {
        sent.push({ ...mail, locale });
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
    .select({
      id: creditTransactions.id,
      balanceAfter: creditTransactions.balanceAfter,
    })
    .from(creditTransactions)
    .where(eq(creditTransactions.packId, result.data.packId));
  expect(audit?.transactionId).toBe(ledger?.id ?? "missing");

  expect(sent.map((mail) => mail.to)).toEqual([
    "hi@unbottled.ai",
    "thea@unbottled.ai",
  ]);
  const [mail] = sent;
  expect(mail?.locale).toBe("en-GLOBAL");
  expect(mail?.subject).toContain("3,000 credits");
  expect(mail?.subject).toContain("via Remote instance");
  expect(mail?.text).toStartWith(
    "ad***@example.com granted 3,000 credits to ta***@example.com. This account has never granted credits this way before.",
  );
  expect(mail?.text).toContain(`Recipient: ta***@example.com (${TARGET_ID})`);
  expect(mail?.text).toContain(`Granted by: ad***@example.com (${ADMIN_ID})`);
  expect(mail?.text).toContain("Remote instance: hermes");
  expect(mail?.text).toContain(`Remote account: ${REMOTE_USER_ID}`);
  const balance = new Intl.NumberFormat("en-US");
  expect(mail?.text).toContain(
    `Balance ${balance.format((ledger?.balanceAfter ?? 0) - 3000)} → ${balance.format(ledger?.balanceAfter ?? 0)} (+3,000)`,
  );
  expect(mail?.text).toContain("Reason: Tester credits");
  expect(mail?.text).toContain("Roles: Admin");
  expect(mail?.text).toContain("Source: Remote instance (cli)");
  expect(mail?.text).toContain("IP: 203.0.113.7");
  expect(mail?.text).not.toContain("enums.");
  expect(mail?.text).not.toContain("target.person@");
});

it("mails only when the amount or the person is unusual", async () => {
  const { unusualGrant } = await import("./grant-audit");
  const { CreditGrantReason } = await import("../enum");
  const grant = {
    targetUserId: REMOTE_USER_ID,
    targetEmail: "hermes.person@example.com",
    amount: 3000,
    reason: CreditGrantReason.TESTER,
    packId: null,
    actor: adminActor(),
    grantedAt: new Date(),
  };
  // The daily work of the team, on a way the first test has used.
  expect(await unusualGrant(grant)).toBeNull();
  expect(await unusualGrant({ ...grant, amount: 4905 })).toEqual({
    why: "amount",
    total: 4905,
  });
  // The target of the first test got 3,000 already.
  const again = { ...grant, targetUserId: TARGET_ID, amount: 800 };
  await pg.query(
    `INSERT INTO credit_grant_audit
       (target_user_id, amount, grant_reason, actor_user_id, surface, platform, remote_instance_id)
     VALUES ($1, 800, $2, $3, $4, 'cli', 'hermes')`,
    [TARGET_ID, CreditGrantReason.TESTER, ADMIN_ID, grant.actor.surface],
  );
  expect(await unusualGrant(again)).toEqual({ why: "amount", total: 3800 });
  expect(
    await unusualGrant({
      ...grant,
      actor: { ...grant.actor, actorUserId: REMOTE_USER_ID },
    }),
  ).toEqual({ why: "outsider" });
  expect(
    await unusualGrant({
      ...grant,
      actor: { ...grant.actor, remoteInstanceId: "unknown-instance" },
    }),
  ).toEqual({ why: "newWay" });
});

it("carries the inline remote CLI origin and connector into admin history", async () => {
  const { default: executeDefinition } =
    await import("next-vibe/execute-tool/definition");
  const { POST } = await import("next-vibe/execute-tool/route");
  const { RouteExecuteRepository } =
    await import("next-vibe/execute-tool/repository");
  const { AuthRepository } = await import("next-vibe/identity/auth/repository");
  const { CreditRepository } = await import("../repository");
  const { creditGrantAudit } = await import("../db");
  const { CreditGrantReason, CreditGrantSurface } = await import("../enum");
  const { scopedTranslation } = await import("../i18n");
  const { t } = aiTranslation.scopedT(defaultLocale);
  const auth = spyOn(AuthRepository, "getAuthMinimalUser").mockResolvedValue(
    connector,
  );
  const transport = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      async (
        url: string | URL | Request,
        init?: RequestInit | BunFetchRequestInit,
      ): Promise<Response> => {
        const request = new NextRequest(String(url), {
          method: init?.method,
          headers: init?.headers,
          body: typeof init?.body === "string" ? init.body : undefined,
        });
        expect(new URL(request.url).hostname).toBe("thea.example.test");
        expect(request.headers.get(REMOTE_ORIGIN_INSTANCE_HEADER)).toBe(
          "hermes",
        );
        expect(request.headers.get("authorization")).toBe(
          `Bearer fixture${BEARER_LEAD_ID_SEPARATOR}${ADMIN_LEAD_ID}`,
        );
        return POST(request, {
          params: Promise.resolve({ locale: defaultLocale }),
        });
      },
      { preconnect: fetch.preconnect },
    ),
  );
  try {
    const response = await RouteExecuteRepository.execute(
      executeDefinition.POST.requestSchema.parse({
        instanceId: "thea",
        toolName: "grant-credits",
        input: {
          targetUserId: TARGET_ID,
          amount: 127,
          reason: CreditGrantReason.TESTER,
        },
      }),
      { ...connector, id: REMOTE_USER_ID },
      defaultLocale,
      logger,
      t,
      makeHeadlessContext(undefined, undefined, "UTC"),
      Platform.CLI,
    );
    expect(response.success).toBe(true);
  } finally {
    transport.mockRestore();
    auth.mockRestore();
  }
  const grant = (await testDb.select().from(creditGrantAudit)).find(
    (row) => row.amount === 127,
  );
  expect(grant).toMatchObject({
    actorUserId: ADMIN_ID,
    surface: CreditGrantSurface.REMOTE,
    platform: Platform.NEXT_API,
    remoteInstanceId: "hermes",
    remoteUserId: REMOTE_USER_ID,
    requestId: expect.any(String),
  });
  const history = await CreditRepository.getTransactionHistory(
    { targetUserId: TARGET_ID, paginationInfo: { page: 1, limit: 20 } },
    connector,
    logger,
    scopedTranslation.scopedT(defaultLocale).t,
    defaultLocale,
  );
  expect(history.success).toBe(true);
  if (!history.success) {
    return;
  }
  expect(
    history.data.transactions.find((row) => row.id === grant?.transactionId)
      ?.grantedBy,
  ).toEqual({
    actorUserId: ADMIN_ID,
    actorEmail: "admin.person@example.com",
    surface: CreditGrantSurface.REMOTE,
    remoteInstanceId: "hermes",
  });
});

it("only attributes a peer label for a bearer call by that connection's owner", async () => {
  const context = makeHeadlessContext(undefined, undefined, "UTC");
  const headers = new Headers({ [REMOTE_ORIGIN_INSTANCE_HEADER]: "hermes" });
  expect(
    await withDirectDispatchContext(context, headers, connector, logger),
  ).toBe(context);

  headers.set(
    "authorization",
    `Bearer fixture${BEARER_LEAD_ID_SEPARATOR}${ADMIN_LEAD_ID}`,
  );
  const otherAccount = { ...connector, id: TARGET_ID };
  const otherContext = await withDirectDispatchContext(
    context,
    headers,
    otherAccount,
    logger,
  );
  expect(otherContext.remoteHttpDispatch).toBe(true);
  expect(otherContext.remoteOriginInstanceId).toBeUndefined();

  headers.delete(REMOTE_ORIGIN_INSTANCE_HEADER);
  const legacyContext = await withDirectDispatchContext(
    context,
    headers,
    connector,
    logger,
  );
  expect(legacyContext.remoteHttpDispatch).toBe(true);
  expect(legacyContext.remoteOriginInstanceId).toBeUndefined();
});

it("keeps the grant when the alert mail fails", async () => {
  const { AdminAddCreditsRepository } = await import("./repository");
  const { CreditGrantReason } = await import("../enum");
  const errors: string[] = [];
  const result = await AdminAddCreditsRepository.addCredits(
    { targetUserId: TARGET_ID, amount: 5000, reason: CreditGrantReason.FEEDBACK },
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
    {
      targetUserId: TARGET_ID,
      amount: 10500,
      reason: CreditGrantReason.TESTER,
    },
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
