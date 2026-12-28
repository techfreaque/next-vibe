import { describe, expect, it } from "bun:test";

import type { UsageResponse } from "../../../coding-agent/usage/definition";
import { defaultSourcePacing } from "../../../usage-policy/pacing";
import type { StoredSourcePolicy } from "../../../usage-policy/repository";
import { ChatModelId } from "../../models";
import { QuotaProvider } from "../../providers/native-agent/quota/schema";
import {
  evaluateAutoNativeSelection,
  formatNoEligibleNativeModelMessage,
  selectAutoNativeModel,
} from "./native-auto-model";

type Entry = UsageResponse["providers"][number];
const now = Date.parse("2026-12-13T10:00:00Z");
const future = "2026-12-14T10:00:00Z";
const midWeek = "2026-12-16T22:00:00Z"; // 84h remaining -> 50% elapsed
const installed = new Set(Object.values(QuotaProvider));

function usage(
  provider: Entry["provider"],
  usedPercent: number,
  resetsAt: string | null = future,
): Entry {
  return {
    provider,
    capturedAt: new Date(now).toISOString(),
    snapshotAgeHours: 0,
    stale: false,
    weekly: { usedPercent, resetsAt, targetPercent: null },
    fiveHour: null,
  };
}

describe("ai-run native subscription selection", () => {
  it("chooses the installed subscription with most weekly capacity and honors full short windows", () => {
    const gemini = usage(QuotaProvider.ANTIGRAVITY_GOOGLE, 4);
    const codex = usage(QuotaProvider.CODEX, 15);
    const claude = usage(QuotaProvider.CLAUDE_CODE, 25);
    expect(selectAutoNativeModel([claude, gemini, codex], installed, now)).toBe(
      ChatModelId.NATIVE_AGY_HYDROGEN,
    );
    expect(
      selectAutoNativeModel(
        [
          claude,
          {
            ...gemini,
            fiveHour: {
              usedPercent: 100,
              resetsAt: future,
              targetPercent: null,
            },
          },
          codex,
        ],
        installed,
        now,
      ),
    ).toBe(ChatModelId.NATIVE_CODEX_SOL);
    expect(
      selectAutoNativeModel(
        [gemini, claude, codex],
        new Set([QuotaProvider.CLAUDE_CODE]),
        now,
      ),
    ).toBe(ChatModelId.NATIVE_CLAUDE_HAIKU);
  });

  it("keeps the Antigravity Claude and Gemini pools distinct and resolves ties consistently", () => {
    const agyClaude = usage(QuotaProvider.ANTIGRAVITY_CLAUDE, 12);
    const gemini = usage(QuotaProvider.ANTIGRAVITY_GOOGLE, 12);
    expect(selectAutoNativeModel([agyClaude, gemini], installed, now)).toBe(
      ChatModelId.NATIVE_AGY_CLAUDE_SONNET,
    );
    expect(selectAutoNativeModel([gemini, agyClaude], installed, now)).toBe(
      ChatModelId.NATIVE_AGY_HYDROGEN,
    );
  });

  it("declines expired, missing and exhausted quotas", () => {
    const entry = usage(QuotaProvider.CODEX, 100);
    expect(
      selectAutoNativeModel(
        [
          entry,
          { ...entry, weekly: null },
          {
            ...entry,
            weekly: {
              usedPercent: 0,
              resetsAt: new Date(now).toISOString(),
              targetPercent: null,
            },
          },
          {
            ...entry,
            weekly: { usedPercent: 0, resetsAt: null, targetPercent: null },
          },
        ],
        installed,
        now,
      ),
    ).toBeNull();
  });

  it("treats a stale exhausted snapshot as unknown for both routing modes", () => {
    const stale = {
      ...usage(QuotaProvider.CODEX, 100),
      snapshotAgeHours: 41,
      stale: true,
    };
    for (const ownerInteractive of [false, true]) {
      const selection = evaluateAutoNativeSelection([stale], installed, now, {
        ownerInteractive,
      });
      expect(selection.selectedProvider).toBeNull();
      expect(selection.candidates[0]).toMatchObject({
        eligible: false,
        reason: "unknown",
        usedPercent: null,
      });
    }
  });

  it("excludes a capped source with spent or unknown value from both routing modes", () => {
    const codex = usage(QuotaProvider.CODEX, 1);
    const claude = usage(QuotaProvider.CLAUDE_CODE, 5);
    const policies = new Map([
      [
        QuotaProvider.CODEX,
        {
          pacing: { ...defaultSourcePacing, weeklyBudgetUsd: 4 },
          override: null,
        },
      ],
    ]);
    for (const ownerInteractive of [false, true]) {
      const select = (
        spend?: number,
      ): ReturnType<typeof evaluateAutoNativeSelection> =>
        evaluateAutoNativeSelection([codex, claude], installed, now, {
          ownerInteractive,
          policies,
          weeklySpendBySource: { codex: spend },
        });
      const spent = select(4);
      expect(spent.selectedProvider).toBe(QuotaProvider.CLAUDE_CODE);
      expect(spent.candidates[0]?.reason).toBe("source_weekly_budget");
      const unmeasured = select();
      expect(unmeasured.selectedProvider).toBe(QuotaProvider.CLAUDE_CODE);
      expect(unmeasured.candidates[0]?.reason).toBe("unknown");
      expect(select(3).selectedProvider).toBe(QuotaProvider.CODEX);
    }
  });

  it("respects shared pacing, pause, reserve, overrides, and owner-interactive reserve access", () => {
    const gemini = usage(QuotaProvider.ANTIGRAVITY_GOOGLE, 55, midWeek); // over 50% target
    const codex = usage(QuotaProvider.CODEX, 92, midWeek); // inside 10% reserve
    const claude = usage(QuotaProvider.CLAUDE_CODE, 20, midWeek); // paused

    const policies = new Map<
      string,
      Pick<StoredSourcePolicy, "pacing" | "override">
    >([
      [
        QuotaProvider.ANTIGRAVITY_GOOGLE,
        {
          pacing: { ...defaultSourcePacing, reservePercent: 10 },
          override: null,
        },
      ],
      [
        QuotaProvider.CODEX,
        {
          pacing: { ...defaultSourcePacing, reservePercent: 10 },
          override: null,
        },
      ],
      [
        QuotaProvider.CLAUDE_CODE,
        {
          pacing: { ...defaultSourcePacing, reservePercent: 10 },
          override: { mode: "pause", expiresAt: future },
        },
      ],
    ]);

    // Autonomous: none eligible! Every candidate has an explicit reason.
    const autonomous = evaluateAutoNativeSelection(
      [gemini, codex, claude],
      installed,
      now,
      { ownerInteractive: false, policies },
    );
    expect(autonomous.selectedModel).toBeNull();
    expect(autonomous.candidates.map((c) => [c.provider, c.reason])).toEqual([
      [QuotaProvider.ANTIGRAVITY_GOOGLE, "pace"],
      [QuotaProvider.CODEX, "reserve"],
      [QuotaProvider.CLAUDE_CODE, "paused"],
    ]);

    // Discriminatory no-eligible-route message includes used %, target %, reserve %, and override
    const noRouteText = formatNoEligibleNativeModelMessage(autonomous, "en-US");
    expect(noRouteText).toContain("55%");
    expect(noRouteText).toContain("50%");
    expect(noRouteText).toContain("10%");
    expect(noRouteText).toContain("Pause source");

    // Direct owner interactive request bypasses pace & reserve (still honors pause!)
    const owner = evaluateAutoNativeSelection(
      [gemini, codex, claude],
      installed,
      now,
      { ownerInteractive: true, policies },
    );
    expect(owner.selectedModel).toBe(ChatModelId.NATIVE_AGY_HYDROGEN);

    // free-today override unlocks over-pace gemini for autonomous calls while codex stays at reserve
    policies.set(QuotaProvider.ANTIGRAVITY_GOOGLE, {
      pacing: { ...defaultSourcePacing, reservePercent: 10 },
      override: { mode: "free-today", expiresAt: future },
    });
    expect(
      selectAutoNativeModel([gemini, codex, claude], installed, now, {
        ownerInteractive: false,
        policies,
      }),
    ).toBe(ChatModelId.NATIVE_AGY_HYDROGEN);

    // Weekly monetary budget exceedance removes gemini from autonomous selection
    expect(
      selectAutoNativeModel([gemini, codex, claude], installed, now, {
        ownerInteractive: false,
        policies: new Map([
          [
            QuotaProvider.ANTIGRAVITY_GOOGLE,
            {
              pacing: {
                ...defaultSourcePacing,
                reservePercent: 10,
                weeklyBudgetUsd: 20,
              },
              override: { mode: "free-today", expiresAt: future },
            },
          ],
          [
            QuotaProvider.CODEX,
            {
              pacing: { ...defaultSourcePacing, reservePercent: 10 },
              override: null,
            },
          ],
          [
            QuotaProvider.CLAUDE_CODE,
            {
              pacing: { ...defaultSourcePacing, reservePercent: 10 },
              override: { mode: "pause", expiresAt: future },
            },
          ],
        ]),
        weeklySpendBySource: {
          [QuotaProvider.ANTIGRAVITY_GOOGLE]: 20,
        },
      }),
    ).toBeNull();
  });
});
