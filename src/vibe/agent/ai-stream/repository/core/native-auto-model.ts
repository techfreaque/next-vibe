import "server-only";

import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import { resolveAgyBinary } from "../../../coding-agent/providers/antigravity/run";
import { resolveClaudeExecutable } from "../../../coding-agent/providers/claude-code/repository";
import { resolveCodexBinary } from "../../../coding-agent/providers/codex/process";
import type { UsageResponse } from "../../../coding-agent/usage/definition";
import {
  currentQuotaWindows,
  entryPacing,
  evaluateProviderPolicySummary,
  getCodingAgentUsageWithPacing,
  recommendProvider,
} from "../../../coding-agent/usage/repository";
import { QuotaProvider } from "../../../coding-agent/usage/schema";
import {
  formatNoEligibleRouteMessage,
  type NoEligibleCandidateSummary,
} from "../../../usage-policy/messages";
import {
  defaultSourcePacing,
  evaluateSubscription,
  type PacingOverride,
  type PolicyDenialReason,
  type SourcePacing,
} from "../../../usage-policy/pacing";
import type { StoredSourcePolicy } from "../../../usage-policy/repository";
import { ChatModelId } from "../../models";

type Subscription = UsageResponse["providers"][number]["provider"];

const modelBySubscription = {
  [QuotaProvider.CLAUDE_CODE]: ChatModelId.NATIVE_CLAUDE_HAIKU,
  [QuotaProvider.CODEX]: ChatModelId.NATIVE_CODEX_SOL,
  [QuotaProvider.ANTIGRAVITY_GOOGLE]: ChatModelId.NATIVE_AGY_HYDROGEN,
  [QuotaProvider.ANTIGRAVITY_CLAUDE]: ChatModelId.NATIVE_AGY_CLAUDE_SONNET,
} satisfies Record<Subscription, ChatModelId>;

export interface SelectAutoNativeModelOptions {
  /** Direct owner interactive calls may use the configured reserve; defaults to false (autonomous). */
  ownerInteractive?: boolean;
  /** Explicit persisted policies by source; falls back to entry.policy or defaultSourcePacing. */
  policies?: ReadonlyMap<
    string,
    Pick<StoredSourcePolicy, "pacing" | "override">
  >;
  /** Optional observed weekly USD spend per source (from metering). */
  weeklySpendBySource?: Readonly<Record<string, number | undefined>>;
}

export interface AutoNativeCandidateEvaluation {
  provider: Subscription;
  installed: boolean;
  eligible: boolean;
  reason: PolicyDenialReason | null;
  usedPercent: number | null;
  targetPercent: number | null;
  reservePercent: number;
  override: PacingOverride | null;
  resetsAt: string | null;
}

export interface AutoNativeSelectionResult {
  selectedModel: ChatModelId | null;
  selectedProvider: Subscription | null;
  ownerInteractive: boolean;
  candidates: AutoNativeCandidateEvaluation[];
}

function resolveEntryPolicy(
  entry: UsageResponse["providers"][number],
  options: SelectAutoNativeModelOptions | undefined,
): {
  pacing: SourcePacing;
  override: PacingOverride | null;
  weeklyUsedUsd: number | null;
} {
  const fromMap = options?.policies?.get(entry.provider);
  const weeklyUsedUsd = options?.weeklySpendBySource?.[entry.provider] ?? null;
  if (fromMap) {
    return {
      pacing: entryPacing(entry, fromMap.pacing),
      override: fromMap.override,
      weeklyUsedUsd,
    };
  }
  if (entry.policy) {
    return {
      pacing: {
        enabled: entry.policy.enabled,
        reservePercent: entry.policy.reservePercent,
        resetDayReservePercent: entry.policy.resetDayReservePercent,
        burnHours: entry.policy.burnHours,
        timezone: entry.policy.timezone,
        maxValuePerRunUsd: entry.policy.maxValuePerRunUsd,
        weeklyBudgetUsd: entry.policy.weeklyBudgetUsd,
      },
      override: entry.policy.override,
      weeklyUsedUsd,
    };
  }
  return {
    pacing: defaultSourcePacing,
    override: null,
    weeklyUsedUsd,
  };
}

/**
 * Evaluate every subscription against installed binaries and shared pacing
 * policy, returning the selected model plus per-candidate denial diagnostics.
 */
export function evaluateAutoNativeSelection(
  subscriptions: UsageResponse["providers"],
  installed: ReadonlySet<Subscription>,
  nowMs: number,
  options?: SelectAutoNativeModelOptions,
): AutoNativeSelectionResult {
  const ownerInteractive = options?.ownerInteractive ?? false;
  const candidates: AutoNativeCandidateEvaluation[] = [];
  const eligibleEntries: UsageResponse["providers"] = [];

  for (const entry of subscriptions) {
    const isInstalled = installed.has(entry.provider);
    const { pacing, override, weeklyUsedUsd } = resolveEntryPolicy(
      entry,
      options,
    );
    const summary = evaluateProviderPolicySummary(
      entry,
      pacing,
      override,
      nowMs,
      weeklyUsedUsd,
    );
    const windows = currentQuotaWindows(entry);
    const pace = evaluateSubscription(
      windows,
      pacing,
      override,
      nowMs,
      ownerInteractive,
    );
    const hasFreshWeekly =
      windows.weekly !== null &&
      windows.weekly.resetsAt !== null &&
      Date.parse(windows.weekly.resetsAt) > nowMs;
    const ownerBlockedReason: PolicyDenialReason | null =
      summary.override?.mode === "pause"
        ? "paused"
        : entry.stale
          ? "unknown"
          : !summary.eligibleOwnerInteractive
            ? (pace.reason ??
              (pacing.weeklyBudgetUsd !== null &&
              weeklyUsedUsd !== null &&
              weeklyUsedUsd >= pacing.weeklyBudgetUsd
                ? "source_weekly_budget"
                : "unknown"))
            : !hasFreshWeekly
              ? "unknown"
              : null;
    const reason: PolicyDenialReason | null = ownerInteractive
      ? ownerBlockedReason
      : summary.reason;
    const eligible = isInstalled && reason === null && hasFreshWeekly;
    const reportedWindow =
      pace.fiveHour?.reason !== null && pace.fiveHour !== null
        ? pace.fiveHour
        : pace.weekly;

    candidates.push({
      provider: entry.provider,
      installed: isInstalled,
      eligible,
      reason,
      usedPercent:
        reportedWindow?.usedPercent ?? windows.weekly?.usedPercent ?? null,
      targetPercent:
        reportedWindow?.targetPercent ?? windows.weekly?.targetPercent ?? null,
      reservePercent: summary.effectiveReservePercent,
      override: summary.override,
      resetsAt: reportedWindow?.resetsAt ?? windows.weekly?.resetsAt ?? null,
    });

    if (eligible) {
      eligibleEntries.push({
        ...entry,
        policy: summary,
      });
    }
  }

  const selectedProvider = recommendProvider(eligibleEntries, nowMs / 1000, {
    ownerInteractive,
  });
  return {
    selectedModel: selectedProvider
      ? modelBySubscription[selectedProvider]
      : null,
    selectedProvider,
    ownerInteractive,
    candidates,
  };
}

export function selectAutoNativeModel(
  subscriptions: UsageResponse["providers"],
  installed: ReadonlySet<Subscription>,
  nowMs: number,
  options?: SelectAutoNativeModelOptions,
): ChatModelId | null {
  return evaluateAutoNativeSelection(subscriptions, installed, nowMs, options)
    .selectedModel;
}

/**
 * Format a localized discriminatory error message when no installed native
 * subscription is eligible (includes used %, target %, reserve %, override/expiry).
 */
export function formatNoEligibleNativeModelMessage(
  result: Pick<AutoNativeSelectionResult, "candidates">,
  locale: CountryLanguage = defaultLocale,
): TranslatedKeyType {
  const summaries: NoEligibleCandidateSummary[] = result.candidates.map(
    (candidate) => ({
      source: candidate.provider,
      installed: candidate.installed,
      reason: candidate.reason,
      usedPercent: candidate.usedPercent,
      targetPercent: candidate.targetPercent,
      reservePercent: candidate.reservePercent,
      override: candidate.override,
    }),
  );
  return formatNoEligibleRouteMessage(summaries, locale);
}

export interface ResolveAutoNativeModelOptions {
  /** Direct owner interactive calls may use the configured reserve; defaults to false (autonomous). */
  ownerInteractive?: boolean;
  /** Optional observed weekly USD spend per source (from metering). */
  weeklySpendBySource?: Readonly<Record<string, number | undefined>>;
  /** Optional timestamp override for deterministic tests. */
  nowMs?: number;
}

function detectInstalledSubscriptions(): Set<Subscription> {
  const installed = new Set<Subscription>();
  if (resolveClaudeExecutable()) {
    installed.add(QuotaProvider.CLAUDE_CODE);
  }
  if (typeof resolveCodexBinary(process.env) === "string") {
    installed.add(QuotaProvider.CODEX);
  }
  if (typeof resolveAgyBinary() === "string") {
    installed.add(QuotaProvider.ANTIGRAVITY_GOOGLE);
    installed.add(QuotaProvider.ANTIGRAVITY_CLAUDE);
  }
  return installed;
}

/**
 * Resolve the best eligible native model along with full per-provider pacing
 * diagnostics for discriminatory error messages when none is eligible.
 */
export async function resolveAutoNativeModelDetailed(
  signal: AbortSignal,
  options?: ResolveAutoNativeModelOptions,
): Promise<ResponseType<AutoNativeSelectionResult>> {
  const installed = detectInstalledSubscriptions();
  const usage = await getCodingAgentUsageWithPacing(
    { refresh: true },
    signal,
    installed,
  );
  if (!usage.success) {
    return usage;
  }
  const nowMs = options?.nowMs ?? Date.now();
  return success(
    evaluateAutoNativeSelection(usage.data.usage.providers, installed, nowMs, {
      ownerInteractive: options?.ownerInteractive ?? false,
      weeklySpendBySource: {
        ...usage.data.weeklySpendBySource,
        ...options?.weeklySpendBySource,
      },
    }),
  );
}

export async function resolveAutoNativeModel(
  signal: AbortSignal,
  options?: ResolveAutoNativeModelOptions,
): Promise<ResponseType<ChatModelId | null>> {
  const detailed = await resolveAutoNativeModelDetailed(signal, options);
  if (!detailed.success) {
    return detailed;
  }
  return success(detailed.data.selectedModel);
}
