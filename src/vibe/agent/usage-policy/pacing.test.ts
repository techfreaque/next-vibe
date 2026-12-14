import { describe, expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { translations as codingAgentDe } from "../coding-agent/i18n/de";
import { translations as codingAgentEn } from "../coding-agent/i18n/en";
import { translations as codingAgentEs } from "../coding-agent/i18n/es";
import { translations as codingAgentFr } from "../coding-agent/i18n/fr";
import { translations as codingAgentHi } from "../coding-agent/i18n/hi";
import { translations as codingAgentId } from "../coding-agent/i18n/id";
import { translations as codingAgentIt } from "../coding-agent/i18n/it";
import { translations as codingAgentPl } from "../coding-agent/i18n/pl";
import { translations as codingAgentPt } from "../coding-agent/i18n/pt";
import { translations as codingAgentSk } from "../coding-agent/i18n/sk";
import {
  classifyRequestActor,
  isDirectOwnerInteractive,
} from "./classification";
import { InFlightValueBudgetTracker } from "./concurrency";
import { translations as policyDe } from "./i18n/de";
import { translations as policyEn } from "./i18n/en";
import { translations as policyEs } from "./i18n/es";
import { translations as policyFr } from "./i18n/fr";
import { translations as policyHi } from "./i18n/hi";
import { translations as policyId } from "./i18n/id";
import { translations as policyIt } from "./i18n/it";
import { translations as policyPl } from "./i18n/pl";
import { translations as policyPt } from "./i18n/pt";
import { translations as policySk } from "./i18n/sk";
import {
  formatAdmissionBlockMessage,
  formatNoEligibleRouteMessage,
} from "./messages";
import {
  activePacingOverride,
  defaultSourcePacing,
  evaluatePacingWindow,
  evaluateSourceAdmission,
  evaluateSubscription,
  overrideExpiry,
  sourcePacingSchema,
} from "./pacing";

const hour = 3_600_000;
const reset = Date.parse("2026-03-30T05:00:00Z");
const weekly = { usedPercent: 0, resetsAt: new Date(reset).toISOString() };
const half = reset - 84 * hour;
const policy = {
  ...defaultSourcePacing,
  reservePercent: 10,
  resetDayReservePercent: 1,
  burnHours: 36,
  timezone: "Europe/Vienna",
};

const adminUser: JwtPayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-0000000000a1",
  leadId: "00000000-0000-4000-8000-0000000000a2",
  roles: [UserPermissionRole.CUSTOMER, UserPermissionRole.ADMIN],
};
const customerUser: JwtPayloadType = {
  ...adminUser,
  roles: [UserPermissionRole.CUSTOMER],
};
const publicUser: JwtPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-0000000000a3",
  roles: [UserPermissionRole.PUBLIC],
};

interface TranslationTree {
  [key: string]: string | TranslationTree;
}

function collectLeafKeys(
  node: TranslationTree,
  prefix = "",
): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(node)) {
    const next = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string") {
      keys.push(next);
    } else if (v && typeof v === "object") {
      keys.push(...collectLeafKeys(v, next));
    }
  }
  return keys.toSorted();
}

describe("source window pacing", () => {
  it("uses elapsed window share so unused allowance carries and an overshoot is borrowed from later days", () => {
    const evaluate = (usedPercent: number, now: number) =>
      evaluatePacingWindow(
        "weekly",
        { ...weekly, usedPercent },
        policy,
        null,
        now,
        false,
      );
    expect(evaluate(20, half)).toMatchObject({ targetPercent: 50, reason: null });
    expect(evaluate(50, half).reason).toBe("pace");
    expect(evaluate(49.99, half).reason).toBeNull();
    expect(evaluate(51, half).reason).toBe("pace");
    expect(evaluate(51, half + 4 * hour).reason).toBeNull();
  });

  it("paces the five-hour window independently of weekly burnHours and ignores already-reset five-hour windows", () => {
    const fiveHourReset = new Date(half + 2.5 * hour).toISOString();
    // 50% elapsed of 5h window: 60% used must be blocked by pace even though weekly burnHours=36 > 5!
    const pacedFiveHour = evaluatePacingWindow(
      "fiveHour",
      { usedPercent: 60, resetsAt: fiveHourReset },
      policy,
      null,
      half,
      false,
    );
    expect(pacedFiveHour).toMatchObject({
      targetPercent: 50,
      autonomousCeilingPercent: 50,
      reason: "pace",
    });

    // An expired five-hour window already reset and must not block an otherwise healthy weekly window.
    const expiredFiveHour = new Date(half - 60_000).toISOString();
    expect(
      evaluateSubscription(
        {
          weekly: { ...weekly, usedPercent: 20 },
          fiveHour: { usedPercent: 95, resetsAt: expiredFiveHour },
        },
        policy,
        null,
        half,
        false,
      ).reason,
    ).toBeNull();

    // An idle five-hour bucket (0%, null reset) does not block; non-zero with null reset blocks autonomous.
    expect(
      evaluateSubscription(
        {
          weekly: { ...weekly, usedPercent: 20 },
          fiveHour: { usedPercent: 0, resetsAt: null },
        },
        policy,
        null,
        half,
        false,
      ).reason,
    ).toBeNull();
    expect(
      evaluateSubscription(
        {
          weekly: { ...weekly, usedPercent: 20 },
          fiveHour: { usedPercent: 15, resetsAt: null },
        },
        policy,
        null,
        half,
        false,
      ).reason,
    ).toBe("unknown");
  });

  it("preserves the interactive reserve during burn and releases its configured portion on the local reset day", () => {
    const window = { ...weekly, usedPercent: 94 };
    // Before local midnight on reset day (2026-03-29 21:00 CEST = 19:00Z, reset is 2026-03-30 07:00 CEST = 05:00Z)
    expect(
      evaluatePacingWindow("weekly", window, policy, null, reset - 10 * hour, false)
        .reason,
    ).toBe("reserve");
    expect(
      evaluatePacingWindow("weekly", window, policy, null, reset - 10 * hour, true)
        .reason,
    ).toBeNull();
    // Exact local midnight boundary in Europe/Vienna (CEST = UTC+2 on 2026-03-30 -> 2026-03-29T22:00:00Z)
    const beforeMidnight = Date.parse("2026-03-29T21:59:59.999Z");
    const atMidnight = Date.parse("2026-03-29T22:00:00.000Z");
    expect(
      evaluatePacingWindow("weekly", window, policy, null, beforeMidnight, false),
    ).toMatchObject({ reservePercent: 10, reason: "reserve" });
    expect(
      evaluatePacingWindow("weekly", window, policy, null, atMidnight, false),
    ).toMatchObject({ reservePercent: 1, reason: null });
    expect(
      evaluatePacingWindow(
        "weekly",
        { ...weekly, usedPercent: 99 },
        policy,
        null,
        reset - hour,
        false,
      ).reason,
    ).toBe("reserve");
  });

  it("expires overrides at the next local midnight across spring-forward and fall-back DST changes and negative timezones", () => {
    // Europe/Vienna spring-forward (2026-03-29 02:00 -> 03:00, 23h day)
    expect(
      overrideExpiry(
        "free-today",
        "Europe/Vienna",
        null,
        Date.parse("2026-03-28T23:15:00Z"),
      ),
    ).toBe("2026-03-29T22:00:00.000Z");
    // Europe/Vienna fall-back (2026-10-25 03:00 -> 02:00, 25h day)
    expect(
      overrideExpiry(
        "pause",
        "Europe/Vienna",
        null,
        Date.parse("2026-10-24T22:15:00Z"),
      ),
    ).toBe("2026-10-25T23:00:00.000Z");
    // America/New_York spring-forward (2026-03-08 02:00 EST -> 03:00 EDT)
    expect(
      overrideExpiry(
        "free-today",
        "America/New_York",
        null,
        Date.parse("2026-03-08T06:00:00Z"),
      ),
    ).toBe("2026-03-09T04:00:00.000Z");
    // Cap at reset when reset precedes next local midnight
    const earlyReset = "2026-03-29T05:00:00.000Z";
    expect(
      overrideExpiry(
        "free-today",
        "Europe/Vienna",
        earlyReset,
        Date.parse("2026-03-28T23:15:00Z"),
      ),
    ).toBe(earlyReset);
    expect(
      overrideExpiry("burn-until-reset", "Europe/Vienna", weekly.resetsAt, half),
    ).toBe(weekly.resetsAt);
    expect(overrideExpiry("burn-until-reset", "UTC", null, half)).toBeNull();
  });

  it("enforces exact boundaries for reserve=100, burnHours, exhausted=100, and schema validation", () => {
    const ownerOnlyPolicy = { ...defaultSourcePacing, reservePercent: 100 };
    expect(
      evaluatePacingWindow(
        "weekly",
        { ...weekly, usedPercent: 0 },
        ownerOnlyPolicy,
        null,
        half,
        false,
      ).reason,
    ).toBe("reserve");
    expect(
      evaluatePacingWindow(
        "weekly",
        { ...weekly, usedPercent: 0 },
        ownerOnlyPolicy,
        null,
        half,
        true,
      ).reason,
    ).toBeNull();
    // Exact burnHours boundary (remainingMs === burnHours * hour -> burn active)
    expect(
      evaluatePacingWindow(
        "weekly",
        { ...weekly, usedPercent: 85 },
        policy,
        null,
        reset - 36 * hour,
        false,
      ).reason,
    ).toBeNull();
    expect(
      evaluatePacingWindow(
        "weekly",
        { ...weekly, usedPercent: 85 },
        policy,
        null,
        reset - 36 * hour - 1,
        false,
      ).reason,
    ).toBe("pace");
    // Exhausted at 100% blocks even owner interactive
    expect(
      evaluatePacingWindow(
        "weekly",
        { ...weekly, usedPercent: 100 },
        policy,
        null,
        half,
        true,
      ).reason,
    ).toBe("exhausted");
    // Invalid timezone and reservePercent=0 fail schema validation
    expect(
      sourcePacingSchema.safeParse({
        ...defaultSourcePacing,
        timezone: "Mars/Olympus_Mons",
      }).success,
    ).toBe(false);
    expect(
      sourcePacingSchema.safeParse({
        ...defaultSourcePacing,
        reservePercent: 0,
      }).success,
    ).toBe(false);
  });

  it("honors pause and both limit windows, including exact override expiry", () => {
    const exp = new Date(half + hour).toISOString();
    const overrides = { mode: "free-today", expiresAt: exp } as const;
    const windows = {
      weekly: { ...weekly, usedPercent: 65 },
      fiveHour: { usedPercent: 100, resetsAt: exp },
    };
    expect(
      evaluateSubscription(windows, policy, overrides, half, false).reason,
    ).toBe("exhausted");
    expect(
      evaluateSubscription(
        { ...windows, fiveHour: null },
        policy,
        overrides,
        half,
        false,
      ).reason,
    ).toBeNull();
    expect(activePacingOverride(overrides, half + hour)).toBeNull();
    expect(
      evaluateSubscription(
        { ...windows, fiveHour: null },
        policy,
        overrides,
        half + hour,
        false,
      ).reason,
    ).toBe("pace");
    expect(
      evaluateSubscription(
        windows,
        policy,
        { mode: "pause", expiresAt: exp },
        half,
        true,
      ).reason,
    ).toBe("paused");
  });
});

describe("source admission, monetary budgets, user grants, and host tool guards", () => {
  const healthyWindows = {
    weekly: { ...weekly, usedPercent: 20 },
    fiveHour: null,
  };
  const budgetedPolicy = {
    ...policy,
    weeklyBudgetUsd: 50,
    maxValuePerRunUsd: 5,
  };

  it.each([true, false])("enforces configured spend caps for direct owner interactive = %p", (ownerInteractive) => {
    expect(
      evaluateSourceAdmission({
        source: "codex",
        isAdmin: true,
        ownerInteractive,
        windows: healthyWindows,
        policy: budgetedPolicy,
        override: null,
        nowMs: half,
        budget: { sourceWeeklyUsedUsd: 40, estimatedRunValueUsd: 5 },
      }).allowed,
    ).toBe(true);

    expect(
      evaluateSourceAdmission({
        source: "codex",
        isAdmin: true,
        ownerInteractive,
        windows: healthyWindows,
        policy: budgetedPolicy,
        override: null,
        nowMs: half,
        budget: { sourceWeeklyUsedUsd: 40, estimatedRunValueUsd: 5.01 },
      }).reason,
    ).toBe("source_run_budget");

    expect(
      evaluateSourceAdmission({
        source: "codex",
        isAdmin: true,
        ownerInteractive,
        windows: healthyWindows,
        policy: budgetedPolicy,
        override: null,
        nowMs: half,
        budget: { sourceWeeklyUsedUsd: 48, estimatedRunValueUsd: 3 },
      }).reason,
    ).toBe("source_weekly_budget");
  });

  it("enforces per-user grants, weekly value caps, reserve isolation, and never unlocks raw host tools", () => {
    // Missing grant
    expect(
      evaluateSourceAdmission({
        source: "codex",
        isAdmin: false,
        ownerInteractive: true,
        grant: null,
        windows: healthyWindows,
        policy,
        override: null,
        nowMs: half,
      }),
    ).toMatchObject({
      allowed: false,
      reason: "grant_required",
      effectiveOwnerInteractive: false,
    });

    // Explicitly denied grant
    expect(
      evaluateSourceAdmission({
        source: "codex",
        isAdmin: false,
        ownerInteractive: false,
        grant: { allowed: false, weeklyValueBudgetUsd: 25 },
        windows: healthyWindows,
        policy,
        override: null,
        nowMs: half,
      }).reason,
    ).toBe("grant_denied");

    // Allowed grant within budget for inference-only call
    expect(
      evaluateSourceAdmission({
        source: "codex",
        isAdmin: false,
        ownerInteractive: true,
        requestsRawHostTools: false,
        grant: { allowed: true, weeklyValueBudgetUsd: 20 },
        windows: healthyWindows,
        policy,
        override: null,
        nowMs: half,
        budget: { userWeeklyValueUsd: 12, estimatedRunValueUsd: 3 },
      }),
    ).toMatchObject({
      allowed: true,
      effectiveOwnerInteractive: false,
      remainingGrantWeeklyBudgetUsd: 8,
    });

    // Granted user NEVER gets to dip into owner reserve even if caller passed ownerInteractive: true
    expect(
      evaluateSourceAdmission({
        source: "codex",
        isAdmin: false,
        ownerInteractive: true,
        requestsRawHostTools: false,
        grant: { allowed: true, weeklyValueBudgetUsd: null },
        windows: { weekly: { ...weekly, usedPercent: 94 }, fiveHour: null },
        policy,
        override: null,
        nowMs: reset - 10 * hour,
      }).reason,
    ).toBe("reserve");

    // Granted user exceeding weekly value budget is blocked
    expect(
      evaluateSourceAdmission({
        source: "codex",
        isAdmin: false,
        ownerInteractive: false,
        grant: { allowed: true, weeklyValueBudgetUsd: 10 },
        windows: healthyWindows,
        policy,
        override: null,
        nowMs: half,
        budget: { userWeeklyValueUsd: 9.5, estimatedRunValueUsd: 1 },
      }).reason,
    ).toBe("grant_weekly_budget");

    // Granted user requesting raw host tools is ALWAYS denied
    expect(
      evaluateSourceAdmission({
        source: "codex",
        isAdmin: false,
        ownerInteractive: false,
        requestsRawHostTools: true,
        grant: { allowed: true, weeklyValueBudgetUsd: null },
        windows: healthyWindows,
        policy,
        override: null,
        nowMs: half,
      }).reason,
    ).toBe("raw_host_tools_forbidden");
  });
});

describe("actor classification and concurrent value budget tracker", () => {
  it("classifies only direct local admin interactive requests as ownerInteractive", () => {
    expect(
      isDirectOwnerInteractive({
        user: adminUser,
        rootFolderId: DefaultFolderId.PRIVATE,
        toolExecutionContext: { subAgentDepth: 0 },
      }),
    ).toBe(true);

    // Every autonomous or non-owner signal must classify as autonomous (false)
    expect(
      isDirectOwnerInteractive({
        user: adminUser,
        rootFolderId: DefaultFolderId.BACKGROUND,
        toolExecutionContext: { subAgentDepth: 0 },
      }),
    ).toBe(false);
    expect(
      isDirectOwnerInteractive({
        user: adminUser,
        rootFolderId: DefaultFolderId.PRIVATE,
        toolExecutionContext: { subAgentDepth: 0, cronTaskId: "task-1" },
      }),
    ).toBe(false);
    expect(
      isDirectOwnerInteractive({
        user: adminUser,
        rootFolderId: DefaultFolderId.PRIVATE,
        toolExecutionContext: { subAgentDepth: 1 },
      }),
    ).toBe(false);
    expect(
      isDirectOwnerInteractive({
        user: adminUser,
        rootFolderId: DefaultFolderId.PRIVATE,
        toolExecutionContext: { subAgentDepth: 0, callerToolCallId: "tc-1" },
      }),
    ).toBe(false);
    expect(
      isDirectOwnerInteractive({
        user: adminUser,
        rootFolderId: DefaultFolderId.PRIVATE,
        toolExecutionContext: { subAgentDepth: 0, isRevival: true },
      }),
    ).toBe(false);
    expect(
      isDirectOwnerInteractive({
        user: adminUser,
        rootFolderId: DefaultFolderId.PRIVATE,
        toolExecutionContext: { subAgentDepth: 0, headless: true },
      }),
    ).toBe(false);
    expect(
      isDirectOwnerInteractive({
        user: adminUser,
        rootFolderId: DefaultFolderId.PRIVATE,
        toolExecutionContext: { subAgentDepth: 0, relayReceiver: true },
      }),
    ).toBe(false);
    expect(
      classifyRequestActor({
        user: customerUser,
        rootFolderId: DefaultFolderId.PRIVATE,
        toolExecutionContext: { subAgentDepth: 0 },
      }),
    ).toMatchObject({ isAdmin: false, ownerInteractive: false });
    expect(
      classifyRequestActor({
        user: publicUser,
        rootFolderId: DefaultFolderId.PRIVATE,
        toolExecutionContext: { subAgentDepth: 0 },
      }),
    ).toMatchObject({ isAdmin: false, ownerInteractive: false, userId: null });
  });

  it("prevents concurrent value-budget overspend and releases cleanly", () => {
    const tracker = new InFlightValueBudgetTracker();
    const r1 = tracker.tryReserve({
      source: "codex",
      userId: customerUser.id,
      estimatedValueUsd: 4,
      sourceWeeklyUsedUsd: 4,
      sourceWeeklyBudgetUsd: 10,
      userWeeklyValueUsd: 2,
      userWeeklyBudgetUsd: 8,
    });
    expect(r1.ok).toBe(true);
    // Second concurrent call pushes source to 4+4+4=12 > 10
    const r2 = tracker.tryReserve({
      source: "codex",
      userId: customerUser.id,
      estimatedValueUsd: 4,
      sourceWeeklyUsedUsd: 4,
      sourceWeeklyBudgetUsd: 10,
      userWeeklyValueUsd: 2,
      userWeeklyBudgetUsd: 8,
    });
    expect(r2).toMatchObject({ ok: false, reason: "source_weekly_budget" });
    // Smaller call fits source (4+4+2=10) and user (2+4+2=8)
    const r3 = tracker.tryReserve({
      source: "codex",
      userId: customerUser.id,
      estimatedValueUsd: 2,
      sourceWeeklyUsedUsd: 4,
      sourceWeeklyBudgetUsd: 10,
      userWeeklyValueUsd: 2,
      userWeeklyBudgetUsd: 8,
    });
    expect(r3.ok).toBe(true);
    // Idempotent release restores headroom
    if (r1.ok) {
      r1.release();
      r1.release();
    }
    expect(tracker.pendingForSource("codex")).toBe(2);
    if (r3.ok) {
      r3.release();
    }
    expect(tracker.pendingForSource("codex")).toBe(0);
  });
});

describe("10-locale completeness and discriminatory error formatting", () => {
  it("keeps identical translation key trees across all 10 locales for usage-policy and coding-agent", () => {
    const policyLocales = [
      policyDe,
      policyEs,
      policyFr,
      policyHi,
      policyId,
      policyIt,
      policyPl,
      policyPt,
      policySk,
    ];
    const expectedPolicyKeys = collectLeafKeys(policyEn);
    for (const localeObj of policyLocales) {
      expect(collectLeafKeys(localeObj)).toEqual(expectedPolicyKeys);
    }

    const codingAgentLocales = [
      codingAgentDe,
      codingAgentEs,
      codingAgentFr,
      codingAgentHi,
      codingAgentId,
      codingAgentIt,
      codingAgentPl,
      codingAgentPt,
      codingAgentSk,
    ];
    const expectedCodingKeys = collectLeafKeys(codingAgentEn);
    for (const localeObj of codingAgentLocales) {
      expect(collectLeafKeys(localeObj)).toEqual(expectedCodingKeys);
    }
  });

  it("formats admission and no-eligible-route messages with used %, target %, reserve %, and override expiry", () => {
    const msg = formatAdmissionBlockMessage(
      {
        model: "Codex Sol",
        source: "codex",
        reason: "reserve",
        window: "weekly",
        usedPercent: 94,
        targetPercent: 80,
        reservePercent: 10,
        resetsAt: weekly.resetsAt,
        override: {
          mode: "free-today",
          expiresAt: "2026-03-29T22:00:00.000Z",
        },
      },
      "en-US",
    );
    expect(msg).toContain("94%");
    expect(msg).toContain("80%");
    expect(msg).toContain("10%");
    expect(msg).toContain("Free today");

    const noRoute = formatNoEligibleRouteMessage(
      [
        {
          source: "codex",
          installed: true,
          reason: "pace",
          usedPercent: 55,
          targetPercent: 40,
          reservePercent: 10,
          override: {
            mode: "pause",
            expiresAt: "2026-03-29T22:00:00.000Z",
          },
        },
        {
          source: "claude-code",
          installed: false,
          reason: null,
          usedPercent: null,
          targetPercent: null,
          reservePercent: 1,
          override: null,
        },
      ],
      "de-DE",
    );
    expect(noRoute).toContain("55%");
    expect(noRoute).toContain("40%");
    expect(noRoute).toContain("10 %");
    expect(noRoute).toContain("CLI nicht installiert");
  });
});
