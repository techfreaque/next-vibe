import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, rmdir, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";

import { spyOn } from "bun:test";

import { defaultSourcePacing } from "../../../../usage-policy/pacing";
import type { UsageResponse } from "../../../../ai-providers/usage/definition";
import * as agyRuntime from "../antigravity/run";
import * as claudeExecutable from "../claude/executable";
import * as codexProcess from "../codex/process";
import * as quotaProbes from "../quota/probes";
import { probeAgyQuota } from "../quota/probes";
import {
  attachPoliciesToUsageEntries,
  currentQuotaWindows,
  getProviderUsageWithPacing,
  readCurrentQuota,
  readSavedQuota,
  recommendProvider,
  refreshQuotaSnapshot,
} from "../quota/repository";
import {
  AGY_REFUSAL_QUOTA_KEY,
  applyAgyRefusals,
  contradictsRunningWindow,
  FIVE_HOUR_MINUTES,
  normalizeWindow,
  parseAgyQuotaRefusal,
  parseAgyUsage,
  parseClaudeUsage,
  parseCodexRolloutLine,
  parseSnapshot,
  snapshotAgeHours,
  snapshotTime,
  WEEKLY_MINUTES,
} from "../quota/snapshots";
import * as journal from "../runtime/state-store";
import { AgentError } from "../runtime/types";

const now = Date.parse("2026-12-02T10:00:00Z") / 1000;

// The real store holds this machine's rules, so the file reads its own.
const savedHome = process.env.PCV_SUBAGENTS_HOME;
before(async () => {
  const dir = await mkdtemp(join(tmpdir(), "vibe-usage-state-"));
  process.env.PCV_SUBAGENTS_HOME = dir;
  journal.importSourcePolicyRows(dir, [
    {
      source: "codex",
      pacing: JSON.stringify(defaultSourcePacing),
      override: null,
      updatedAt: new Date().toISOString(),
    },
  ]);
});
after(() => {
  if (savedHome === undefined) {
    delete process.env.PCV_SUBAGENTS_HOME;
  } else {
    process.env.PCV_SUBAGENTS_HOME = savedHome;
  }
});

test("passive quota reads do not probe an uninstalled Antigravity CLI", async () => {
  const savedOverride = process.env.PCV_AGY_BIN;
  const savedFile = process.env.AGY_USAGE_LIMITS_FILE;
  const binary = spyOn(agyRuntime, "resolveAgyBinary").mockReturnValue(
    new AgentError("unavailable", "Fixture has no Antigravity CLI"),
  );
  const readSnapshot = spyOn(journal, "readQuotaSnapshot").mockReturnValue(
    undefined,
  );
  const saveSnapshot = spyOn(journal, "saveQuotaSnapshot").mockImplementation(
    () => {},
  );
  const probe = spyOn(quotaProbes, "probeAgyQuota").mockResolvedValue({
    probeFailure: "binary-unavailable",
  });
  try {
    delete process.env.PCV_AGY_BIN;
    process.env.AGY_USAGE_LIMITS_FILE = join(
      tmpdir(),
      `absent-agy-${crypto.randomUUID()}.json`,
    );
    const result = await getProviderUsageWithPacing(
      { refresh: false },
      new AbortController().signal,
    );
    assert.equal(result.success, true);
    assert.equal(binary.mock.calls.length, 1);
    assert.equal(probe.mock.calls.length, 0);
  } finally {
    binary.mockRestore();
    readSnapshot.mockRestore();
    saveSnapshot.mockRestore();
    probe.mockRestore();
    if (savedOverride === undefined) {
      delete process.env.PCV_AGY_BIN;
    } else {
      process.env.PCV_AGY_BIN = savedOverride;
    }
    if (savedFile === undefined) {
      delete process.env.AGY_USAGE_LIMITS_FILE;
    } else {
      process.env.AGY_USAGE_LIMITS_FILE = savedFile;
    }
  }
});

test("refreshing the quota overview probes only locally available CLIs", async () => {
  const savedAgyOverride = process.env.PCV_AGY_BIN;
  const savedCodexOverride = process.env.PCV_CODEX_BIN;
  const missing = new AgentError("unavailable", "Fixture CLI is absent");
  const agy = spyOn(agyRuntime, "resolveAgyBinary").mockReturnValue(missing);
  const claude = spyOn(claudeExecutable, "resolveClaudeExecutable").mockReturnValue(null);
  const codex = spyOn(codexProcess, "resolveCodexBinary").mockReturnValue(missing);
  const agyProbe = spyOn(quotaProbes, "probeAgyQuota").mockResolvedValue({
    probeFailure: "binary-unavailable",
  });
  const claudeProbe = spyOn(quotaProbes, "probeClaudeQuota").mockResolvedValue({
    probeFailure: "binary-unavailable",
  });
  const codexProbe = spyOn(quotaProbes, "probeCodexQuota").mockResolvedValue({
    probeFailure: "binary-unavailable",
  });
  try {
    delete process.env.PCV_AGY_BIN;
    delete process.env.PCV_CODEX_BIN;
    const result = await getProviderUsageWithPacing(
      { refresh: true },
      new AbortController().signal,
      undefined,
      "live",
    );
    assert.equal(result.success, true);
    assert.equal(agyProbe.mock.calls.length, 0);
    assert.equal(claudeProbe.mock.calls.length, 0);
    assert.equal(codexProbe.mock.calls.length, 0);

    process.env.PCV_AGY_BIN = "/missing-agy-fixture";
    agyProbe.mockResolvedValue({ probeFailure: "binary-override-invalid" });
    const configured = await getProviderUsageWithPacing(
      { refresh: true },
      new AbortController().signal,
      undefined,
      "live",
    );
    assert.equal(configured.success, true);
    assert.equal(agyProbe.mock.calls.length, 1);
  } finally {
    for (const mock of [agy, claude, codex, agyProbe, claudeProbe, codexProbe]) {
      mock.mockRestore();
    }
    if (savedAgyOverride === undefined) {
      delete process.env.PCV_AGY_BIN;
    } else {
      process.env.PCV_AGY_BIN = savedAgyOverride;
    }
    if (savedCodexOverride === undefined) {
      delete process.env.PCV_CODEX_BIN;
    } else {
      process.env.PCV_CODEX_BIN = savedCodexOverride;
    }
  }
});

test("Antigravity distinguishes an invalid executable override from command and report failures", async () => {
  const savedOverride = process.env.PCV_AGY_BIN;
  const dir = await mkdtemp(join(tmpdir(), "vibe-agy-quota-test-"));
  const binary = join(dir, "agy-fixture");
  const signal = new AbortController().signal;
  try {
    process.env.PCV_AGY_BIN = binary;
    assert.deepEqual(await probeAgyQuota(signal), {
      probeFailure: "binary-override-invalid",
    });

    await writeFile(binary, "#!/bin/sh\nexit 12\n", { mode: 0o755 });
    assert.deepEqual(await probeAgyQuota(signal), {
      probeFailure: "command-failed",
      commandCode: 12,
    });

    await writeFile(binary, "#!/bin/sh\nexit 0\n");
    assert.deepEqual(await probeAgyQuota(signal), {
      probeFailure: "report-empty",
    });

    await writeFile(binary, "#!/bin/sh\nprintf 'not a quota report'\n");
    assert.deepEqual(await probeAgyQuota(signal), {
      probeFailure: "report-unusable",
    });
  } finally {
    if (savedOverride === undefined) {
      delete process.env.PCV_AGY_BIN;
    } else {
      process.env.PCV_AGY_BIN = savedOverride;
    }
    await unlink(binary).catch(() => undefined);
    await rmdir(dir);
  }
});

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

test("Codex reads both rollout buckets by duration", () => {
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
    null,
  );
  assert.equal(parseCodexRolloutLine('{"rate_limits":', now), undefined);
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
          capturedAt: new Date(now * 1000).toISOString(),
          snapshotAgeHours: 0,
          stale: false,
          fiveHour: null,
          weekly: null,
        },
        {
          provider: "codex",
          capturedAt: new Date(now * 1000).toISOString(),
          snapshotAgeHours: 0,
          stale: false,
          fiveHour: null,
          weekly: {
            usedPercent: 6,
            resetsAt: "2026-12-01T10:00:00Z",
            targetPercent: null,
          },
        },
        {
          provider: "antigravity-google",
          capturedAt: new Date(now * 1000).toISOString(),
          snapshotAgeHours: 0,
          stale: false,
          fiveHour: null,
          weekly: { usedPercent: 50, resetsAt: null, targetPercent: 95 },
        },
        {
          provider: "antigravity-claude",
          capturedAt: new Date(now * 1000).toISOString(),
          snapshotAgeHours: 0,
          stale: false,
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
        "gemini-weekly": {
          used_percentage: 52,
          resets_at: now + 40 * 3600,
          window_minutes: WEEKLY_MINUTES,
        },
        "3p-weekly": {
          used_percentage: 50,
          resets_at: now + 148 * 3600,
          window_minutes: WEEKLY_MINUTES,
        },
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
    refused_at: now,
  });
  const merged = applyAgyRefusals(meter, refusal, now);
  assert.equal(merged?.windows?.["3p-weekly"]?.used_percentage, 100);
  assert.equal(merged?.windows?.["gemini-weekly"]?.used_percentage, 52);

  // A short refusal is the five-hour window; Gemini models map to gemini-*.
  assert.deepEqual(
    Object.keys(
      parseAgyQuotaRefusal(
        "Quota reached, resets in ~3.5 h",
        "gemini-4-neon-high",
        now,
      )?.windows ?? {},
    ),
    ["gemini-5h"],
  );
  assert.equal(
    parseAgyQuotaRefusal("Antigravity ACP exited with 1", undefined, now),
    undefined,
  );

  // After the reset, or once the meter shows the next window, the refusal no longer applies.
  assert.equal(
    applyAgyRefusals(meter, refusal, now + 149 * 3600)?.windows?.["3p-weekly"]
      ?.used_percentage,
    50,
  );
  const nextWindow = parseSnapshot(
    JSON.stringify({
      captured_at: now + 150 * 3600,
      windows: {
        "3p-weekly": { used_percentage: 1, resets_at: now + 320 * 3600 },
      },
    }),
  );
  assert.equal(
    applyAgyRefusals(nextWindow, refusal, now + 100 * 3600)?.windows?.[
      "3p-weekly"
    ]?.used_percentage,
    1,
  );
});

test("a refused quota is exhausted for its source only, whatever the cached or restarted meter says", async () => {
  const dir = await mkdtemp(join(tmpdir(), "vibe-agy-refusal-test-"));
  const at = Date.now() / 1000;
  const file = join(dir, "agy.json");
  const saved = {
    home: process.env.PCV_SUBAGENTS_HOME,
    file: process.env.AGY_USAGE_LIMITS_FILE,
  };
  const probe = spyOn(quotaProbes, "probeAgyQuota").mockResolvedValue({
    probeFailure: "command-failed",
  });
  const meter = (
    capturedAt: number,
    used: number,
    resetsAt: number,
  ): Promise<void> =>
    writeFile(
      file,
      JSON.stringify({
        captured_at: capturedAt,
        windows: {
          "gemini-weekly": { used_percentage: used, resets_at: resetsAt },
          "3p-weekly": { used_percentage: 10, resets_at: at + 90 * 3600 },
        },
      }),
    );
  try {
    process.env.PCV_SUBAGENTS_HOME = dir;
    process.env.AGY_USAGE_LIMITS_FILE = file;
    const refusal = parseAgyQuotaRefusal(
      "Individual quota reached. Please upgrade your subscription to increase your limits. Resets in 160h45m26s.",
      "gemini-4-hydrogen-medium",
      at,
    );
    journal.saveQuotaSnapshot(
      dir,
      AGY_REFUSAL_QUOTA_KEY,
      at,
      JSON.stringify(refusal),
    );

    // Read before the refusal; read after it with an untouched, moving window; and long out of date.
    for (const captured of [at - 900, at + 1, at - 30 * 3600]) {
      await meter(captured, 0, captured + WEEKLY_MINUTES * 60);
      const google = await readSavedQuota("antigravity-google");
      assert.equal(google.stale, false);
      assert.equal(google.weekly?.usedPercent, 100);
      const [entry] = attachPoliciesToUsageEntries(
        [google],
        new Map(),
        at * 1000,
      );
      assert.equal(entry?.policy?.reason, "exhausted");
      assert.equal(entry?.policy?.eligibleOwnerInteractive, false);
      assert.equal(recommendProvider(entry ? [entry] : [], at), null);
      const gate = await readCurrentQuota(
        "antigravity-google",
        new AbortController().signal,
      );
      assert.equal(gate.weekly?.usedPercent, 100);
    }
    await meter(at - 900, 0, at + 167 * 3600);
    assert.equal(
      (await readSavedQuota("antigravity-claude")).weekly?.usedPercent,
      10,
    );

    // A later window that is in use ends the refusal.
    await meter(at + 1, 3, at + 168 * 3600);
    assert.equal(
      (await readSavedQuota("antigravity-google")).weekly?.usedPercent,
      3,
    );
  } finally {
    probe.mockRestore();
    for (const [key, value] of [
      ["PCV_SUBAGENTS_HOME", saved.home],
      ["AGY_USAGE_LIMITS_FILE", saved.file],
    ] as const) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    await rm(dir, { recursive: true, force: true });
  }
});

test("an explicit refresh measures Antigravity live even when the saved reading is recent", async () => {
  const fresh = { captured_at: now - 60, windows: {} };
  const live = { captured_at: now, windows: {} };
  assert.equal(
    await refreshQuotaSnapshot(fresh, now, () => Promise.resolve(live), true),
    live,
  );
  assert.equal(
    await refreshQuotaSnapshot(
      fresh,
      now,
      () => Promise.resolve(undefined),
      true,
    ),
    fresh,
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
        snapshotAgeHours: 0,
        stale: false,
        weekly: { usedPercent: 10, resetsAt: midWeekReset, targetPercent: 50 },
        fiveHour: null,
      },
      {
        provider: "codex",
        capturedAt: new Date(nowMs).toISOString(),
        snapshotAgeHours: 0,
        stale: false,
        weekly: { usedPercent: 92, resetsAt: midWeekReset, targetPercent: 50 },
        fiveHour: null,
      },
      {
        provider: "antigravity-google",
        capturedAt: new Date(nowMs).toISOString(),
        snapshotAgeHours: 0,
        stale: false,
        weekly: { usedPercent: 55, resetsAt: midWeekReset, targetPercent: 50 },
        fiveHour: null,
      },
      {
        provider: "antigravity-claude",
        capturedAt: new Date(nowMs).toISOString(),
        snapshotAgeHours: 0,
        stale: false,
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
        {
          pacing: { ...defaultSourcePacing, reservePercent: 10 },
          override: null,
        },
      ],
      [
        "antigravity-google",
        {
          pacing: { ...defaultSourcePacing, reservePercent: 10 },
          override: null,
        },
      ],
      [
        "antigravity-claude",
        {
          pacing: { ...defaultSourcePacing, reservePercent: 10 },
          override: null,
        },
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
    contradictsRunningWindow(
      reset,
      real,
      real.rate_limits.seven_day.resets_at + 6,
    ),
    false,
  );
});

test("refresh skips a fresh snapshot and probes for old or missing snapshots", async () => {
  const fresh = { captured_at: now - 3599 };
  const stale = { captured_at: now - 3600 };
  const reset = { captured_at: now };
  let probes = 0;
  const probe = (): Promise<typeof reset> => {
    probes += 1;
    return Promise.resolve(reset);
  };

  assert.equal(await refreshQuotaSnapshot(fresh, now, probe), fresh);
  assert.equal(probes, 0);
  assert.equal(await refreshQuotaSnapshot(stale, now, probe), reset);
  assert.equal(await refreshQuotaSnapshot(undefined, now, probe), reset);
  assert.equal(probes, 2);
  // A young reading of a window that has since reset is asked for again.
  const over = {
    captured_at: now - 60,
    rate_limits: { seven_day: { used_percentage: 100, resets_at: now - 30 } },
  };
  assert.equal(await refreshQuotaSnapshot(over, now, probe), reset);
  assert.equal(probes, 3);
});

test("an unsuccessful refresh preserves the capture time and an old reading counts until its reset", async () => {
  const stale = { captured_at: now - 41 * 3600 };
  const afterFailure = await refreshQuotaSnapshot(stale, now, () =>
    Promise.resolve(undefined),
  );
  const afterOldSample = await refreshQuotaSnapshot(stale, now, () =>
    Promise.resolve({ captured_at: now - 7200 }),
  );
  assert.equal(snapshotAgeHours(afterFailure, now), 41);
  assert.equal(afterOldSample, stale);
  assert.equal(snapshotAgeHours(undefined, now), null);

  const exhausted = {
    capturedAt: new Date(stale.captured_at * 1000).toISOString(),
    provider: "codex",
    snapshotAgeHours: 41,
    stale: true,
    weekly: {
      usedPercent: 100,
      resetsAt: new Date((now + 86400) * 1000).toISOString(),
      targetPercent: 85,
    },
    fiveHour: null,
  } satisfies UsageResponse["providers"][number];
  const [unavailable, confirmed, reset] = attachPoliciesToUsageEntries(
    [
      exhausted,
      { ...exhausted, stale: false, snapshotAgeHours: 0 },
      {
        ...exhausted,
        stale: false,
        snapshotAgeHours: 0,
        weekly: { ...exhausted.weekly, usedPercent: 0 },
      },
    ],
    new Map(),
    now * 1000,
  );

  // An old 100% refuses nothing: a provider that is really used up says so itself.
  assert.deepEqual(currentQuotaWindows(exhausted, now * 1000), {
    weekly: null,
    fiveHour: null,
  });
  assert.equal(unavailable?.policy?.reason, null);
  const old = {
    ...exhausted,
    weekly: { ...exhausted.weekly, usedPercent: 60 },
  };
  assert.equal(currentQuotaWindows(old, now * 1000).weekly?.usedPercent, 60);
  assert.equal(currentQuotaWindows(old, (now + 90000) * 1000).weekly, null);
  assert.equal(recommendProvider([old], now), "codex");
  assert.equal(confirmed?.policy?.reason, "exhausted");
  assert.equal(reset?.policy?.reason, null);
  assert.equal(recommendProvider([exhausted], now), null);
  assert.equal(
    recommendProvider([exhausted], now, { ownerInteractive: true }),
    null,
  );
  assert.equal(recommendProvider(reset ? [reset] : [], now), "codex");
});

test("Claude rate-limit events carry only measured subscription windows", () => {
  const report = [
    {
      type: "rate_limit_event",
      rate_limit_info: { rateLimitType: "five_hour", status: "allowed" },
    },
    {
      type: "rate_limit_event",
      rate_limit_info: {
        rateLimitType: "seven_day",
        status: "allowed",
        utilization: 0.24,
        resetsAt: now + 86400,
      },
    },
  ]
    .map((event) => JSON.stringify(event))
    .join("\n");
  const snapshot = parseClaudeUsage(report, now);
  assert.equal(snapshotTime(snapshot), now);
  assert.equal(snapshot?.rate_limits?.five_hour, undefined);
  assert.equal(snapshot?.rate_limits?.seven_day?.used_percentage, 24);
  assert.equal(parseClaudeUsage('{"type":"result"}', now), undefined);
});

test("Claude Code 2.x rate-limit events report utilization per unified window", () => {
  const report = JSON.stringify({
    type: "rate_limit_event",
    rate_limit_info: {
      status: "allowed",
      resetsAt: now + 86400,
      rateLimitType: "seven_day",
      overageStatus: "rejected",
      unifiedWindows: {
        seven_day: {
          utilization: 0.28,
          resetsAt: now + 86400,
          status: "allowed",
        },
        five_hour: {
          utilization: 0.5,
          resetsAt: now + 3600,
          status: "allowed",
        },
        unrelated: { utilization: 1 },
      },
    },
  });
  const snapshot = parseClaudeUsage(report, now);
  assert.equal(snapshot?.rate_limits?.seven_day?.used_percentage, 28);
  assert.equal(snapshot?.rate_limits?.five_hour?.used_percentage, 50);
  assert.equal(snapshot?.rate_limits?.unrelated, undefined);
});

async function withFakeCodex(
  script: (threadId: string) => string,
  run: (home: string, threadId: string) => Promise<void>,
): Promise<void> {
  const savedBin = process.env.PCV_CODEX_BIN;
  const dir = await mkdtemp(join(tmpdir(), "vibe-codex-probe-test-"));
  const home = join(dir, "home");
  const day = join(home, "sessions", "2026", "12", "18");
  const binary = join(dir, "codex");
  const threadId = crypto.randomUUID();
  const rollout = join(day, `rollout-2026-12-18T10-00-00-${threadId}.jsonl`);
  try {
    await mkdir(day, { recursive: true });
    await writeFile(
      rollout,
      `${JSON.stringify({
        timestamp: new Date(Date.now()).toISOString(),
        type: "event_msg",
        payload: {
          type: "token_count",
          rate_limits: {
            limit_id: "codex",
            primary: {
              used_percent: 78,
              window_minutes: WEEKLY_MINUTES,
              resets_at: Math.round(Date.now() / 1000) + 86400,
            },
            secondary: null,
          },
        },
      })}\n`,
    );
    await writeFile(binary, script(threadId), { mode: 0o755 });
    process.env.PCV_CODEX_BIN = binary;
    await run(home, threadId);
  } finally {
    if (savedBin === undefined) {
      delete process.env.PCV_CODEX_BIN;
    } else {
      process.env.PCV_CODEX_BIN = savedBin;
    }
    await rm(dir, { recursive: true, force: true });
  }
}

test("the Codex probe closes stdin, so `codex exec` does not wait for piped input", async () => {
  // `codex exec` appends piped stdin to the prompt and waits for EOF; the fake does the same.
  await withFakeCodex(
    (threadId) =>
      `#!/bin/sh\ncat >/dev/null\nprintf '%s\\n' '{"type":"thread.started","thread_id":"${threadId}"}'\n`,
    async (home) => {
      const started = performance.now();
      const result = await quotaProbes.probeCodexQuota(
        home,
        new AbortController().signal,
      );
      assert.ok(performance.now() - started < 10_000);
      assert.ok(!("probeFailure" in result));
      assert.equal(result.rate_limits?.seven_day?.used_percentage, 78);
    },
  );
});

test("a failed Codex probe reports its exit code and the CLI's own words", async () => {
  await withFakeCodex(
    () =>
      "#!/bin/sh\necho 'Error: not logged in. Run codex login.' >&2\nexit 3\n",
    async (home) => {
      const result = await quotaProbes.probeCodexQuota(
        home,
        new AbortController().signal,
      );
      assert.deepEqual(result, {
        probeFailure: "command-failed",
        commandCode: "3",
        detail: "Error: not logged in. Run codex login.",
      });
    },
  );
});

// Recorded 2027-01-02 from a used-up account, reduced to the frames and fields read.
const REJECTED_REPORT = [
  '{"type":"rate_limit_event","rate_limit_info":{"status":"rejected","resetsAt":1798923600,"rateLimitType":"seven_day","unifiedWindows":{"five_hour":{"utilization":0,"resetsAt":1798932000,"status":"allowed"},"seven_day":{"utilization":1,"resetsAt":1798923600,"status":"rejected"}}}}',
  '{"type":"result","subtype":"success","is_error":true,"api_error_status":429,"result":"You\\u2019ve hit your weekly limit"}',
];

async function probeFakeClaude(
  lines: string[],
): ReturnType<typeof quotaProbes.probeClaudeQuota> {
  const dir = await mkdtemp(join(tmpdir(), "vibe-claude-rejected-"));
  const binary = join(dir, "claude");
  await writeFile(
    binary,
    `#!/bin/sh\ncat <<'REPORT'\n${lines.join("\n")}\nREPORT\nexit 1\n`,
    { mode: 0o755 },
  );
  const resolve = spyOn(
    claudeExecutable,
    "resolveClaudeExecutable",
  ).mockReturnValue(binary);
  try {
    return await quotaProbes.probeClaudeQuota(
      new AbortController().signal,
      "main",
    );
  } finally {
    resolve.mockRestore();
    await rm(dir, { recursive: true, force: true });
  }
}

test("a rejected Claude report is a full week with its reset, not a failed probe", async () => {
  const result = await probeFakeClaude(REJECTED_REPORT);
  assert.ok(!("probeFailure" in result));
  assert.deepEqual(result.rate_limits?.seven_day, {
    used_percentage: 100,
    resets_at: 1798923600,
  });
});

test("a Claude probe that fails without windows says what the CLI reported", async () => {
  assert.deepEqual(
    await probeFakeClaude([
      '{"type":"result","is_error":true,"result":"Invalid API key"}',
    ]),
    { probeFailure: "command-failed", commandCode: 1, detail: "Invalid API key" },
  );
});

async function probeFailingCodex(
  message: string,
): ReturnType<typeof quotaProbes.probeCodexQuota> {
  let result: Awaited<ReturnType<typeof quotaProbes.probeCodexQuota>> = {
    probeFailure: "report-empty",
  };
  const event = JSON.stringify({ type: "turn.failed", error: { message } });
  await withFakeCodex(
    () =>
      `#!/bin/sh\ncat <<'REPORT'\n${event}\nREPORT\necho 'Reading additional input from stdin...' >&2\nexit 1\n`,
    async (home) => {
      result = await quotaProbes.probeCodexQuota(
        home,
        new AbortController().signal,
      );
    },
  );
  return result;
}

test("a refused Codex account is a full week until the stated reset", async () => {
  const year = new Date().getFullYear() + 1;
  const result = await probeFailingCodex(
    `You’ve hit your usage limit. Visit https://chatgpt.com/settings/usage to purchase more credits or try again at Dec 12th, ${year} 10:13 AM.`,
  );
  assert.ok(!("probeFailure" in result));
  assert.equal(result.rate_limits?.seven_day?.used_percentage, 100);
  assert.equal(
    result.rate_limits?.seven_day?.resets_at,
    new Date(year, 11, 12, 10, 13).getTime() / 1000,
  );
});

test("a Codex failure on stdout is the probe's detail, not the stderr notice", async () => {
  assert.deepEqual(await probeFailingCodex("The model is not supported."), {
    probeFailure: "command-failed",
    commandCode: "1",
    detail: "The model is not supported.",
  });
});

test("a launch re-measures a stale snapshot first and surfaces a failed probe", async () => {
  const savedHome = process.env.CODEX_HOME;
  const savedFile = process.env.CODEX_USAGE_LIMITS_FILE;
  const dir = await mkdtemp(join(tmpdir(), "vibe-codex-launch-test-"));
  const store = new Map<string, string>();
  store.set(
    "codex",
    JSON.stringify({
      captured_at: Date.now() / 1000 - 20 * 3600,
      rate_limits: {
        seven_day: {
          used_percentage: 40,
          resets_at: Date.now() / 1000 + 86400,
        },
      },
    }),
  );
  const readSnapshot = spyOn(journal, "readQuotaSnapshot").mockImplementation(
    (_dir, key) => store.get(key),
  );
  const saveSnapshot = spyOn(journal, "saveQuotaSnapshot").mockImplementation(
    (_dir, key, _at, data) => {
      store.set(key, data);
    },
  );
  const probe = spyOn(quotaProbes, "probeCodexQuota").mockResolvedValue({
    probeFailure: "command-timed-out",
    detail: "upstream stalled",
  });
  try {
    process.env.CODEX_HOME = dir;
    process.env.CODEX_USAGE_LIMITS_FILE = join(dir, "absent.json");
    const failed = await readCurrentQuota(
      "codex",
      new AbortController().signal,
    );
    assert.equal(probe.mock.calls.length, 1);
    assert.equal(failed.stale, true);
    assert.equal(failed.probeError?.reason, "command-timed-out");

    // The usage read without a probe still shows why the last refresh failed.
    assert.equal(
      (await readSavedQuota("codex")).probeError?.detail,
      "upstream stalled",
    );

    const resetsAt = Math.round(Date.now() / 1000) + 86400;
    probe.mockResolvedValue({
      captured_at: Date.now() / 1000,
      rate_limits: { seven_day: { used_percentage: 41, resets_at: resetsAt } },
    });
    const fresh = await readCurrentQuota("codex", new AbortController().signal);
    assert.equal(probe.mock.calls.length, 2);
    assert.equal(fresh.stale, false);
    assert.equal(fresh.weekly?.usedPercent, 41);
    assert.equal(fresh.probeError, null);

    // A current snapshot is used as is: no probe per launch.
    await readCurrentQuota("codex", new AbortController().signal);
    assert.equal(probe.mock.calls.length, 2);
  } finally {
    readSnapshot.mockRestore();
    saveSnapshot.mockRestore();
    probe.mockRestore();
    for (const [key, value] of [
      ["CODEX_HOME", savedHome],
      ["CODEX_USAGE_LIMITS_FILE", savedFile],
    ] as const) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    await rm(dir, { recursive: true, force: true });
  }
});
