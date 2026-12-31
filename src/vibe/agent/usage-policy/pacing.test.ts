import { describe, expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { translations as providersDe } from "../ai-providers/i18n/de";
import { translations as providersEn } from "../ai-providers/i18n/en";
import { translations as providersEs } from "../ai-providers/i18n/es";
import { translations as providersFr } from "../ai-providers/i18n/fr";
import { translations as providersHi } from "../ai-providers/i18n/hi";
import { translations as providersId } from "../ai-providers/i18n/id";
import { translations as providersIt } from "../ai-providers/i18n/it";
import { translations as providersPl } from "../ai-providers/i18n/pl";
import { translations as providersPt } from "../ai-providers/i18n/pt";
import { translations as providersSk } from "../ai-providers/i18n/sk";
import {
  classifyRequestActor,
  isDirectOwnerInteractive,
} from "./classification";
import { sourcePolicyEntrySchema } from "./fields";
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
  type SourcePacing,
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

function collectLeafKeys(node: TranslationTree, prefix = ""): string[] {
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
    expect(evaluate(20, half)).toMatchObject({
      targetPercent: 50,
      reason: null,
    });
    expect(evaluate(50, half).reason).toBe("pace");
    expect(evaluate(49.99, half).reason).toBeNull();
    expect(evaluate(51, half).reason).toBe("pace");
    expect(evaluate(51, half + 4 * hour).reason).toBeNull();
  });

  it("never paces the five-hour window: only a used-up one blocks", () => {
    const fiveHourReset = new Date(half + 2.5 * hour).toISOString();
    const fiveHour = (
      usedPercent: number,
    ): ReturnType<typeof evaluatePacingWindow> =>
      evaluatePacingWindow(
        "fiveHour",
        { usedPercent, resetsAt: fiveHourReset },
        { ...policy, reservePercent: 1 },
        null,
        half,
        false,
      );
    expect(fiveHour(60)).toMatchObject({
      targetPercent: null,
      autonomousCeilingPercent: 99,
      reason: null,
    });
    expect(fiveHour(99).reason).toBe("reserve");
    expect(fiveHour(100).reason).toBe("exhausted");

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

    // A five-hour bucket without a reset does not block: the weekly window decides.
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
    ).toBeNull();
  });

  it("stops pacing in the last five hours of the week, whatever burnHours says", () => {
    const at = (hoursLeft: number): string | null =>
      evaluatePacingWindow(
        "weekly",
        { ...weekly, usedPercent: 98 },
        {
          ...policy,
          reservePercent: 1,
          resetDayReservePercent: null,
          burnHours: 0,
        },
        null,
        reset - hoursLeft * hour,
        false,
      ).reason;
    expect(at(6)).toBe("pace");
    expect(at(4.9)).toBeNull();
  });

  it("preserves the interactive reserve during burn and releases its configured portion on the local reset day", () => {
    const window = { ...weekly, usedPercent: 94 };
    // Before local midnight on reset day (2026-03-29 21:00 CEST = 19:00Z, reset is 2026-03-30 07:00 CEST = 05:00Z)
    expect(
      evaluatePacingWindow(
        "weekly",
        window,
        policy,
        null,
        reset - 10 * hour,
        false,
      ).reason,
    ).toBe("reserve");
    expect(
      evaluatePacingWindow(
        "weekly",
        window,
        policy,
        null,
        reset - 10 * hour,
        true,
      ).reason,
    ).toBeNull();
    // Exact local midnight boundary in Europe/Vienna (CEST = UTC+2 on 2026-03-30 -> 2026-03-29T22:00:00Z)
    const beforeMidnight = Date.parse("2026-03-29T21:59:59.999Z");
    const atMidnight = Date.parse("2026-03-29T22:00:00.000Z");
    expect(
      evaluatePacingWindow(
        "weekly",
        window,
        policy,
        null,
        beforeMidnight,
        false,
      ),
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
      overrideExpiry(
        "burn-until-reset",
        "Europe/Vienna",
        weekly.resetsAt,
        half,
      ),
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
    // An unknown timezone and a negative reserve fail schema validation
    expect(
      sourcePacingSchema.safeParse({
        ...defaultSourcePacing,
        timezone: "Mars/Olympus_Mons",
      }).success,
    ).toBe(false);
    expect(
      sourcePacingSchema.safeParse({
        ...defaultSourcePacing,
        reservePercent: -1,
      }).success,
    ).toBe(false);
  });

  it("uses the last percent without a reserve, and keeps none while pacing is off", () => {
    const reasonAt = (usedPercent: number, settings: SourcePacing) =>
      evaluateSubscription(
        {
          weekly: { ...weekly, usedPercent },
          fiveHour: {
            usedPercent,
            resetsAt: new Date(half + hour).toISOString(),
          },
        },
        settings,
        null,
        half,
        false,
      );
    const off = {
      ...policy,
      enabled: false,
      reservePercent: 10,
      resetDayReservePercent: 5,
    };
    expect(reasonAt(99.9, off)).toMatchObject({
      reason: null,
      reservePercent: 0,
    });
    expect(reasonAt(100, off).reason).toBe("exhausted");
    const none = sourcePacingSchema.parse({ ...policy, reservePercent: 0 });
    const lastHours = { ...none, burnHours: 168 };
    expect(reasonAt(99.9, lastHours).reason).toBeNull();
    expect(reasonAt(99.9, { ...lastHours, reservePercent: 1 }).reason).toBe(
      "reserve",
    );
    // Without a reserve the pace still spreads the week.
    expect(
      evaluateSubscription(
        { weekly: { ...weekly, usedPercent: 99 }, fiveHour: null },
        none,
        null,
        half,
        false,
      ).reason,
    ).toBe("pace");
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

  it.each([true, false])(
    "enforces configured spend caps for direct owner interactive = %p",
    (ownerInteractive) => {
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
    },
  );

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
      providersDe,
      providersEs,
      providersFr,
      providersHi,
      providersId,
      providersIt,
      providersPl,
      providersPt,
      providersSk,
    ];
    const expectedCodingKeys = collectLeafKeys(providersEn);
    for (const localeObj of codingAgentLocales) {
      expect(collectLeafKeys(localeObj)).toEqual(expectedCodingKeys);
    }
  });

  it("says when a quota ahead of its pace admits autonomous work again", () => {
    const pace = (
      usedPercent: number,
    ): ReturnType<typeof evaluatePacingWindow> =>
      evaluatePacingWindow(
        "weekly",
        { ...weekly, usedPercent },
        {
          ...policy,
          reservePercent: 1,
          resetDayReservePercent: null,
          burnHours: 0,
        },
        null,
        half,
        false,
      );
    // 75% used is on pace after three quarters of the week.
    expect(pace(75).paceCatchesUpAt).toBe(
      new Date(reset - 42 * hour).toISOString(),
    );
    // The last hours of the week are free, so no later time is ever named.
    expect(pace(98).paceCatchesUpAt).toBe(
      new Date(reset - 5 * hour).toISOString(),
    );
    expect(pace(10).paceCatchesUpAt).toBeNull();

    const input = {
      model: "Codex Sol",
      source: "codex",
      reason: "pace",
      window: "weekly",
      usedPercent: 75,
      targetPercent: 50,
      reservePercent: 1,
      resetsAt: weekly.resetsAt,
    } as const;
    expect(
      formatAdmissionBlockMessage(
        { ...input, paceCatchesUpAt: pace(75).paceCatchesUpAt },
        "en-US",
      ),
    ).not.toContain("unavailable");
  });

  it("accepts a source whose next account keeps no reserve", () => {
    expect(
      sourcePolicyEntrySchema.shape.effectiveReservePercent.safeParse(0)
        .success,
    ).toBe(true);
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
