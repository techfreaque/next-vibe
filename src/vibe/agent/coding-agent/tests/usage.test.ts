import assert from "node:assert/strict";
import { test } from "node:test";

import { defaultSourcePacing } from "../../usage-policy/pacing";
import {
  attachPoliciesToUsageEntries,
  recommendProvider,
} from "../usage/repository";
import {
  applyAgyRefusals,
  codexAccountSchema,
  contradictsRunningWindow,
  FIVE_HOUR_MINUTES,
  normalizeWindow,
  parseAgyQuotaRefusal,
  parseAgyUsage,
  parseCodexAccount,
  parseCodexRolloutLine,
  parseSnapshot,
  snapshotTime,
  WEEKLY_MINUTES,
} from "../usage/snapshots";

const now = Date.parse("2026-12-02T10:00:00Z") / 1000;

test("Claude statusline preserves snapshots with only a weekly window", () => {
  const snapshot = parseSnapshot(
    JSON.stringify({
      captured_at: now,
      rate_limits: {
        seven_day: { used_percentage: 32, resets_at: "2026-12-06T10:00:00Z" },
      },
    }),
  );
  assert.equal(snapshotTime(snapshot), now);
  assert.deepEqual(
    normalizeWindow(snapshot?.rate_limits?.seven_day, WEEKLY_MINUTES, now),
    {
      usedPercent: 32,
      resetsAt: "2026-12-06T10:00:00.000Z",
      targetPercent: 42.86,
    },
  );
  assert.equal(
    normalizeWindow(snapshot?.rate_limits?.five_hour, FIVE_HOUR_MINUTES, now),
    null,
  );
  assert.equal(parseSnapshot("{broken"), undefined);
});

test("Codex reads both rollout buckets by duration and uses the Codex account bucket on refresh", () => {
  const snapshot = parseCodexRolloutLine(
    JSON.stringify({
      timestamp: new Date(now * 1000).toISOString(),
      payload: [
        {
          rate_limits: {
            primary: {
              window_minutes: 300,
              used_percent: 8,
              resets_at: now + 9000,
            },
            secondary: {
              window_minutes: 10080,
              used_percent: 28,
              resets_at: now + 20000,
            },
          },
        },
      ],
    }),
    now + 10,
  );
  assert.equal(snapshotTime(snapshot), now);
  assert.equal(snapshot?.rate_limits?.seven_day?.used_percentage, 28);
  assert.equal(
    normalizeWindow(snapshot?.rate_limits?.five_hour, FIVE_HOUR_MINUTES, now)
      ?.targetPercent,
    50,
  );
  assert.equal(parseCodexRolloutLine('{"rate_limits":', now), undefined);
  const account = codexAccountSchema.parse({
    rateLimits: {
      primary: { usedPercent: 99, windowDurationMins: 10080, resetsAt: null },
    },
    rateLimitsByLimitId: {
      codex: {
        secondary: {
          usedPercent: 42,
          windowDurationMins: 10080,
          resetsAt: now + 50,
        },
      },
    },
  });
  assert.equal(
    parseCodexAccount(account, now)?.rate_limits?.seven_day?.used_percentage,
    42,
  );
});

test("Antigravity parses both providers, ignores disabled buckets and keeps inactive resets unset", () => {
  const snapshot = parseAgyUsage(
    JSON.stringify({
      status: "SUCCESS",
      command: {
        name: "usage",
        data: {
          groups: [
            {
              buckets: [
                {
                  id: "gemini-weekly",
                  window: "weekly",
                  remaining_fraction: 0.6,
                  reset_time: now + 200,
                },
                {
                  id: "gemini-5h",
                  window: "5h",
                  remaining_fraction: 0,
                  reset_time: "2026-12-02T11:00:00Z",
                },
                {
                  id: "3p-weekly",
                  window: "weekly",
                  remaining_fraction: 1,
                  reset_time: null,
                },
                { id: "3p-5h", window: "5h", remaining_fraction: 0.33333 },
                {
                  id: "disabled",
                  window: "weekly",
                  remaining_fraction: 1,
                  disabled: true,
                },
                { id: "invalid", window: "weekly", remaining_fraction: -1 },
              ],
            },
          ],
        },
      },
    }),
    now,
  );
  assert.deepEqual(Object.keys(snapshot?.windows ?? {}), [
    "gemini-weekly",
    "gemini-5h",
    "3p-weekly",
    "3p-5h",
  ]);
  assert.equal(snapshot?.windows?.["gemini-weekly"]?.used_percentage, 40);
  assert.equal(snapshot?.windows?.["gemini-5h"]?.used_percentage, 100);
  assert.equal(snapshot?.windows?.["3p-5h"]?.used_percentage, 66.667);
  assert.deepEqual(
    normalizeWindow(snapshot?.windows?.["3p-weekly"], WEEKLY_MINUTES, now),
    {
      usedPercent: 0,
      resetsAt: null,
      targetPercent: null,
    },
  );
});

test("recommendation ranks remaining weekly quota independently of the pace target", () => {
  assert.equal(
    recommendProvider(
      [
        {
          provider: "claude-code",
          capturedAt: null,
          fiveHour: null,
          weekly: null,
        },
        {
          provider: "codex",
          capturedAt: null,
          fiveHour: null,
          weekly: {
            usedPercent: 6,
            resetsAt: "2026-12-01T10:00:00Z",
            targetPercent: null,
          },
        },
        {
          provider: "antigravity-google",
          capturedAt: null,
          fiveHour: null,
          weekly: { usedPercent: 50, resetsAt: null, targetPercent: 95 },
        },
        {
          provider: "antigravity-claude",
          capturedAt: null,
          fiveHour: null,
          weekly: { usedPercent: 40, resetsAt: null, targetPercent: 5 },
        },
      ],
      now,
    ),
    "antigravity-claude",
  );
  assert.equal(recommendProvider([], now), null);
});

test("Antigravity quota refusals override a meter that still shows quota left", () => {
  // 2026-12-07: /usage said 3p-weekly 50% while agy refused every turn.
  const meter = parseSnapshot(
    JSON.stringify({
      captured_at: now,
      windows: {
        "gemini-weekly": { used_percentage: 52, resets_at: now + 40 * 3600, window_minutes: WEEKLY_MINUTES },
        "3p-weekly": { used_percentage: 50, resets_at: now + 148 * 3600, window_minutes: WEEKLY_MINUTES },
      },
    }),
  );
  const refusal = parseAgyQuotaRefusal(
    "Third-party quota reached, resets in 148h",
    "claude-opus-5-5-high",
    now,
  );
  assert.deepEqual(refusal?.windows?.["3p-weekly"], {
    used_percentage: 100,
    resets_at: now + 148 * 3600,
    window_minutes: WEEKLY_MINUTES,
  });
  const merged = applyAgyRefusals(meter, refusal, now);
  assert.equal(merged?.windows?.["3p-weekly"]?.used_percentage, 100);
  assert.equal(merged?.windows?.["gemini-weekly"]?.used_percentage, 52);

  // A short refusal is the five-hour window; Gemini models map to gemini-*.
  assert.deepEqual(
    Object.keys(parseAgyQuotaRefusal("Quota reached, resets in ~3.5 h", "gemini-4-neon-high", now)?.windows ?? {}),
    ["gemini-5h"],
  );
  assert.equal(parseAgyQuotaRefusal("Antigravity ACP exited with 1", undefined, now), undefined);

  // After the reset, or once the meter shows the next window, the refusal no longer applies.
  assert.equal(
    applyAgyRefusals(meter, refusal, now + 149 * 3600)?.windows?.["3p-weekly"]?.used_percentage,
    50,
  );
  const nextWindow = parseSnapshot(
    JSON.stringify({
      captured_at: now + 150 * 3600,
      windows: { "3p-weekly": { used_percentage: 1, resets_at: now + 320 * 3600 } },
    }),
  );
  assert.equal(
    applyAgyRefusals(nextWindow, refusal, now + 100 * 3600)?.windows?.["3p-weekly"]?.used_percentage,
    1,
  );
});

test("policy-aware usage evaluation excludes paused, over-pace, and at-reserve subscriptions from autonomous recommendation", () => {
  const nowMs = now * 1000;
  const midWeekReset = new Date(nowMs + 84 * 3_600_000).toISOString();
  const futureExpiry = new Date(nowMs + 3_600_000).toISOString();
  const entries = attachPoliciesToUsageEntries(
    [
      {
        provider: "claude-code",
        capturedAt: new Date(nowMs).toISOString(),
        weekly: { usedPercent: 10, resetsAt: midWeekReset, targetPercent: 50 },
        fiveHour: null,
      },
      {
        provider: "codex",
        capturedAt: new Date(nowMs).toISOString(),
        weekly: { usedPercent: 92, resetsAt: midWeekReset, targetPercent: 50 },
        fiveHour: null,
      },
      {
        provider: "antigravity-google",
        capturedAt: new Date(nowMs).toISOString(),
        weekly: { usedPercent: 55, resetsAt: midWeekReset, targetPercent: 50 },
        fiveHour: null,
      },
      {
        provider: "antigravity-claude",
        capturedAt: new Date(nowMs).toISOString(),
        weekly: { usedPercent: 40, resetsAt: midWeekReset, targetPercent: 50 },
        fiveHour: null,
      },
    ],
    new Map([
      [
        "claude-code",
        {
          pacing: { ...defaultSourcePacing, reservePercent: 10 },
          override: { mode: "pause", expiresAt: futureExpiry },
        },
      ],
      [
        "codex",
        { pacing: { ...defaultSourcePacing, reservePercent: 10 }, override: null },
      ],
      [
        "antigravity-google",
        { pacing: { ...defaultSourcePacing, reservePercent: 10 }, override: null },
      ],
      [
        "antigravity-claude",
        { pacing: { ...defaultSourcePacing, reservePercent: 10 }, override: null },
      ],
    ]),
    nowMs,
  );

  // Claude is paused (10%), Codex is at reserve (92%), Gemini is over pace (55%) -> only Antigravity Claude (40%) is eligible autonomously!
  assert.equal(recommendProvider(entries, now), "antigravity-claude");
  assert.equal(entries[0]?.policy?.reason, "paused");
  assert.equal(entries[1]?.policy?.reason, "reserve");
  assert.equal(entries[2]?.policy?.reason, "pace");
  assert.equal(entries[3]?.policy?.reason, null);
  // Owner interactive skips paused Claude (10%) and picks Antigravity Claude (40% = most remaining among non-paused)
  assert.equal(
    recommendProvider(entries, now, { ownerInteractive: true }),
    "antigravity-claude",
  );
  // When only reserve-protected Codex is left, autonomous returns null while owner interactive returns codex
  const onlyReserve = [entries[1]!];
  assert.equal(recommendProvider(onlyReserve, now), null);
  assert.equal(
    recommendProvider(onlyReserve, now, { ownerInteractive: true }),
    "codex",
  );
});

test("a fabricated untouched weekly window never beats a running one", () => {
  const now = 1_797_300_000;
  const real = {
    captured_at: now - 86_400,
    rate_limits: {
      seven_day: {
        used_percentage: 100,
        resets_at: now + 360_000,
        window_minutes: 10080,
      },
    },
  };
  const fabricated = {
    captured_at: now - 10,
    rate_limits: {
      seven_day: {
        used_percentage: 0,
        resets_at: now - 10 + 7 * 86_400,
        window_minutes: 10080,
      },
    },
  };
  assert.equal(contradictsRunningWindow(fabricated, real, now), true);
  assert.equal(contradictsRunningWindow(real, fabricated, now), false);
  const reset = {
    ...fabricated,
    captured_at: real.rate_limits.seven_day.resets_at + 5,
    rate_limits: {
      seven_day: {
        ...fabricated.rate_limits.seven_day,
        resets_at: real.rate_limits.seven_day.resets_at + 5 + 7 * 86_400,
      },
    },
  };
  assert.equal(
    contradictsRunningWindow(reset, real, real.rate_limits.seven_day.resets_at + 6),
    false,
  );
});
