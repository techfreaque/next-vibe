import "server-only";

import { readFile as readTextFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  defaultSourcePacing,
  evaluateSubscription,
  type PacingOverride,
  type SourcePacing,
} from "../../usage-policy/pacing";
import {
  policyReadFailure,
  readAllSourcePolicies,
  type StoredSourcePolicy,
  withSourcePolicyLock,
} from "../../usage-policy/repository";
import { readWeeklySubscriptionValue } from "../../usage-policy/reservations";
import { resolveAgyBinary } from "../providers/antigravity/run";
import { readQuotaSnapshot, saveQuotaSnapshot } from "../runtime/journal";
import { stateDir } from "../runtime/paths";
import type { UsageRequest, UsageResponse } from "./definition";
import {
  probeAgyQuota,
  probeClaudeQuota,
  probeCodexQuota,
  type QuotaProbeFailure,
} from "./probes";
import {
  type ProviderPolicySummary,
  type QuotaProbeError,
  quotaProbeErrorSchema,
  QuotaProvider,
} from "./schema";
import {
  AGY_REFUSAL_QUOTA_KEY,
  applyAgyRefusals,
  asIso,
  contradictsRunningWindow,
  FIVE_HOUR_MINUTES,
  isStaleSnapshot,
  normalizeWindow,
  parseSnapshot,
  readCodexRollouts,
  type Snapshot,
  snapshotAgeHours,
  snapshotTime,
  WEEKLY_MINUTES,
} from "./snapshots";

const usageLogger = createEndpointLogger(false, defaultLocale);

function warnQuotaRead(provider: string, source: string, error: Error): void {
  usageLogger.warn("Coding agent quota read failed", {
    provider,
    source,
    message: parseError(error).message,
  });
}

async function readFile(
  file: string,
): Promise<ReturnType<typeof parseSnapshot>> {
  try {
    return parseSnapshot(await readTextFile(file, "utf8"));
  } catch {
    return undefined;
  }
}

type UsageEntry = UsageResponse["providers"][number];
const AGY_CACHE_KEY = "antigravity";
const pendingProbes = new Map<string, Promise<Snapshot | undefined>>();

function newest(
  ...snapshots: Array<Snapshot | undefined>
): Snapshot | undefined {
  return snapshots.reduce<Snapshot | undefined>(
    (latest, item) =>
      item && (!latest || snapshotTime(item) > snapshotTime(latest))
        ? item
        : latest,
    undefined,
  );
}

function cachedQuota(key: string): Snapshot | undefined {
  try {
    const raw = readQuotaSnapshot(stateDir(), key);
    return raw ? parseSnapshot(raw) : undefined;
  } catch {
    return undefined;
  }
}

function cacheQuota(key: string, snapshot: Snapshot): void {
  try {
    saveQuotaSnapshot(
      stateDir(),
      key,
      snapshotTime(snapshot),
      JSON.stringify(snapshot),
    );
  } catch {
    // The current read is still usable if the local cache cannot be written.
  }
}

const PROBE_ERROR_KEY_PREFIX = "probe-error:";

/** Remember why a live probe failed, so every reader (CLI, launch gate, widget) can show it. */
function recordProbeError(
  key: string,
  failure: QuotaProbeFailure,
  now: number,
): void {
  const error: QuotaProbeError = {
    reason: failure.probeFailure,
    commandCode: failure.commandCode ?? null,
    detail: failure.detail ?? null,
    at: new Date(now * 1000).toISOString(),
  };
  try {
    saveQuotaSnapshot(
      stateDir(),
      `${PROBE_ERROR_KEY_PREFIX}${key}`,
      now,
      JSON.stringify(error),
    );
  } catch (writeError) {
    warnQuotaRead(key, "probe-error-write", parseError(writeError));
  }
}

/** The last probe failure, only while it is newer than the last good measurement. */
function currentProbeError(
  key: string,
  snapshot: Snapshot | undefined,
): QuotaProbeError | null {
  try {
    const raw = readQuotaSnapshot(
      stateDir(),
      `${PROBE_ERROR_KEY_PREFIX}${key}`,
    );
    if (!raw) {
      return null;
    }
    const parsed = quotaProbeErrorSchema.safeParse(JSON.parse(raw));
    return parsed.success &&
      Date.parse(parsed.data.at) / 1000 > snapshotTime(snapshot)
      ? parsed.data
      : null;
  } catch {
    return null;
  }
}

/** One line for logs and refusal messages: reason, exit code and the CLI's own words. */
export function formatProbeError(error: QuotaProbeError): string {
  const code = error.commandCode === null ? "" : ` (${error.commandCode})`;
  return `${error.reason}${code}${error.detail ? `: ${error.detail}` : ""}`;
}

/**
 * Refresh only an old or missing snapshot, or any snapshot when `always` is
 * set (a probe that costs no inference). Preserve its timestamp if no current
 * measurement arrives.
 */
export async function refreshQuotaSnapshot(
  saved: Snapshot | undefined,
  now: number,
  probe: () => Promise<Snapshot | undefined>,
  always = false,
): Promise<Snapshot | undefined> {
  if (!always && !isStaleSnapshot(snapshotAgeHours(saved, now))) {
    return saved;
  }
  const live = await probe();
  return live && !isStaleSnapshot(snapshotAgeHours(live, now)) ? live : saved;
}

function refreshUsage(
  key: string,
  saved: Snapshot | undefined,
  signal: AbortSignal | undefined,
  probe: (signal: AbortSignal) => Promise<Snapshot | QuotaProbeFailure>,
  trigger: "explicit-refresh" | "missing-snapshot" = "explicit-refresh",
  always = false,
): Promise<Snapshot | undefined> {
  if (!signal || signal.aborted) {
    return Promise.resolve(saved);
  }
  const measure = (): Promise<Snapshot | undefined> => {
    const running = pendingProbes.get(key);
    if (running) {
      return running;
    }
    const startedAt = performance.now();
    const task = probe(signal)
      .then((result) => {
        const now = Date.now() / 1000;
        const live = "probeFailure" in result ? undefined : result;
        const liveAgeHours = snapshotAgeHours(live, now);
        if (live && !isStaleSnapshot(liveAgeHours)) {
          cacheQuota(key, live);
          return live;
        }
        const failure: QuotaProbeFailure =
          "probeFailure" in result
            ? result
            : {
                probeFailure: "report-unusable",
                detail: `report captured ${liveAgeHours?.toFixed(1) ?? "?"} h ago`,
              };
        recordProbeError(key, failure, now);
        if (!signal.aborted) {
          usageLogger.warn("Coding agent live quota read returned nothing", {
            provider: key,
            ...failure,
            refusalDetail: {
              trigger,
              elapsedMs: Math.round(performance.now() - startedAt),
              savedAgeHours: snapshotAgeHours(saved, now),
              liveAgeHours,
              outcome: live
                ? "stale-report"
                : (failure?.probeFailure ?? "no-report"),
            },
          });
        }
        return undefined;
      })
      .catch((error: Error) => {
        warnQuotaRead(key, "live-usage-read", error);
        recordProbeError(
          key,
          {
            probeFailure: "command-failed",
            detail: parseError(error).message,
          },
          Date.now() / 1000,
        );
        return undefined;
      })
      .finally(() => pendingProbes.delete(key));
    pendingProbes.set(key, task);
    return task;
  };
  return refreshQuotaSnapshot(saved, Date.now() / 1000, measure, always);
}

async function codexUsage(signal?: AbortSignal): Promise<Snapshot | undefined> {
  const home = homedir();
  const codexHome = process.env.CODEX_HOME || join(home, ".codex");
  const file =
    process.env.CODEX_USAGE_LIMITS_FILE ||
    join(home, ".claude", "codex-usage-limits.json");
  const [rollout, legacyCache] = await Promise.all([
    readCodexRollouts(codexHome).catch((error: Error) => {
      warnQuotaRead("codex", "rollout-read", error);
      return undefined;
    }),
    readFile(file),
  ]);
  const cached = cachedQuota(QuotaProvider.CODEX);
  const now = Date.now() / 1000;
  const candidates = [cached, rollout, legacyCache].filter(
    (item): item is Snapshot => item !== undefined,
  );
  // A successful explicit probe was already verified before it entered the
  // journal. Unverified rollouts can still contain fabricated empty windows.
  const trusted = candidates.filter((item) => {
    const contradicted =
      item !== cached &&
      candidates.some(
        (other) => other !== item && contradictsRunningWindow(item, other, now),
      );
    if (contradicted) {
      usageLogger.warn("Codex quota snapshot contradicts a running window", {
        provider: "codex",
        capturedAt: asIso(snapshotTime(item)),
      });
    }
    return !contradicted;
  });
  const saved = newest(...trusted);
  if (saved && saved !== cached) {
    cacheQuota(QuotaProvider.CODEX, saved);
  }
  return refreshUsage(QuotaProvider.CODEX, saved, signal, (probeSignal) =>
    probeCodexQuota(codexHome, probeSignal),
  );
}

async function agyUsage(
  signal?: AbortSignal,
  refresh: "live" | "stale" | false = false,
): Promise<Snapshot | undefined> {
  const file =
    process.env.AGY_USAGE_LIMITS_FILE ||
    join(homedir(), ".claude", "agy-usage-limits.json");
  const saved = newest(cachedQuota(AGY_CACHE_KEY), await readFile(file));
  const hasSavedWindows =
    saved?.windows && Object.keys(saved.windows).length > 0;
  const shouldProbe =
    signal &&
    (refresh ||
      (!hasSavedWindows &&
        (process.env.PCV_AGY_BIN || typeof resolveAgyBinary() === "string")));
  const snapshot = await refreshUsage(
    AGY_CACHE_KEY,
    saved,
    shouldProbe ? signal : undefined,
    probeAgyQuota,
    refresh ? "explicit-refresh" : "missing-snapshot",
    refresh === "live",
  );
  const refusal = cachedQuota(AGY_REFUSAL_QUOTA_KEY);
  return applyAgyRefusals(snapshot, refusal, Date.now() / 1000);
}

/**
 * Recommend the subscription with the most weekly quota remaining.
 * When entries carry evaluated `policy` state, subscriptions blocked by
 * autonomous pacing/reserve/override/exhaustion are excluded automatically.
 */
export function recommendProvider(
  providers: UsageResponse["providers"],
  now: number,
  options?: { ownerInteractive?: boolean },
): UsageResponse["recommend"] {
  const ownerInteractive = options?.ownerInteractive ?? false;
  let recommend: UsageResponse["recommend"] = null;
  let mostLeft = -1;
  for (const { provider, stale, weekly, policy } of providers) {
    if (stale) {
      continue;
    }
    if (policy) {
      const eligible = ownerInteractive
        ? policy.eligibleOwnerInteractive
        : policy.eligibleAutonomous;
      if (!eligible) {
        continue;
      }
    }
    if (
      weekly &&
      weekly.usedPercent < 100 &&
      (!weekly.resetsAt || Date.parse(weekly.resetsAt) > now * 1000)
    ) {
      const left = 100 - weekly.usedPercent;
      if (left > mostLeft) {
        mostLeft = left;
        recommend = provider;
      }
    }
  }
  return recommend;
}

/** Where each provider's windows live inside its saved snapshot. */
const WINDOW_KEYS: Record<
  (typeof QuotaProvider)[keyof typeof QuotaProvider],
  { weekly: string; fiveHour: string }
> = {
  [QuotaProvider.CLAUDE_CODE]: { weekly: "seven_day", fiveHour: "five_hour" },
  [QuotaProvider.CODEX]: { weekly: "seven_day", fiveHour: "five_hour" },
  [QuotaProvider.ANTIGRAVITY_GOOGLE]: {
    weekly: "gemini-weekly",
    fiveHour: "gemini-5h",
  },
  [QuotaProvider.ANTIGRAVITY_CLAUDE]: {
    weekly: "3p-weekly",
    fiveHour: "3p-5h",
  },
};

export function currentQuotaWindows(
  entry: Pick<UsageEntry, "weekly" | "fiveHour" | "stale">,
): Pick<UsageEntry, "weekly" | "fiveHour"> {
  return entry.stale
    ? { weekly: null, fiveHour: null }
    : { weekly: entry.weekly, fiveHour: entry.fiveHour };
}

export function evaluateProviderPolicySummary(
  entry: Pick<UsageEntry, "weekly" | "fiveHour" | "stale">,
  pacing: SourcePacing,
  override: PacingOverride | null,
  nowMs: number,
  weeklyUsedUsd?: number | null,
): ProviderPolicySummary {
  const windows = currentQuotaWindows(entry);
  const autonomous = evaluateSubscription(
    windows,
    pacing,
    override,
    nowMs,
    false,
  );
  const owner = evaluateSubscription(windows, pacing, override, nowMs, true);
  const budgetReason =
    pacing.weeklyBudgetUsd === null
      ? null
      : weeklyUsedUsd === null || weeklyUsedUsd === undefined
        ? "unknown"
        : weeklyUsedUsd >= pacing.weeklyBudgetUsd
          ? "source_weekly_budget"
          : null;
  const reason = autonomous.reason ?? budgetReason;
  return {
    enabled: pacing.enabled,
    reservePercent: pacing.reservePercent,
    effectiveReservePercent: autonomous.reservePercent,
    resetDayReservePercent: pacing.resetDayReservePercent,
    burnHours: pacing.burnHours,
    timezone: pacing.timezone,
    maxValuePerRunUsd: pacing.maxValuePerRunUsd,
    weeklyBudgetUsd: pacing.weeklyBudgetUsd,
    override: autonomous.override,
    reason,
    eligibleAutonomous: reason === null,
    eligibleOwnerInteractive:
      !entry.stale && owner.reason === null && budgetReason === null,
    weeklyCeilingPercent: autonomous.weekly?.autonomousCeilingPercent ?? null,
    fiveHourCeilingPercent:
      autonomous.fiveHour?.autonomousCeilingPercent ?? null,
  };
}

export function attachPoliciesToUsageEntries(
  entries: UsageResponse["providers"],
  policies: ReadonlyMap<
    string,
    Pick<StoredSourcePolicy, "pacing" | "override">
  >,
  nowMs: number,
  weeklySpendBySource?: Readonly<Record<string, number | undefined>>,
): UsageResponse["providers"] {
  return entries.map((entry) => {
    const stored = policies.get(entry.provider);
    const pacing = stored?.pacing ?? defaultSourcePacing;
    const override = stored?.override ?? null;
    const policy = evaluateProviderPolicySummary(
      entry,
      pacing,
      override,
      nowMs,
      weeklySpendBySource?.[entry.provider] ?? null,
    );
    return {
      ...entry,
      policy,
    };
  });
}

/** Journal key of each provider's snapshot and probe error (both agy quotas come from one probe). */
function probeKey(
  provider: (typeof QuotaProvider)[keyof typeof QuotaProvider],
): string {
  return provider === QuotaProvider.ANTIGRAVITY_GOOGLE ||
    provider === QuotaProvider.ANTIGRAVITY_CLAUDE
    ? AGY_CACHE_KEY
    : provider;
}

function providerEntry(
  provider: (typeof QuotaProvider)[keyof typeof QuotaProvider],
  snapshot: Snapshot | undefined,
  now: number,
): UsageResponse["providers"][number] {
  const keys = WINDOW_KEYS[provider];
  // Claude Code and Codex save `rate_limits`, agy saves `windows`.
  const windows = snapshot?.rate_limits ?? snapshot?.windows;
  const meterAgeHours = snapshotAgeHours(snapshot, now);
  const meterStale = isStaleSnapshot(meterAgeHours);
  const weekly = windows?.[keys.weekly];
  const fiveHour = windows?.[keys.fiveHour];
  // A refusal stays true until its reset, however old the meter reading is.
  const refusedAt = Math.max(
    weekly?.refused_at ?? 0,
    fiveHour?.refused_at ?? 0,
  );
  const refusalHolds = meterStale && refusedAt > 0;
  const usable = (quota: typeof weekly): typeof weekly =>
    refusalHolds && !quota?.refused_at ? undefined : quota;
  return {
    provider,
    capturedAt: asIso(refusalHolds ? refusedAt : snapshotTime(snapshot)),
    snapshotAgeHours: refusalHolds
      ? Math.max(0, (now - refusedAt) / 3600)
      : meterAgeHours,
    stale: meterStale && !refusalHolds,
    weekly: normalizeWindow(usable(weekly), WEEKLY_MINUTES, now),
    fiveHour: normalizeWindow(usable(fiveHour), FIVE_HOUR_MINUTES, now),
    probeError: currentProbeError(probeKey(provider), snapshot),
  };
}

async function claudeUsage(
  signal?: AbortSignal,
): Promise<Snapshot | undefined> {
  const saved = newest(
    cachedQuota(QuotaProvider.CLAUDE_CODE),
    await readFile(join(homedir(), ".claude", "usage-limits.json")),
  );
  return refreshUsage(
    QuotaProvider.CLAUDE_CODE,
    saved,
    signal,
    probeClaudeQuota,
  );
}

/** Read the last measurement for metering without launching any provider. */
export async function readSavedQuota(
  provider: (typeof QuotaProvider)[keyof typeof QuotaProvider],
): Promise<UsageEntry> {
  const snapshot =
    provider === QuotaProvider.CLAUDE_CODE
      ? await claudeUsage()
      : provider === QuotaProvider.CODEX
        ? await codexUsage()
        : await agyUsage();
  return providerEntry(provider, snapshot, Date.now() / 1000);
}

/**
 * The measurement a launch decision needs: the saved snapshot while it is
 * current, otherwise a live probe first. A failed probe leaves the entry stale
 * and carries the probe's reason in `probeError`.
 */
export async function readCurrentQuota(
  provider: (typeof QuotaProvider)[keyof typeof QuotaProvider],
  signal: AbortSignal,
): Promise<UsageEntry> {
  const snapshot =
    provider === QuotaProvider.CLAUDE_CODE
      ? await claudeUsage(signal)
      : provider === QuotaProvider.CODEX
        ? await codexUsage(signal)
        : await agyUsage(signal, "stale");
  return providerEntry(provider, snapshot, Date.now() / 1000);
}

export async function getCodingAgentUsage(
  data: UsageRequest,
  signal: AbortSignal,
): Promise<ResponseType<UsageResponse>> {
  const result = await getCodingAgentUsageWithPacing(
    data,
    signal,
    undefined,
    "live",
  );
  return result.success ? success(result.data.usage) : result;
}

/** Use one spend observation for the CLI recommendation and native auto-model routing. */
export async function getCodingAgentUsageWithPacing(
  data: UsageRequest,
  signal: AbortSignal,
  installed?: ReadonlySet<UsageEntry["provider"]>,
  /** `live` re-measures Antigravity on every refresh; model routing in a chat turn reuses a current reading. */
  agyRefresh: "live" | "stale" = "stale",
): Promise<
  ResponseType<{
    usage: UsageResponse;
    weeklySpendBySource: Partial<Record<UsageEntry["provider"], number>>;
  }>
> {
  const refreshSignal = data.refresh ? signal : undefined;
  const canProbeAgy =
    !installed ||
    installed.has(QuotaProvider.ANTIGRAVITY_GOOGLE) ||
    installed.has(QuotaProvider.ANTIGRAVITY_CLAUDE);
  const [claude, codex, agy, policies] = await Promise.all([
    claudeUsage(
      installed?.has(QuotaProvider.CLAUDE_CODE) === false
        ? undefined
        : refreshSignal,
    ),
    codexUsage(
      installed?.has(QuotaProvider.CODEX) === false ? undefined : refreshSignal,
    ),
    // `/usage` costs no inference, and a week's quota can go within minutes:
    // an hour-old measurement said 0% while every turn was refused (2026-12-26).
    agyUsage(
      canProbeAgy ? signal : undefined,
      data.refresh ? agyRefresh : false,
    ),
    readAllSourcePolicies(Date.now()),
  ]);
  const nowMs = Date.now();
  const now = nowMs / 1000;
  if (!policies.success) {
    return policies;
  }
  const rawProviders: UsageResponse["providers"] = [
    providerEntry(QuotaProvider.CLAUDE_CODE, claude, now),
    providerEntry(QuotaProvider.CODEX, codex, now),
    providerEntry(QuotaProvider.ANTIGRAVITY_GOOGLE, agy, now),
    providerEntry(QuotaProvider.ANTIGRAVITY_CLAUDE, agy, now),
  ].map((entry) => ({ ...entry, ...currentQuotaWindows(entry) }));
  const weeklySpendBySource: Partial<Record<UsageEntry["provider"], number>> =
    {};
  for (const entry of rawProviders) {
    const policy = policies.data.get(entry.provider);
    if (!policy || policy.pacing.weeklyBudgetUsd === null) {
      continue;
    }
    try {
      const spend = await withSourcePolicyLock(entry.provider, (tx) =>
        readWeeklySubscriptionValue(
          {
            source: entry.provider,
            resetsAt: entry.weekly?.resetsAt ?? null,
            nowMs: Date.now(),
          },
          tx,
          defaultLocale,
        ),
      );
      if (spend.success) {
        weeklySpendBySource[entry.provider] = spend.data;
      }
    } catch (error) {
      return policyReadFailure(defaultLocale, parseError(error));
    }
  }
  const providers = attachPoliciesToUsageEntries(
    rawProviders,
    policies.data,
    nowMs,
    weeklySpendBySource,
  );
  return success({
    usage: {
      providers,
      recommend: recommendProvider(providers, now, { ownerInteractive: false }),
      recommendOwnerInteractive: recommendProvider(providers, now, {
        ownerInteractive: true,
      }),
      evaluatedAt: new Date(nowMs).toISOString(),
    },
    weeklySpendBySource,
  });
}
