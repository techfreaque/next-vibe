import { createReadStream, readdirSync, statSync } from "node:fs";
import { basename, join } from "node:path";
import { createInterface } from "node:readline";

import { z } from "zod";

import { type Json, jsonSchema } from "../codex/protocol";
import type { QuotaWindow } from "./schema";

export const WEEKLY_MINUTES = 10080;
export const FIVE_HOUR_MINUTES = 300;
const SECONDS_PER_HOUR = 3600;
const MAX_SNAPSHOT_AGE_HOURS = 1;
export const CODEX_QUOTA_PROBE_PREFIX = "vibe-codex-quota-";

const rawTimestamp = z.union([z.number(), z.string()]).nullish();
type RawTimestamp = z.infer<typeof rawTimestamp>;
const percent = z.number().min(0).max(100);
const savedWindow = z.object({
  used_percentage: percent,
  resets_at: rawTimestamp,
  window_minutes: z.number().int().positive().optional(),
  /** Set when the provider refused a turn for this window: it is used up, whatever the meter says. */
  refused_at: z.number().positive().optional(),
});
type SavedWindow = z.infer<typeof savedWindow>;

const windowsSchema = z.record(z.string(), jsonSchema).transform((entries) => {
  const quotas: Record<string, SavedWindow> = {};
  for (const [name, raw] of Object.entries(entries)) {
    const parsed = savedWindow.safeParse(raw);
    if (parsed.success) {
      quotas[name] = parsed.data;
    }
  }
  return quotas;
});
const savedSnapshot = z.object({
  captured_at: rawTimestamp,
  snapshot_ts: rawTimestamp,
  rate_limits: windowsSchema.optional(),
  windows: windowsSchema.optional(),
});
export type Snapshot = z.infer<typeof savedSnapshot>;

const codexWindow = z.object({
  used_percent: percent,
  resets_at: rawTimestamp,
  window_minutes: z.number().int().positive(),
});
const codexLimits = z.object({
  limit_id: z.string().nullish(),
  primary: codexWindow.nullish(),
  secondary: codexWindow.nullish(),
});

const codexSessionMeta = z.object({
  type: z.literal("session_meta"),
  payload: z.object({ cwd: z.string() }),
});

const claudeWindowType = z.enum(["five_hour", "seven_day"]);
const claudeStatus = z.enum(["allowed", "allowed_warning", "rejected"]);
const claudeUnifiedWindow = z.object({
  utilization: z.number().min(0).optional(),
  resetsAt: rawTimestamp,
  status: claudeStatus.optional(),
});
const claudeRateLimitEvent = z.object({
  type: z.literal("rate_limit_event"),
  rate_limit_info: z.object({
    rateLimitType: z.string(),
    utilization: z.number().min(0).optional(),
    resetsAt: rawTimestamp,
    status: claudeStatus,
    /** Claude Code 2.x reports each window's utilization here, not at the top level. */
    unifiedWindows: z.record(z.string(), jsonSchema).optional(),
  }),
});

const agyPayload = z.object({
  status: z.literal("SUCCESS"),
  command: z.object({
    name: z.enum(["usage", "quota"]),
    data: z.object({
      groups: z.array(z.object({ buckets: z.array(jsonSchema) })),
    }),
  }),
});
const agyBucket = z.object({
  id: z.string(),
  window: z.enum(["weekly", "5h"]),
  remaining_fraction: z.number().min(0).max(1),
  reset_time: rawTimestamp,
  disabled: z.boolean().optional(),
});

function seconds(value: RawTimestamp): number | undefined {
  const numeric =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Date.parse(value) / 1000
        : NaN;
  return Number.isFinite(numeric) && numeric > 0 && numeric <= 8.64e12
    ? numeric
    : undefined;
}

export function asIso(value: RawTimestamp): string | null {
  const sec = seconds(value);
  return sec === undefined ? null : new Date(sec * 1000).toISOString();
}

export function normalizeWindow(
  quota: SavedWindow | undefined,
  minutes: number,
  now: number,
): QuotaWindow | null {
  if (!quota) {
    return null;
  }
  const reset = seconds(quota.resets_at);
  // A reading from before the reset describes a window that is over.
  if (reset !== undefined && reset <= now) {
    return {
      usedPercent: 0,
      resetsAt: null,
      targetPercent: null,
      resetUnmeasured: true,
    };
  }
  const target =
    // A five-hour window is used freely, so it has no target.
    reset === undefined || minutes === FIVE_HOUR_MINUTES
      ? null
      : Math.max(0, Math.min(100, 100 * (1 - (reset - now) / (minutes * 60))));
  return {
    usedPercent: quota.used_percentage,
    resetsAt: asIso(quota.resets_at),
    targetPercent: target === null ? null : Math.round(target * 100) / 100,
  };
}

export function snapshotTime(snapshot: Snapshot | undefined): number {
  return seconds(snapshot?.snapshot_ts) ?? seconds(snapshot?.captured_at) ?? 0;
}

export function snapshotAgeHours(
  snapshot: Snapshot | undefined,
  now: number,
): number | null {
  const capturedAt = snapshotTime(snapshot);
  return capturedAt ? Math.max(0, (now - capturedAt) / SECONDS_PER_HOUR) : null;
}

export function isStaleSnapshot(ageHours: number | null): boolean {
  return ageHours === null || ageHours >= MAX_SNAPSHOT_AGE_HOURS;
}

/** Whether a window of the reading has reset since it was taken. */
export function hasResetWindow(
  snapshot: Snapshot | undefined,
  now: number,
): boolean {
  return Object.values(snapshot?.rate_limits ?? snapshot?.windows ?? {}).some(
    (quota) => (seconds(quota.resets_at) ?? Infinity) <= now,
  );
}

export function parseSnapshot(text: string): Snapshot | undefined {
  try {
    const parsed = savedSnapshot.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

function findRateLimits(value: Json): z.infer<typeof codexLimits> | undefined {
  if (value === null || typeof value !== "object") {
    return undefined;
  }
  if (!Array.isArray(value)) {
    const parsed = codexLimits.safeParse(value.rate_limits);
    if (
      parsed.success &&
      (!parsed.data.limit_id || parsed.data.limit_id === "codex") &&
      (parsed.data.primary || parsed.data.secondary)
    ) {
      return parsed.data;
    }
  }
  for (const child of Object.values(value)) {
    if (child !== undefined) {
      const limits = findRateLimits(child);
      if (limits) {
        return limits;
      }
    }
  }
  return undefined;
}

export function parseCodexRolloutLine(
  line: string,
  capturedAt: number,
): Snapshot | undefined {
  if (!line.includes('"rate_limits"')) {
    return undefined;
  }
  try {
    const parsed = jsonSchema.safeParse(JSON.parse(line));
    if (!parsed.success) {
      return undefined;
    }
    const limits = findRateLimits(parsed.data);
    if (!limits) {
      return undefined;
    }
    const time = z.object({ timestamp: rawTimestamp }).safeParse(parsed.data);
    const windows: Record<string, SavedWindow> = {};
    for (const quota of [limits.primary, limits.secondary]) {
      const name =
        quota?.window_minutes === WEEKLY_MINUTES
          ? "seven_day"
          : quota?.window_minutes === FIVE_HOUR_MINUTES
            ? "five_hour"
            : undefined;
      if (quota && name) {
        windows[name] = {
          used_percentage: quota.used_percent,
          resets_at: quota.resets_at,
          window_minutes: quota.window_minutes,
        };
      }
    }
    return Object.keys(windows).length
      ? {
          captured_at: capturedAt,
          snapshot_ts: time.data?.timestamp,
          rate_limits: windows,
        }
      : undefined;
  } catch {
    return undefined;
  }
}

export async function readCodexRollouts(
  home: string,
  probeThreadId?: string,
): Promise<Snapshot | undefined> {
  const root = join(home, "sessions");
  if (!statSync(root, { throwIfNoEntry: false })?.isDirectory()) {
    return undefined;
  }
  const files = readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((name) =>
      name.endsWith(probeThreadId ? `-${probeThreadId}.jsonl` : ".jsonl"),
    )
    .map((name) => join(root, name))
    .map((path) => ({
      path,
      modified:
        (statSync(path, { throwIfNoEntry: false })?.mtimeMs ?? 0) / 1000,
    }))
    .toSorted((left, right) => right.modified - left.modified);
  let latest: Snapshot | undefined;
  for (const file of files.slice(0, 40)) {
    // Rollout event timestamps precede the file's last modification in normal use.
    if (file.modified < snapshotTime(latest)) {
      break;
    }
    const input = createReadStream(file.path);
    const reader = createInterface({ input, crlfDelay: Infinity });
    try {
      let firstLine = true;
      for await (const line of reader) {
        if (firstLine) {
          firstLine = false;
          // Failed probes can leave a rollout. Only the successful probe's
          // caller can promote its measurement to the quota journal.
          if (!probeThreadId && isCodexProbeRollout(line)) {
            break;
          }
        }
        const snapshot = parseCodexRolloutLine(line, file.modified);
        if (snapshot && snapshotTime(snapshot) >= snapshotTime(latest)) {
          latest = snapshot;
        }
      }
    } catch {
      // A rollout can disappear while the CLI rotates its session files.
    } finally {
      reader.close();
      input.destroy();
    }
  }
  return latest;
}

function isCodexProbeRollout(line: string): boolean {
  try {
    const meta = codexSessionMeta.safeParse(JSON.parse(line));
    return (
      meta.success &&
      basename(meta.data.payload.cwd).startsWith(CODEX_QUOTA_PROBE_PREFIX)
    );
  } catch {
    return false;
  }
}

const CODEX_REFUSAL_PATTERN =
  /^you[’']ve hit your usage limit\b.*\btry again at (?:([a-z]{3} \d{1,2})(?:st|nd|rd|th), (\d{4}) )?(\d{1,2}:\d{2} [ap]m)/i;

/**
 * The window a refused Codex turn names, as used up until the stated reset. The
 * time is local and has no date when it is today. A reset more than five hours
 * out can only be the weekly window.
 */
export function parseCodexQuotaRefusal(
  message: string,
  now: number,
): Snapshot | undefined {
  const match = CODEX_REFUSAL_PATTERN.exec(message);
  if (!match) {
    return undefined;
  }
  const [, monthDay, year, time] = match;
  const day = monthDay
    ? `${monthDay} ${year}`
    : new Date(now * 1000).toDateString();
  const reset = seconds(`${day} ${time}`);
  if (reset === undefined || reset <= now) {
    return undefined;
  }
  const weekly = reset - now > FIVE_HOUR_MINUTES * 60;
  return {
    captured_at: now,
    rate_limits: {
      [weekly ? "seven_day" : "five_hour"]: {
        used_percentage: 100,
        resets_at: reset,
        window_minutes: weekly ? WEEKLY_MINUTES : FIVE_HOUR_MINUTES,
      },
    },
  };
}

export function parseClaudeUsage(
  report: string,
  now: number,
): Snapshot | undefined {
  const windows: Record<string, SavedWindow> = {};
  for (const line of report.split("\n")) {
    if (!line.includes('"rate_limit_event"')) {
      continue;
    }
    try {
      const event = claudeRateLimitEvent.safeParse(JSON.parse(line));
      if (!event.success) {
        continue;
      }
      const info = event.data.rate_limit_info;
      const reported: Array<{
        type: string;
        utilization: number | undefined;
        resetsAt: RawTimestamp;
        status: z.infer<typeof claudeStatus> | undefined;
      }> = [
        {
          type: info.rateLimitType,
          utilization: info.utilization,
          resetsAt: info.resetsAt,
          status: info.status,
        },
      ];
      for (const [type, raw] of Object.entries(info.unifiedWindows ?? {})) {
        const unified = claudeUnifiedWindow.safeParse(raw);
        if (unified.success) {
          reported.push({
            type,
            utilization: unified.data.utilization,
            resetsAt: unified.data.resetsAt,
            status: unified.data.status,
          });
        }
      }
      for (const { type, utilization, resetsAt, status } of reported) {
        const name = claudeWindowType.safeParse(type);
        if (
          name.success &&
          (utilization !== undefined || status === "rejected")
        ) {
          windows[name.data] = {
            used_percentage:
              status === "rejected"
                ? 100
                : Math.round(Math.min(1, utilization ?? 0) * 1_000_000) /
                  10_000,
            resets_at: resetsAt,
          };
        }
      }
    } catch {
      // Ignore malformed CLI output and keep looking for quota events.
    }
  }
  return Object.keys(windows).length
    ? { captured_at: now, rate_limits: windows }
    : undefined;
}

export function parseAgyUsage(
  report: string,
  now: number,
): Snapshot | undefined {
  try {
    const payload = agyPayload.safeParse(JSON.parse(report));
    if (!payload.success) {
      return undefined;
    }
    const windows: Record<string, SavedWindow> = {};
    for (const group of payload.data.command.data.groups) {
      for (const raw of group.buckets) {
        const bucket = agyBucket.safeParse(raw);
        if (bucket.success && !bucket.data.disabled) {
          const {
            id,
            window: period,
            remaining_fraction: remaining,
            reset_time: reset,
          } = bucket.data;
          windows[id] = {
            used_percentage: Math.round(1_000_000 * (1 - remaining)) / 10_000,
            resets_at: seconds(reset) ?? null,
            window_minutes:
              period === "weekly" ? WEEKLY_MINUTES : FIVE_HOUR_MINUTES,
          };
        }
      }
    }
    return Object.keys(windows).length
      ? { captured_at: now, windows }
      : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Journal key of the quota windows Antigravity itself refused a turn for.
 * 2026-12-07: `/usage` reported the Claude/GPT weekly window at 50% while agy
 * refused every turn with "Third-party quota reached, resets in 148h". The
 * refusal is the provider's enforced state; the meter is only a report.
 */
export const AGY_REFUSAL_QUOTA_KEY = "antigravity-refusal";

const AGY_REFUSAL_PATTERN =
  /quota (?:reached|exhausted|exceeded)[^\n]*?resets?(?: in)?\s*~?\s*(?:(\d+(?:\.\d+)?)\s*d(?:ays?)?)?\s*(?:(\d+(?:\.\d+)?)\s*h(?:ours?)?)?\s*(?:(\d+(?:\.\d+)?)\s*m(?:in(?:utes?)?)?)?\s*(?:(\d+(?:\.\d+)?)\s*s)?/i;

/**
 * The quota window an Antigravity refusal names, as a 100%-used snapshot
 * until the stated reset. Claude and GPT models share the third-party
 * (`3p-*`) windows, Gemini models the `gemini-*` ones; a reset more than five
 * hours out can only be the weekly window.
 */
export function parseAgyQuotaRefusal(
  message: string,
  model: string | undefined,
  now: number,
): Snapshot | undefined {
  const match = AGY_REFUSAL_PATTERN.exec(message);
  if (!match) {
    return undefined;
  }
  const [days, hours, minutes, secs] = match
    .slice(1)
    .map((part) => (part === undefined ? 0 : Number(part)));
  const waitSeconds =
    ((days ?? 0) * 24 + (hours ?? 0)) * 3600 +
    (minutes ?? 0) * 60 +
    (secs ?? 0);
  if (!(waitSeconds > 0)) {
    return undefined;
  }
  const thirdParty =
    /third-party/i.test(message) || /^(claude|gpt)/i.test(model ?? "");
  const weekly = waitSeconds > FIVE_HOUR_MINUTES * 60;
  const id = `${thirdParty ? "3p" : "gemini"}-${weekly ? "weekly" : "5h"}`;
  return {
    captured_at: now,
    windows: {
      [id]: {
        used_percentage: 100,
        resets_at: now + waitSeconds,
        window_minutes: weekly ? WEEKLY_MINUTES : FIVE_HOUR_MINUTES,
        refused_at: now,
      },
    },
  };
}

/** Add a refusal to the recorded ones and drop those whose window has reset. */
export function mergeAgyRefusals(
  saved: Snapshot | undefined,
  refusal: Snapshot,
  now: number,
): Snapshot {
  const windows = Object.fromEntries(
    Object.entries(saved?.windows ?? {}).filter(
      ([, refused]) => (seconds(refused.resets_at) ?? 0) > now,
    ),
  );
  return { ...refusal, windows: { ...windows, ...refusal.windows } };
}

/**
 * Apply refusals to the meter: a refused window counts as fully used until
 * its reset, unless a measurement taken after the refusal shows a later window
 * in use. An untouched window proves nothing: until the first request the meter
 * reports 0% with a reset that moves along at capture time plus seven days.
 */
export function applyAgyRefusals(
  meter: Snapshot | undefined,
  refusal: Snapshot | undefined,
  now: number,
): Snapshot | undefined {
  if (!refusal?.windows) {
    return meter;
  }
  const windows = { ...meter?.windows };
  let changed = false;
  for (const [id, refused] of Object.entries(refusal.windows)) {
    const refusedReset = seconds(refused.resets_at);
    if (refusedReset === undefined || refusedReset <= now) {
      continue;
    }
    const measured = windows[id];
    const meterReset = seconds(measured?.resets_at);
    const refusedAt = refused.refused_at ?? snapshotTime(refusal);
    // Same window when the meter's reset is within an hour of the refusal's.
    if (
      measured &&
      measured.used_percentage > 0 &&
      meterReset !== undefined &&
      meterReset > refusedReset + 3600 &&
      snapshotTime(meter) > refusedAt
    ) {
      continue;
    }
    windows[id] = { ...refused, refused_at: refusedAt };
    changed = true;
  }
  return changed
    ? {
        ...meter,
        captured_at: meter?.captured_at ?? refusal.captured_at,
        windows,
      }
    : meter;
}

/** Tolerance when comparing a window's reset to capture time plus its length. */
const FRESH_WINDOW_TOLERANCE_SECONDS = 300;

/**
 * A snapshot that reports the weekly window as untouched (0% used, reset at
 * exactly capture time plus the window length) while an older snapshot still
 * has that window running (used, reset in the future, earlier than the fresh
 * one) is a fabricated empty window, not a reset. Codex rollouts and failed
 * reads produce these; trusting them hides an exhausted quota.
 */
export function contradictsRunningWindow(
  candidate: Snapshot,
  older: Snapshot,
  now: number,
): boolean {
  const fresh = candidate.rate_limits?.seven_day;
  const running = older.rate_limits?.seven_day;
  if (!fresh || !running || fresh.used_percentage >= 0.5) {
    return false;
  }
  const freshReset = seconds(fresh.resets_at);
  const runningReset = seconds(running.resets_at);
  if (freshReset === undefined || runningReset === undefined) {
    return false;
  }
  const capturedAt = snapshotTime(candidate);
  const looksFabricated =
    Math.abs(freshReset - (capturedAt + WEEKLY_MINUTES * 60)) <=
    FRESH_WINDOW_TOLERANCE_SECONDS;
  return (
    looksFabricated &&
    running.used_percentage > 0 &&
    runningReset > now &&
    runningReset < freshReset - 3600 &&
    snapshotTime(older) <= capturedAt
  );
}
