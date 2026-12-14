import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import * as databaseModule from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole, UserRole } from "next-vibe/identity/roles/enum";

const pg = new PGlite();
const database = { ...databaseModule };
mock.module("next-vibe/database", () => ({
  ...database,
  db: drizzle(pg),
  isPglite: true,
}));
afterAll(() => pg.close());

const OWNER_ID = "21000000-0000-4000-8000-000000000001";
const CUSTOMER_ID = "21000000-0000-4000-8000-000000000002";
const MISSING_USER_ID = "21000000-0000-4000-8000-000000000099";

const ownerUser: JwtPayloadType = {
  isPublic: false,
  id: OWNER_ID,
  leadId: "21000000-0000-4000-8000-000000000011",
  roles: [UserPermissionRole.CUSTOMER, UserPermissionRole.ADMIN],
};
const customerUser: JwtPayloadType = {
  isPublic: false,
  id: CUSTOMER_ID,
  leadId: "21000000-0000-4000-8000-000000000012",
  roles: [UserPermissionRole.CUSTOMER],
};

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (
      id uuid PRIMARY KEY
    );
    CREATE TABLE agent_source_policies (
      source text PRIMARY KEY,
      pacing jsonb NOT NULL,
      override jsonb,
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE agent_user_source_grants (
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      source text NOT NULL,
      allowed boolean NOT NULL,
      weekly_value_budget_usd double precision,
      updated_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (user_id, source)
    );
    INSERT INTO users (id) VALUES ('${OWNER_ID}'), ('${CUSTOMER_ID}');
  `);
});

beforeEach(async () => {
  await pg.exec(`
    DELETE FROM agent_user_source_grants;
    DELETE FROM agent_source_policies;
  `);
});

describe("usage-policy disposable DB persistence, permissions, and concurrency", () => {
  it("persists source pacing policies, active/expired overrides, and monetary budgets", async () => {
    const {
      applySourceOverride,
      readAllSourcePolicies,
      readSourcePolicy,
      saveSourcePolicy,
    } = await import("./repository");

    const nowMs = Date.parse("2026-03-28T23:15:00Z");
    const saved = await saveSourcePolicy(
      {
        source: "codex",
        enabled: true,
        reservePercent: 12,
        resetDayReservePercent: 2,
        burnHours: 24,
        timezone: "Europe/Vienna",
        maxValuePerRunUsd: 4.5,
        weeklyBudgetUsd: 60,
      },
      defaultLocale,
      nowMs,
    );
    expect(saved.success).toBe(true);
    if (!saved.success) {
      return;
    }
    expect(saved.data.pacing).toEqual({
      enabled: true,
      reservePercent: 12,
      resetDayReservePercent: 2,
      burnHours: 24,
      timezone: "Europe/Vienna",
      maxValuePerRunUsd: 4.5,
      weeklyBudgetUsd: 60,
    });

    // Apply free-today override across Vienna DST spring-forward
    const applied = await applySourceOverride(
      { source: "codex", mode: "free-today", resetsAt: null },
      defaultLocale,
      nowMs,
    );
    expect(applied.success).toBe(true);
    if (!applied.success) {
      return;
    }
    expect(applied.data.override).toEqual({
      mode: "free-today",
      expiresAt: "2026-03-29T22:00:00.000Z",
    });

    // Readable before expiry, automatically expired at/after expiry
    const beforeExpiry = await readSourcePolicy("codex", nowMs + 60_000);
    expect(beforeExpiry.success && beforeExpiry.data.override?.mode).toBe("free-today");
    const atExpiry = await readSourcePolicy(
      "codex",
      Date.parse("2026-03-29T22:00:00.000Z"),
    );
    expect(atExpiry.success && atExpiry.data.override).toBeNull();

    // burn-until-reset without a future reset returns BAD_REQUEST (no throw)
    const badBurn = await applySourceOverride(
      { source: "codex", mode: "burn-until-reset", resetsAt: null },
      defaultLocale,
      nowMs,
    );
    expect(badBurn.success).toBe(false);
    expect(!badBurn.success && badBurn.errorType).toBe(
      ErrorResponseTypes.BAD_REQUEST,
    );

    // Clear removes override cleanly while preserving pacing config
    const cleared = await applySourceOverride(
      { source: "codex", mode: "clear", resetsAt: null },
      defaultLocale,
      nowMs,
    );
    expect(cleared.success).toBe(true);
    expect(cleared.success && cleared.data.override).toBeNull();
    expect(cleared.success && cleared.data.pacing.reservePercent).toBe(12);

    // readAllSourcePolicies merges persisted rows with defaults for all 4 built-in subscriptions
    const all = await readAllSourcePolicies(nowMs);
    expect(all.success && all.data.get("codex")?.pacing.reservePercent).toBe(12);
    expect(all.success && all.data.get("claude-code")?.pacing.reservePercent).toBe(1);
    expect(all.success && all.data.get("antigravity-google")?.pacing.reservePercent).toBe(1);
    expect(all.success && all.data.get("antigravity-claude")?.pacing.reservePercent).toBe(1);
  });

  it("persists per-user grants, rejects unknown users cleanly, and enforces non-owner admission", async () => {
    const {
      deleteUserSourceGrant,
      listUserSourceGrants,
      readSourcePolicy,
      readUserSourceGrant,
      saveSourcePolicy,
      upsertUserSourceGrant,
    } = await import("./repository");
    const { evaluateNativeQuotaAdmission } = await import(
      "../ai-stream/repository/core/native-quota"
    );
    const { QuotaProvider } = await import("../coding-agent/usage/schema");

    const nowMs = Date.parse("2026-12-13T10:00:00Z");
    const resetsAt = "2026-12-16T10:00:00.000Z";

    // Unknown user -> NOT_FOUND, never throws FK error
    const missing = await upsertUserSourceGrant(
      {
        userId: MISSING_USER_ID,
        source: "codex",
        allowed: true,
        weeklyValueBudgetUsd: 10,
      },
      defaultLocale,
      nowMs,
    );
    expect(missing.success).toBe(false);
    expect(!missing.success && missing.errorType).toBe(
      ErrorResponseTypes.NOT_FOUND,
    );

    await saveSourcePolicy(
      { source: "codex", reservePercent: 10, timezone: "UTC" },
      defaultLocale,
      nowMs,
    );

    // Customer without grant is denied
    const policyRow = await readSourcePolicy("codex", nowMs);
    const noGrant = await readUserSourceGrant(CUSTOMER_ID, "codex");
    expect(noGrant.success && noGrant.data).toBeNull();
    expect(policyRow.success).toBe(true);
    if (!policyRow.success || !noGrant.success) { return; }
    expect(
      evaluateNativeQuotaAdmission({
        provider: QuotaProvider.CODEX,
        windows: { weekly: { usedPercent: 10, resetsAt }, fiveHour: null },
        policy: policyRow.data.pacing,
        override: policyRow.data.override,
        isAdmin: false,
        ownerInteractive: false,
        grant: noGrant.data,
        nowMs,
      })?.reason,
    ).toBe("grant_required");

    // Grant customer with $20 weekly value cap
    const granted = await upsertUserSourceGrant(
      {
        userId: CUSTOMER_ID,
        source: "codex",
        allowed: true,
        weeklyValueBudgetUsd: 20,
      },
      defaultLocale,
      nowMs,
    );
    expect(granted.success).toBe(true);
    const storedGrant = await readUserSourceGrant(CUSTOMER_ID, "codex");
    expect(storedGrant.success && storedGrant.data).toMatchObject({
      userId: CUSTOMER_ID,
      source: "codex",
      allowed: true,
      weeklyValueBudgetUsd: 20,
    });

    if (!storedGrant.success) { return; }

    // Granted customer within budget is admitted for inference-only (requestsRawHostTools=false)
    expect(
      evaluateNativeQuotaAdmission({
        provider: QuotaProvider.CODEX,
        windows: { weekly: { usedPercent: 10, resetsAt }, fiveHour: null },
        policy: policyRow.data.pacing,
        override: policyRow.data.override,
        isAdmin: false,
        ownerInteractive: true,
        requestsRawHostTools: false,
        grant: storedGrant.data,
        budget: { userWeeklyValueUsd: 5, estimatedRunValueUsd: 2 },
        nowMs,
      }),
    ).toBeNull();

    // Granted customer NEVER unlocks raw host tools
    expect(
      evaluateNativeQuotaAdmission({
        provider: QuotaProvider.CODEX,
        windows: { weekly: { usedPercent: 10, resetsAt }, fiveHour: null },
        policy: policyRow.data.pacing,
        override: policyRow.data.override,
        isAdmin: false,
        ownerInteractive: false,
        requestsRawHostTools: true,
        grant: storedGrant.data,
        nowMs,
      })?.reason,
    ).toBe("raw_host_tools_forbidden");

    // List and delete grant
    const listed = await listUserSourceGrants({ userId: CUSTOMER_ID }, defaultLocale);
    expect(listed.success && listed.data).toHaveLength(1);
    const deleted = await deleteUserSourceGrant(
      { userId: CUSTOMER_ID, source: "codex" },
      defaultLocale,
    );
    expect(deleted.success && deleted.data.deleted).toBe(true);
    const removed = await readUserSourceGrant(CUSTOMER_ID, "codex");
    expect(removed.success && removed.data).toBeNull();
  });

  it("handles concurrent policy/grant upserts and concurrent budget admission safely", async () => {
    const {
      applySourceOverride,
      readSourcePolicy,
      saveSourcePolicy,
      upsertUserSourceGrant,
    } = await import("./repository");
    const { InFlightValueBudgetTracker } = await import("./concurrency");
    const { classifyRequestActor } = await import("./classification");

    const nowMs = Date.parse("2026-12-13T10:00:00Z");

    // Concurrent DB upserts on the same PKs must all succeed cleanly
    const writes = await Promise.all([
      saveSourcePolicy({ source: "codex", reservePercent: 10 }, defaultLocale, nowMs),
      saveSourcePolicy({ source: "codex", reservePercent: 15, weeklyBudgetUsd: 10 }, defaultLocale, nowMs + 1),
      applySourceOverride({ source: "codex", mode: "free-today", resetsAt: null }, defaultLocale, nowMs + 2),
      upsertUserSourceGrant(
        { userId: CUSTOMER_ID, source: "codex", allowed: true, weeklyValueBudgetUsd: 10 },
        defaultLocale,
        nowMs,
      ),
      upsertUserSourceGrant(
        { userId: CUSTOMER_ID, source: "codex", allowed: true, weeklyValueBudgetUsd: 8 },
        defaultLocale,
        nowMs + 1,
      ),
    ]);
    for (const result of writes) {
      expect(result.success).toBe(true);
    }

    const finalPolicy = await readSourcePolicy("codex", nowMs + 5);
    expect(finalPolicy.success && finalPolicy.data.pacing.weeklyBudgetUsd).toBe(10);
    if (!finalPolicy.success) { return; }

    // Concurrent admission against shared $10 budget with $4 per request: exactly 2 admitted, 3 blocked
    const tracker = new InFlightValueBudgetTracker();
    const autonomousActor = classifyRequestActor({
      user: ownerUser,
      rootFolderId: DefaultFolderId.BACKGROUND,
      toolExecutionContext: { subAgentDepth: 0, cronTaskId: "pacer-1" },
    });
    expect(autonomousActor.ownerInteractive).toBe(false);

    const outcomes = await Promise.all(
      Array.from({ length: 5 }, async () => {

        return tracker.tryReserve({
          source: "codex",
          estimatedValueUsd: 4,
          sourceWeeklyUsedUsd: 0,
          sourceWeeklyBudgetUsd: finalPolicy.data.pacing.weeklyBudgetUsd,
          ownerInteractive: autonomousActor.ownerInteractive,
        });
      }),
    );
    const admitted = outcomes.filter((o) => o.ok);
    const denied = outcomes.filter((o) => !o.ok);
    expect(admitted).toHaveLength(2);
    expect(denied).toHaveLength(3);
    for (const item of admitted) {
      if (item.ok) {
        item.release();
      }
    }
    expect(tracker.pendingForSource("codex")).toBe(0);
  });

  it("refuses direct runs and recommendation when the source policy cannot be read", async () => {
    const { readAllSourcePolicies, readSourcePolicy, saveSourcePolicy } = await import("./repository");
    const { checkNativeAdmissionDecision } = await import("../ai-stream/repository/core/native-quota");
    const params = { providerModel: "codex:example", user: ownerUser, rootFolderId: DefaultFolderId.PRIVATE };
    const empty = await readSourcePolicy("codex");
    expect(empty.success && empty.data.updatedAt).toBeNull();

    await pg.exec("ALTER TABLE agent_source_policies RENAME TO unavailable_source_policies");
    try {
      expect((await readSourcePolicy("codex")).success).toBe(false);
      expect((await readAllSourcePolicies()).success).toBe(false);
      expect((await checkNativeAdmissionDecision(params)).success).toBe(false);
    } finally {
      await pg.exec("ALTER TABLE unavailable_source_policies RENAME TO agent_source_policies");
    }
    await pg.exec(`INSERT INTO agent_source_policies (source,pacing) VALUES ('codex', '{"weeklyBudgetUsd":"corrupt"}')`);
    expect((await readAllSourcePolicies()).success).toBe(false);
    expect((await checkNativeAdmissionDecision(params)).success).toBe(false);
    expect((await saveSourcePolicy({source:"codex", burnHours:4})).success).toBe(false);
  });

  it("keeps disjoint partial updates and the active override when a source is created concurrently", async () => {
    const { readSourcePolicy, applySourceOverride, saveSourcePolicy } = await import("./repository");
    const changes = await Promise.all([
      saveSourcePolicy({source:"codex", weeklyBudgetUsd:12}),
      saveSourcePolicy({source:"codex", reservePercent:22}),
      applySourceOverride({source:"codex", mode:"pause", resetsAt:null}),
    ]);
    expect(changes.every((change) => change.success)).toBe(true);
    const saved = await readSourcePolicy("codex");
    expect(saved.success && saved.data).toMatchObject({
      pacing:{weeklyBudgetUsd:12, reservePercent:22}, override:{mode:"pause"},
    });
  });

  it("restricts all owner policy, override, and grant endpoints to ADMIN roles", async () => {
    const settingsDef = (await import("./settings/definition")).default;
    const overrideDef = (await import("./override/definition")).default;
    const grantsDef = (await import("./grants/definition")).default;

    for (const endpoint of [
      settingsDef.GET,
      settingsDef.PUT,
      overrideDef.POST,
      grantsDef.GET,
      grantsDef.PUT,
      grantsDef.DELETE,
    ]) {
      expect(endpoint.allowedRoles).toContain(UserRole.ADMIN);
      expect(endpoint.allowedRoles).not.toContain(UserRole.CUSTOMER);
      expect(endpoint.allowedRoles).not.toContain(UserRole.PUBLIC);
    }
    // Non-admin user does not hold ADMIN role
    expect(customerUser.roles.includes(UserPermissionRole.ADMIN)).toBe(false);
  });

  it("wires settings/override endpoint repositories and async checkNativeAdmission against persisted DB state", async () => {
    const { updateUsagePolicySettings } = await import("./settings/repository");
    const { setUsagePolicyOverride } = await import("./override/repository");
    const { readSourcePolicy } = await import("./repository");
    const { checkNativeAdmissionDecision } = await import(
      "../ai-stream/repository/core/native-quota"
    );

    const nowMs = Date.parse("2026-12-13T12:00:00Z");

    const updated = await updateUsagePolicySettings(
      {
        source: "codex",
        enabled: true,
        reservePercent: 15,
        resetDayReservePercent: 2,
        burnHours: 24,
        timezone: "Europe/Vienna",
        maxValuePerRunUsd: 3,
        weeklyBudgetUsd: 40,
      },
      defaultLocale,
    );
    expect(updated.success).toBe(true);
    expect(updated.success && updated.data.pacing.reservePercent).toBe(15);

    // Pause codex via override repository -> async checkNativeAdmission blocks even direct owner interactive!
    const paused = await setUsagePolicyOverride(
      { source: "codex", mode: "pause" },
      defaultLocale,
      nowMs,
    );
    expect(paused.success).toBe(true);
    expect(paused.success && paused.data.override?.mode).toBe("pause");

    const blockedOwner = await checkNativeAdmissionDecision({
      providerModel: "codex:gpt-6.2-sol",
      user: ownerUser,
      rootFolderId: DefaultFolderId.PRIVATE,
      toolExecutionContext: { subAgentDepth: 0 },
      nowMs: nowMs + 1_000,
    });
    expect(blockedOwner.success && blockedOwner.data.block?.reason).toBe("paused");

    // Non-admin customer without grant is blocked with grant_required even before quota check
    const blockedCustomer = await checkNativeAdmissionDecision({
      providerModel: "codex:gpt-6.2-sol",
      user: customerUser,
      rootFolderId: DefaultFolderId.PRIVATE,
      toolExecutionContext: { subAgentDepth: 0 },
      nowMs: nowMs + 1_000,
    });
    expect(blockedCustomer.success && blockedCustomer.data.block?.reason).toBe("grant_required");

    // Clear override via override repository
    const cleared = await setUsagePolicyOverride(
      { source: "codex", mode: "clear" },
      defaultLocale,
      nowMs + 2_000,
    );
    expect(cleared.success && cleared.data.override).toBeNull();
    const afterClear = await readSourcePolicy("codex", nowMs + 2_000);
    expect(afterClear.success && afterClear.data.override).toBeNull();
    expect(afterClear.success && afterClear.data.pacing.reservePercent).toBe(15);
  });
});
