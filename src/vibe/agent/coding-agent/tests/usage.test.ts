import assert from "node:assert/strict";
import { test } from "node:test";

import { recommendProvider } from "../usage/repository";
import {
  codexAccountSchema,
  FIVE_HOUR_MINUTES,
  normalizeWindow,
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
