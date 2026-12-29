import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  mock,
} from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import * as databaseModule from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole, UserRole } from "next-vibe/identity/roles/enum";

import {
  importSourcePolicyRows,
  readSourcePolicyRows,
} from "../ai-stream/providers/native-agent/runtime/state-store";

let pg = new PGlite();
const database = { ...databaseModule };
function bindDatabase(): void {
  mock.module("next-vibe/database", () => ({
    ...database,
    db: drizzle(pg),
    isPglite: true,
  }));
}
bindDatabase();
const savedHome = process.env.PCV_SUBAGENTS_HOME;
afterAll(async () => {
  if (savedHome === undefined) {
    delete process.env.PCV_SUBAGENTS_HOME;
  } else {
    process.env.PCV_SUBAGENTS_HOME = savedHome;
  }
  await pg.close();
});

let stateHome = "";
/** Each test gets its own store: the real one holds this machine's rules. */
function useEmptyStore(): void {
  stateHome = mkdtempSync(join(tmpdir(), "vibe-usage-policy-"));
  process.env.PCV_SUBAGENTS_HOME = stateHome;
}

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
  const quotaRepository =
    await import("../ai-stream/providers/native-agent/quota/repository");
  mock.module("../ai-stream/providers/native-agent/quota/repository", () => ({
    ...quotaRepository,
    readSavedQuota: (): Promise<
      Awaited<ReturnType<typeof quotaRepository.readSavedQuota>>
    > =>
      Promise.resolve({
        provider: "codex",
        capturedAt: null,
        snapshotAgeHours: 0,
        stale: false,
        weekly: {
          usedPercent: 1,
          targetPercent: null,
          resetsAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
        fiveHour: null,
      }),
  }));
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
    CREATE TABLE agent_pacing_reservations (
      run_id uuid PRIMARY KEY,
      thread_id uuid NOT NULL,
      actor_id uuid NOT NULL,
      source text NOT NULL,
      reserved_value_usd double precision,
      settled_value_usd double precision,
      settled_at timestamptz,
      released_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE agent_usage_ledger (
      run_id uuid NOT NULL,
      actor_id uuid NOT NULL,
      charge_key text NOT NULL,
      source text NOT NULL,
      list_value_usd double precision,
      created_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (run_id, charge_key)
    );
    INSERT INTO users (id) VALUES ('${OWNER_ID}'), ('${CUSTOMER_ID}');
  `);
});

beforeEach(async () => {
  useEmptyStore();
  await pg.exec(`
    DELETE FROM agent_user_source_grants;
    DELETE FROM agent_source_policies;
    DELETE FROM agent_pacing_reservations;
    DELETE FROM agent_usage_ledger;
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
    expect(beforeExpiry.success && beforeExpiry.data.override?.mode).toBe(
      "free-today",
    );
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
    expect(all.success && all.data.get("codex")?.pacing.reservePercent).toBe(
      12,
    );
    expect(
      all.success && all.data.get("claude-code")?.pacing.reservePercent,
    ).toBe(1);
    expect(
      all.success && all.data.get("antigravity-google")?.pacing.reservePercent,
    ).toBe(1);
    expect(
      all.success && all.data.get("antigravity-claude")?.pacing.reservePercent,
    ).toBe(1);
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
    const { evaluateNativeQuotaAdmission } =
      await import("../ai-stream/providers/native-agent/billing/native-quota");
    const { QuotaProvider } =
      await import("../ai-stream/providers/native-agent/quota/schema");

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
    if (!policyRow.success || !noGrant.success) {
      return;
    }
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

    if (!storedGrant.success) {
      return;
    }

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
    const listed = await listUserSourceGrants(
      { userId: CUSTOMER_ID },
      defaultLocale,
    );
    expect(listed.success && listed.data).toHaveLength(1);
    const deleted = await deleteUserSourceGrant(
      { userId: CUSTOMER_ID, source: "codex" },
      defaultLocale,
    );
    expect(deleted.success && deleted.data.deleted).toBe(true);
    const removed = await readUserSourceGrant(CUSTOMER_ID, "codex");
    expect(removed.success && removed.data).toBeNull();
  });

  it("handles concurrent policy and grant upserts safely", async () => {
    const {
      applySourceOverride,
      readSourcePolicy,
      saveSourcePolicy,
      upsertUserSourceGrant,
    } = await import("./repository");

    const nowMs = Date.parse("2026-12-13T10:00:00Z");

    // Concurrent DB upserts on the same PKs must all succeed cleanly
    const writes = await Promise.all([
      saveSourcePolicy(
        { source: "codex", reservePercent: 10 },
        defaultLocale,
        nowMs,
      ),
      saveSourcePolicy(
        { source: "codex", reservePercent: 15, weeklyBudgetUsd: 10 },
        defaultLocale,
        nowMs + 1,
      ),
      applySourceOverride(
        { source: "codex", mode: "free-today", resetsAt: null },
        defaultLocale,
        nowMs + 2,
      ),
      upsertUserSourceGrant(
        {
          userId: CUSTOMER_ID,
          source: "codex",
          allowed: true,
          weeklyValueBudgetUsd: 10,
        },
        defaultLocale,
        nowMs,
      ),
      upsertUserSourceGrant(
        {
          userId: CUSTOMER_ID,
          source: "codex",
          allowed: true,
          weeklyValueBudgetUsd: 8,
        },
        defaultLocale,
        nowMs + 1,
      ),
    ]);
    for (const result of writes) {
      expect(result.success).toBe(true);
    }

    const finalPolicy = await readSourcePolicy("codex", nowMs + 5);
    expect(finalPolicy.success && finalPolicy.data.pacing.weeklyBudgetUsd).toBe(
      10,
    );
  });

  it("keeps concurrent reservations across database reopen and settles each run once", async () => {
    const { checkNativeAdmissionDecision } =
      await import("../ai-stream/providers/native-agent/billing/native-quota");
    const { saveSourcePolicy, withSourcePolicyLock } =
      await import("./repository");
    const { finishPacingReservation, readWeeklySubscriptionValue } =
      await import("./reservations");
    const source = "codex";
    expect(
      await saveSourcePolicy({
        source,
        maxValuePerRunUsd: 3,
        weeklyBudgetUsd: 5,
      }),
    ).toMatchObject({ success: true });
    const threadId = crypto.randomUUID();
    const admit = (
      runId: string = crypto.randomUUID(),
    ): ReturnType<typeof checkNativeAdmissionDecision> =>
      checkNativeAdmissionDecision({
        providerModel: "codex:fixture",
        user: ownerUser,
        ownerInteractive: true,
        run: { runId, threadId },
      });
    const outcomes = await Promise.all(
      Array.from({ length: 5 }, () => admit()),
    );
    const admitted = outcomes.flatMap((outcome) =>
      outcome.success && outcome.data.reservation ? [outcome.data] : [],
    );
    expect(admitted.map((outcome) => outcome.maxValueUsd).toSorted()).toEqual([
      2, 3,
    ]);
    expect(
      outcomes.filter(
        (outcome) =>
          outcome.success &&
          outcome.data.block?.reason === "source_weekly_budget",
      ),
    ).toHaveLength(3);
    const settled = admitted[0]?.reservation;
    const released = admitted[1]?.reservation;
    if (!settled || !released) {
      return;
    }

    const stored = await pg.dumpDataDir();
    await pg.close();
    pg = new PGlite({ loadDataDir: stored });
    bindDatabase();
    expect(await admit()).toMatchObject({
      success: true,
      data: { block: { reason: "source_weekly_budget" } },
    });
    expect(
      await finishPacingReservation(
        { ...settled, threadId: crypto.randomUUID() },
        { kind: "released" },
        defaultLocale,
      ),
    ).toMatchObject({ success: true, data: false });
    expect(
      await finishPacingReservation(
        settled,
        { kind: "settled", valueUsd: 1 },
        defaultLocale,
      ),
    ).toMatchObject({ success: true, data: true });
    expect(
      await finishPacingReservation(
        settled,
        { kind: "settled", valueUsd: 2 },
        defaultLocale,
      ),
    ).toMatchObject({ success: true, data: false });
    expect(
      await finishPacingReservation(
        settled,
        { kind: "released" },
        defaultLocale,
      ),
    ).toMatchObject({ success: true, data: false });
    expect(
      await finishPacingReservation(
        released,
        { kind: "released" },
        defaultLocale,
      ),
    ).toMatchObject({ success: true, data: true });
    expect(
      await finishPacingReservation(
        released,
        { kind: "released" },
        defaultLocale,
      ),
    ).toMatchObject({ success: true, data: false });
    expect(
      await finishPacingReservation(
        released,
        { kind: "settled", valueUsd: 2 },
        defaultLocale,
      ),
    ).toMatchObject({ success: true, data: false });

    // The usual owner ledger write must not count the same settled turn twice.
    await pg.query(
      `INSERT INTO agent_usage_ledger (run_id, actor_id, charge_key, source, list_value_usd)
       VALUES ($1, $2, 'turn', 'subscription:codex', 1), ($3, $2, 'turn', 'subscription:codex', 0.5)`,
      [settled.runId, settled.actorId, crypto.randomUUID()],
    );
    const observed = await withSourcePolicyLock(source, (tx) =>
      readWeeklySubscriptionValue(
        { source, resetsAt: null, nowMs: Date.now() },
        tx,
        defaultLocale,
      ),
    );
    expect(observed).toMatchObject({ success: true, data: 1.5 });
    expect(await admit(settled.runId)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
    });
    expect(await admit()).toMatchObject({
      success: true,
      data: { maxValueUsd: 3 },
    });
  });

  it("keeps customer grants separate from owner spend and fails closed on unknown value", async () => {
    const { checkNativeAdmissionDecision } =
      await import("../ai-stream/providers/native-agent/billing/native-quota");
    const { finishPacingReservation } = await import("./reservations");
    const { saveSourcePolicy, upsertUserSourceGrant } =
      await import("./repository");
    const source = "codex";
    const threadId = crypto.randomUUID();
    const admit = (
      user: JwtPayloadType,
    ): ReturnType<typeof checkNativeAdmissionDecision> =>
      checkNativeAdmissionDecision({
        providerModel: "codex:fixture",
        user,
        ownerInteractive: user.id === OWNER_ID,
        run: { runId: crypto.randomUUID(), threadId },
      });
    expect(
      await saveSourcePolicy({
        source,
        weeklyBudgetUsd: 8,
        maxValuePerRunUsd: 4,
      }),
    ).toMatchObject({ success: true });
    expect(
      await upsertUserSourceGrant({
        userId: CUSTOMER_ID,
        source,
        allowed: true,
        weeklyValueBudgetUsd: 2,
      }),
    ).toMatchObject({ success: true });
    const results = await Promise.all([
      admit(customerUser),
      admit(customerUser),
      admit(ownerUser),
    ]);
    expect(
      results.filter(
        (result) =>
          result.success && result.data.block?.reason === "grant_weekly_budget",
      ),
    ).toHaveLength(1);
    const customer = results.find(
      (result) =>
        result.success && result.data.reservation?.actorId === CUSTOMER_ID,
    );
    const owner = results.find(
      (result) =>
        result.success && result.data.reservation?.actorId === OWNER_ID,
    );
    expect(customer).toMatchObject({ success: true, data: { maxValueUsd: 2 } });
    expect(owner).toMatchObject({ success: true, data: { maxValueUsd: 4 } });

    if (customer?.success && customer.data.reservation) {
      expect(
        await finishPacingReservation(
          customer.data.reservation,
          { kind: "settled", valueUsd: 1.25 },
          defaultLocale,
        ),
      ).toMatchObject({ success: true, data: true });
    }
    expect(await admit(customerUser)).toMatchObject({
      success: true,
      data: { maxValueUsd: 0.75 },
    });
    if (owner?.success && owner.data.reservation) {
      expect(
        await finishPacingReservation(
          owner.data.reservation,
          { kind: "settled", valueUsd: null },
          defaultLocale,
        ),
      ).toMatchObject({ success: true, data: true });
    }
    expect(await admit(ownerUser)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
    expect(await admit(customerUser)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  });

  it("refuses direct runs and recommendation when the source policy cannot be read", async () => {
    const { readAllSourcePolicies, readSourcePolicy, saveSourcePolicy } =
      await import("./repository");
    const { checkNativeAdmissionDecision } =
      await import("../ai-stream/providers/native-agent/billing/native-quota");
    const params = {
      providerModel: "codex:example",
      user: ownerUser,
      rootFolderId: DefaultFolderId.PRIVATE,
    };
    const empty = await readSourcePolicy("codex");
    expect(empty.success && empty.data.updatedAt).toBeNull();

    const file = join(stateHome, "not-a-folder");
    writeFileSync(file, "");
    process.env.PCV_SUBAGENTS_HOME = file;
    expect((await readSourcePolicy("codex")).success).toBe(false);
    expect((await readAllSourcePolicies()).success).toBe(false);
    expect((await checkNativeAdmissionDecision(params)).success).toBe(false);

    useEmptyStore();
    importSourcePolicyRows(stateHome, [
      {
        source: "codex",
        pacing: '{"weeklyBudgetUsd":"corrupt"}',
        override: null,
        updatedAt: new Date().toISOString(),
      },
    ]);
    expect((await readAllSourcePolicies()).success).toBe(false);
    expect((await checkNativeAdmissionDecision(params)).success).toBe(false);
    expect(
      (await saveSourcePolicy({ source: "codex", burnHours: 4 })).success,
    ).toBe(false);
  });

  it("takes over the rules an instance kept in its database once, unchanged", async () => {
    const { applySourceOverride, readSourcePolicy } =
      await import("./repository");
    const { defaultSourcePacing } = await import("./pacing");
    const pacing = { ...defaultSourcePacing, reservePercent: 7 };
    const override = {
      mode: "burn-until-reset" as const,
      expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
    };
    await pg.query(
      "INSERT INTO agent_source_policies (source, pacing, override) VALUES ('codex', $1, $2)",
      [JSON.stringify(pacing), JSON.stringify(override)],
    );
    const taken = await readSourcePolicy("codex");
    expect(taken.success && taken.data).toMatchObject({ pacing, override });

    // Later changes live in the shared store only. The old row never returns.
    await applySourceOverride({
      source: "codex",
      mode: "clear",
      resetsAt: null,
    });
    const cleared = await readSourcePolicy("codex");
    expect(cleared.success && cleared.data).toMatchObject({
      pacing,
      override: null,
    });
  });

  it("keeps disjoint partial updates and the active override when a source is created concurrently", async () => {
    const { readSourcePolicy, applySourceOverride, saveSourcePolicy } =
      await import("./repository");
    const changes = await Promise.all([
      saveSourcePolicy({ source: "codex", weeklyBudgetUsd: 12 }),
      saveSourcePolicy({ source: "codex", reservePercent: 22 }),
      applySourceOverride({ source: "codex", mode: "pause", resetsAt: null }),
    ]);
    expect(changes.every((change) => change.success)).toBe(true);
    const saved = await readSourcePolicy("codex");
    expect(saved.success && saved.data).toMatchObject({
      pacing: { weeklyBudgetUsd: 12, reservePercent: 22 },
      override: { mode: "pause" },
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
    const { checkNativeAdmissionDecision } =
      await import("../ai-stream/providers/native-agent/billing/native-quota");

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
    expect(blockedOwner.success && blockedOwner.data.block?.reason).toBe(
      "paused",
    );

    // Non-admin customer without grant is blocked with grant_required even before quota check
    const blockedCustomer = await checkNativeAdmissionDecision({
      providerModel: "codex:gpt-6.2-sol",
      user: customerUser,
      rootFolderId: DefaultFolderId.PRIVATE,
      toolExecutionContext: { subAgentDepth: 0 },
      nowMs: nowMs + 1_000,
    });
    expect(blockedCustomer.success && blockedCustomer.data.block?.reason).toBe(
      "grant_required",
    );

    // Clear override via override repository
    const cleared = await setUsagePolicyOverride(
      { source: "codex", mode: "clear" },
      defaultLocale,
      nowMs + 2_000,
    );
    expect(cleared.success && cleared.data.override).toBeNull();
    const afterClear = await readSourcePolicy("codex", nowMs + 2_000);
    expect(afterClear.success && afterClear.data.override).toBeNull();
    expect(afterClear.success && afterClear.data.pacing.reservePercent).toBe(
      15,
    );
  });

  it("rejects unknown policy sources at schema and repository layers with valid source ids", async () => {
    const { subscriptionPolicySources } = await import("./pacing");
    const overrideDef = (await import("./override/definition")).default;
    const settingsDef = (await import("./settings/definition")).default;
    const {
      applySourceOverride,
      deleteUserSourceGrant,
      readAllSourcePolicies,
      saveSourcePolicy,
      upsertUserSourceGrant,
    } = await import("./repository");

    const parsedOverride = overrideDef.POST.requestSchema.safeParse({
      source: "agy-google",
      mode: "free-today",
    });
    expect(parsedOverride.success).toBe(false);
    if (!parsedOverride.success) {
      const msg = parsedOverride.error.issues.map((i) => i.message).join(" ");
      for (const validId of subscriptionPolicySources) {
        expect(msg).toContain(validId);
      }
    }

    const parsedSettings = settingsDef.PUT.requestSchema.safeParse({
      source: "agy-google",
      reservePercent: 10,
    });
    expect(parsedSettings.success).toBe(false);

    const overrideRes = await applySourceOverride({
      source: "agy-google",
      mode: "free-today",
      resetsAt: null,
    });
    expect(overrideRes.success).toBe(false);
    if (!overrideRes.success) {
      expect(overrideRes.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
      expect(overrideRes.message).toContain("agy-google");
      for (const validId of subscriptionPolicySources) {
        expect(overrideRes.message).toContain(validId);
      }
    }

    const saveRes = await saveSourcePolicy({
      source: "agy-google",
      reservePercent: 10,
    });
    expect(saveRes.success).toBe(false);
    if (!saveRes.success) {
      expect(saveRes.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    const grantSetRes = await upsertUserSourceGrant({
      userId: CUSTOMER_ID,
      source: "agy-google",
      allowed: true,
      weeklyValueBudgetUsd: null,
    });
    expect(grantSetRes.success).toBe(false);
    if (!grantSetRes.success) {
      expect(grantSetRes.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    const grantDelRes = await deleteUserSourceGrant({
      userId: CUSTOMER_ID,
      source: "agy-google",
    });
    expect(grantDelRes.success).toBe(false);
    if (!grantDelRes.success) {
      expect(grantDelRes.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    // No bogus row was stored
    expect(
      readSourcePolicyRows(stateHome).filter(
        (row) => row.source === "agy-google",
      ),
    ).toHaveLength(0);

    // Pre-existing bogus rows are ignored by readAllSourcePolicies
    const { defaultSourcePacing } = await import("./pacing");
    importSourcePolicyRows(stateHome, [
      {
        source: "agy-google",
        pacing: JSON.stringify(defaultSourcePacing),
        override: null,
        updatedAt: new Date().toISOString(),
      },
    ]);
    const all = await readAllSourcePolicies();
    expect(all.success).toBe(true);
    if (all.success) {
      expect([...all.data.keys()].sort()).toEqual(
        [...subscriptionPolicySources].sort(),
      );
    }
  });
});
