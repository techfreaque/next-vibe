import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import { getProviderUsage } from "../../ai-providers/usage/repository";
import { entryPacing } from "../../ai-stream/providers/native-agent/quota/repository";
import type { SourcePolicyEntry } from "../fields";
import {
  evaluateSubscription,
  isSubscriptionPolicySource,
  ownerReservePercent,
} from "../pacing";
import {
  listUserSourceGrants,
  readAllSourcePolicies,
  saveSourcePolicy,
} from "../repository";
import type {
  UsagePolicySettingsGetRequest,
  UsagePolicySettingsGetResponse,
  UsagePolicySettingsPutRequest,
  UsagePolicySettingsPutResponse,
} from "./definition";

export async function getUsagePolicySettings(
  data: UsagePolicySettingsGetRequest,
  signal: AbortSignal,
  locale: CountryLanguage,
): Promise<ResponseType<UsagePolicySettingsGetResponse>> {
  const nowMs = Date.now();
  const [usageResult, storedPolicies, grantsResult] = await Promise.all([
    getProviderUsage({ refresh: data.refresh ?? false }, signal),
    readAllSourcePolicies(nowMs, locale),
    listUserSourceGrants({}, locale),
  ]);
  if (!usageResult.success) {
    return usageResult;
  }
  if (!storedPolicies.success) {
    return storedPolicies;
  }
  if (!grantsResult.success) {
    return grantsResult;
  }
  const usageByProvider = new Map(
    usageResult.data.providers.map((entry) => [entry.provider, entry]),
  );

  const policies: SourcePolicyEntry[] = [];
  for (const [source, stored] of storedPolicies.data.entries()) {
    const isSubscription = isSubscriptionPolicySource(source);
    const usage = isSubscription ? usageByProvider.get(source) : undefined;
    const windows = {
      weekly: usage?.weekly
        ? {
            usedPercent: usage.weekly.usedPercent,
            resetsAt: usage.weekly.resetsAt,
          }
        : null,
      fiveHour: usage?.fiveHour
        ? {
            usedPercent: usage.fiveHour.usedPercent,
            resetsAt: usage.fiveHour.resetsAt,
          }
        : null,
    };
    const pacing = usage ? entryPacing(usage, stored.pacing) : stored.pacing;
    const autonomousPace = isSubscription
      ? evaluateSubscription(windows, pacing, stored.override, nowMs, false)
      : null;
    const ownerPace = isSubscription
      ? evaluateSubscription(windows, pacing, stored.override, nowMs, true)
      : null;
    const reason = isSubscription
      ? (autonomousPace?.reason ?? null)
      : stored.override?.mode === "pause"
        ? "paused"
        : null;
    const ownerReason = isSubscription
      ? (ownerPace?.reason ?? null)
      : stored.override?.mode === "pause"
        ? "paused"
        : null;

    policies.push({
      source,
      isSubscription,
      pacing: stored.pacing,
      override: stored.override,
      effectiveReservePercent:
        autonomousPace?.reservePercent ?? ownerReservePercent(stored.pacing),
      reason,
      eligibleAutonomous: reason === null,
      eligibleOwnerInteractive: ownerReason === null,
      capturedAt: usage?.capturedAt ?? null,
      weekly: autonomousPace?.weekly ?? null,
      fiveHour: autonomousPace?.fiveHour ?? null,
      updatedAt: stored.updatedAt,
    });
  }

  return success({
    policies,
    grants: grantsResult.data,
    recommend: usageResult.data.recommend,
    recommendOwnerInteractive:
      usageResult.data.recommendOwnerInteractive ?? null,
    evaluatedAt: new Date(nowMs).toISOString(),
  });
}

export async function updateUsagePolicySettings(
  data: UsagePolicySettingsPutRequest,
  locale: CountryLanguage,
): Promise<ResponseType<UsagePolicySettingsPutResponse>> {
  const saved = await saveSourcePolicy(
    {
      source: data.source,
      enabled: data.enabled,
      reservePercent: data.reservePercent,
      resetDayReservePercent: data.resetDayReservePercent,
      burnHours: data.burnHours,
      timezone: data.timezone,
      maxValuePerRunUsd: data.maxValuePerRunUsd,
      weeklyBudgetUsd: data.weeklyBudgetUsd,
    },
    locale,
  );
  if (!saved.success) {
    return saved;
  }
  return success({
    savedSource: saved.data.source,
    pacing: saved.data.pacing,
    override: saved.data.override,
    updatedAt: saved.data.updatedAt,
  });
}
