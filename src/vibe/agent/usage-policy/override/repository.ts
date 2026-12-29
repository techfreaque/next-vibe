import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import { readSavedQuota } from "../../ai-stream/providers/native-agent/quota/repository";
import { isSubscriptionPolicySource } from "../pacing";
import { applySourceOverride } from "../repository";
import type {
  UsagePolicyOverrideRequest,
  UsagePolicyOverrideResponse,
} from "./definition";

export async function setUsagePolicyOverride(
  data: UsagePolicyOverrideRequest,
  locale: CountryLanguage,
  nowMs: number = Date.now(),
): Promise<ResponseType<UsagePolicyOverrideResponse>> {
  let resetsAt: string | null = null;
  if (isSubscriptionPolicySource(data.source) && data.mode !== "clear") {
    const quota = await readSavedQuota(data.source);
    resetsAt = quota.weekly?.resetsAt ?? null;
  }
  const saved = await applySourceOverride(
    {
      source: data.source,
      mode: data.mode,
      resetsAt,
    },
    locale,
    nowMs,
  );
  if (!saved.success) {
    return saved;
  }
  return success({
    appliedSource: saved.data.source,
    override: saved.data.override,
    timezone: saved.data.pacing.timezone,
  });
}
