import { describe, expect, it } from "bun:test";

import { defaultSourcePacing } from "../../../usage-policy/pacing";
import { QuotaProvider } from "../../providers/native-agent/quota/schema";
import {
  evaluateNativeQuotaAdmission,
  exhaustedWindow,
  formatNativeQuotaBlockMessage,
  isNativePermissionDenial,
  nativeQuotaProvider,
} from "./native-quota";

const now = Date.parse("2026-12-07T12:00:00Z");
const later = "2026-12-07T15:00:00.000Z";
const earlier = "2026-12-07T09:00:00.000Z";
const weeklyReset = "2026-12-10T12:00:00.000Z"; // 72h remaining -> 96h/168h elapsed = 57.14% target

describe("native quota fail-fast", () => {
  it("maps native models to the subscription they spend", () => {
    expect(nativeQuotaProvider("claude:claude-haiku-5-5")).toBe(
      QuotaProvider.CLAUDE_CODE,
    );
    expect(nativeQuotaProvider("codex:gpt-6.2")).toBe(QuotaProvider.CODEX);
    expect(nativeQuotaProvider("agy:gemini-4-pro")).toBe(
      QuotaProvider.ANTIGRAVITY_GOOGLE,
    );
    expect(nativeQuotaProvider("agy:claude-sonnet-5-5")).toBe(
      QuotaProvider.ANTIGRAVITY_CLAUDE,
    );
    expect(nativeQuotaProvider("anthropic/claude-haiku")).toBeNull();
  });

  it("blocks only a used-up window whose reset is still ahead", () => {
    const provider = QuotaProvider.CLAUDE_CODE;
    expect(
      exhaustedWindow(
        provider,
        { weekly: { usedPercent: 100, resetsAt: later }, fiveHour: null },
        now,
      ),
    ).toEqual({ provider, window: "weekly", resetsAt: later });
    // The 5-hour window is reported first when both are used up.
    expect(
      exhaustedWindow(
        provider,
        {
          weekly: { usedPercent: 100, resetsAt: later },
          fiveHour: { usedPercent: 100, resetsAt: later },
        },
        now,
      )?.window,
    ).toBe("fiveHour");
    // Reset already passed (stale snapshot), unknown reset, or room left: no block.
    for (const quota of [
      { usedPercent: 100, resetsAt: earlier },
      { usedPercent: 100, resetsAt: null },
      { usedPercent: 99.9, resetsAt: later },
    ]) {
      expect(
        exhaustedWindow(provider, { weekly: quota, fiveHour: quota }, now),
      ).toBeNull();
    }
  });

  it("enforces shared pacing, owner reserve, overrides, and discriminatory error details", () => {
    const policy = {
      ...defaultSourcePacing,
      reservePercent: 10,
      timezone: "UTC",
    };

    // Autonomous over pace is blocked; message includes used %, target %, reserve %, override
    const overPace = evaluateNativeQuotaAdmission({
      provider: QuotaProvider.CODEX,
      windows: {
        weekly: { usedPercent: 62, resetsAt: weeklyReset },
        fiveHour: null,
      },
      policy,
      override: null,
      isAdmin: true,
      ownerInteractive: false,
      nowMs: now,
    });
    expect(overPace).toMatchObject({
      reason: "pace",
      window: "weekly",
      usedPercent: 62,
      reservePercent: 10,
    });
    expect(overPace?.targetPercent).toBeCloseTo(57.14, 1);
    const paceMsg = formatNativeQuotaBlockMessage(
      overPace!,
      "Codex Sol",
      "en-US",
    );
    expect(paceMsg).toContain("62%");
    expect(paceMsg).toContain("57.14%");
    expect(paceMsg).toContain("10%");
    expect(paceMsg).toContain("Active override: none");

    // Reserve blocks autonomous calls but allows direct owner interactive calls
    const reserveWindows = {
      weekly: { usedPercent: 92, resetsAt: weeklyReset },
      fiveHour: null,
    };
    expect(
      evaluateNativeQuotaAdmission({
        provider: QuotaProvider.CODEX,
        windows: reserveWindows,
        policy,
        override: { mode: "free-today", expiresAt: later },
        isAdmin: true,
        ownerInteractive: false,
        nowMs: now,
      })?.reason,
    ).toBe("reserve");
    expect(
      evaluateNativeQuotaAdmission({
        provider: QuotaProvider.CODEX,
        windows: reserveWindows,
        policy,
        override: null,
        isAdmin: true,
        ownerInteractive: true,
        nowMs: now,
      }),
    ).toBeNull();

    // Pause blocks even direct owner interactive calls and surfaces override expiry
    const paused = evaluateNativeQuotaAdmission({
      provider: QuotaProvider.CODEX,
      windows: {
        weekly: { usedPercent: 10, resetsAt: weeklyReset },
        fiveHour: null,
      },
      policy,
      override: { mode: "pause", expiresAt: later },
      isAdmin: true,
      ownerInteractive: true,
      nowMs: now,
    });
    expect(paused?.reason).toBe("paused");
    expect(
      formatNativeQuotaBlockMessage(paused!, "Codex Sol", "en-US"),
    ).toContain("Pause source");

    // Non-admin permission denials map to FORBIDDEN
    expect(isNativePermissionDenial("grant_required")).toBe(true);
    expect(isNativePermissionDenial("raw_host_tools_forbidden")).toBe(true);
    expect(isNativePermissionDenial("reserve")).toBe(false);
  });
});
