/**
 * Quota and usage-policy admission for concrete native agent turns.
 * Reads the shared persisted policy state (pacing, reserve, overrides,
 * monetary/value budgets, and per-user grants) alongside saved provider
 * snapshots before any credit hold or CLI launch.
 */

import "server-only";

import type { DefaultFolderId } from "next-vibe/core/execution-context";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import {
  chooseClaudeAccount,
  claudeAccountPacing,
  currentQuotaWindows,
  formatProbeError,
  readClaudeAccounts,
  readCurrentQuota,
  readSavedQuota,
} from "../../../coding-agent/usage/repository";
import { QuotaProvider } from "../../../coding-agent/usage/schema";
import {
  classifyRequestActor,
  type PolicyExecutionContextSlice,
} from "../../../usage-policy/classification";
import { formatAdmissionBlockMessage } from "../../../usage-policy/messages";
import {
  evaluateSourceAdmission,
  type MeasuredWindow,
  type PacingOverride,
  type PolicyDenialReason,
  type SourceBudgetObservation,
  type SourcePacing,
  type UserSourceGrantRecord,
  type WindowKind,
} from "../../../usage-policy/pacing";
import {
  policyReadFailure,
  readSourcePolicy,
  readUserSourceGrant,
  withSourcePolicyLock,
} from "../../../usage-policy/repository";
import {
  type PacingRunKey,
  readWeeklySubscriptionValue,
  recordPacingReservation,
} from "../../../usage-policy/reservations";
import { warmClaudeAccount } from "../../providers/native-agent/warm-claude-account";

type QuotaProviderValue = (typeof QuotaProvider)[keyof typeof QuotaProvider];

/** A used-up quota window that blocks the turn (legacy fail-fast shape). */
export interface NativeQuotaExhausted {
  provider: QuotaProviderValue;
  window: "weekly" | "fiveHour";
  /** ISO time the window resets. */
  resetsAt: string;
}

/** Detailed policy/quota admission refusal for concrete native model turns. */
export interface NativeQuotaBlock {
  provider: QuotaProviderValue;
  window: WindowKind | null;
  reason: PolicyDenialReason;
  usedPercent: number | null;
  targetPercent: number | null;
  reservePercent: number;
  autonomousCeilingPercent: number | null;
  resetsAt: string | null;
  paceCatchesUpAt: string | null;
  override: PacingOverride | null;
  weeklyUsedUsd: number | null;
  weeklyBudgetUsd: number | null;
  estimatedRunValueUsd: number | null;
  maxValuePerRunUsd: number | null;
  userWeeklyValueUsd: number | null;
  grantWeeklyValueBudgetUsd: number | null;
  /** Why the live quota probe failed, when an unknown quota is the reason. */
  probeError?: string | null;
}

export function isNativePermissionDenial(reason: PolicyDenialReason): boolean {
  return (
    reason === "grant_required" ||
    reason === "grant_denied" ||
    reason === "raw_host_tools_forbidden"
  );
}

/**
 * The subscription quota a native model spends, from its providerModel
 * (`<cli>:<model>`). Antigravity serves Gemini and third-party Claude models
 * from separate quotas. null = not a native CLI we track.
 */
export function nativeQuotaProvider(
  providerModel: string,
): QuotaProviderValue | null {
  const separator = providerModel.indexOf(":");
  const cli =
    separator > 0
      ? providerModel.slice(0, separator)
      : providerModel.startsWith("claude-")
        ? "claude"
        : "";
  const model = providerModel.slice(separator + 1).toLowerCase();
  switch (cli) {
    case "claude":
      return QuotaProvider.CLAUDE_CODE;
    case "codex":
      return QuotaProvider.CODEX;
    case "agy":
    case "antigravity":
      return model.includes("claude")
        ? QuotaProvider.ANTIGRAVITY_CLAUDE
        : QuotaProvider.ANTIGRAVITY_GOOGLE;
    default:
      return null;
  }
}

/**
 * The first window at 100% whose reset is still ahead. A window without a
 * known reset, or one that already reset, never blocks (the snapshot may be
 * from the previous window).
 */
export function exhaustedWindow(
  provider: QuotaProviderValue,
  windows: {
    weekly: { usedPercent: number; resetsAt: string | null } | null;
    fiveHour: { usedPercent: number; resetsAt: string | null } | null;
  },
  nowMs: number,
): NativeQuotaExhausted | null {
  for (const window of ["fiveHour", "weekly"] as const) {
    const quota = windows[window];
    if (
      quota &&
      quota.usedPercent >= 100 &&
      quota.resetsAt !== null &&
      Date.parse(quota.resetsAt) > nowMs
    ) {
      return { provider, window, resetsAt: quota.resetsAt };
    }
  }
  return null;
}

export interface EvaluateNativeAdmissionParams {
  provider: QuotaProviderValue;
  windows: {
    weekly: MeasuredWindow | null;
    fiveHour: MeasuredWindow | null;
  };
  policy: SourcePacing;
  override: PacingOverride | null;
  isAdmin: boolean;
  ownerInteractive: boolean;
  requestsRawHostTools?: boolean;
  grant?: Pick<
    UserSourceGrantRecord,
    "allowed" | "weeklyValueBudgetUsd"
  > | null;
  budget?: SourceBudgetObservation | null;
  nowMs: number;
}

/**
 * Pure policy-aware admission check for one concrete native subscription.
 */
export function evaluateNativeQuotaAdmission(
  params: EvaluateNativeAdmissionParams,
): NativeQuotaBlock | null {
  const result = evaluateSourceAdmission({
    source: params.provider,
    isSubscription: true,
    isAdmin: params.isAdmin,
    ownerInteractive: params.ownerInteractive,
    requestsRawHostTools: params.requestsRawHostTools ?? false,
    grant: params.grant ?? null,
    windows: params.windows,
    policy: params.policy,
    override: params.override,
    nowMs: params.nowMs,
    budget: params.budget ?? null,
  });
  if (result.allowed || result.reason === null) {
    return null;
  }
  const activeWindow =
    result.blockingWindow === "fiveHour"
      ? (result.pace?.fiveHour ?? null)
      : (result.pace?.weekly ?? result.pace?.fiveHour ?? null);
  return {
    provider: params.provider,
    window: result.blockingWindow,
    reason: result.reason,
    usedPercent: activeWindow?.usedPercent ?? null,
    targetPercent: activeWindow?.targetPercent ?? null,
    reservePercent: result.effectiveReservePercent,
    autonomousCeilingPercent: activeWindow?.autonomousCeilingPercent ?? null,
    resetsAt: activeWindow?.resetsAt ?? null,
    paceCatchesUpAt: activeWindow?.paceCatchesUpAt ?? null,
    override: result.override,
    weeklyUsedUsd: params.budget?.sourceWeeklyUsedUsd ?? null,
    weeklyBudgetUsd: params.policy.weeklyBudgetUsd,
    estimatedRunValueUsd: params.budget?.estimatedRunValueUsd ?? null,
    maxValuePerRunUsd: params.policy.maxValuePerRunUsd,
    userWeeklyValueUsd: params.budget?.userWeeklyValueUsd ?? null,
    grantWeeklyValueBudgetUsd: params.grant?.weeklyValueBudgetUsd ?? null,
  };
}

export interface CheckNativeAdmissionParams {
  providerModel: string;
  user?: JwtPayloadType | null;
  rootFolderId?: DefaultFolderId | null;
  toolExecutionContext?: Partial<PolicyExecutionContextSlice> | null;
  isAdmin?: boolean;
  ownerInteractive?: boolean;
  requestsRawHostTools?: boolean;
  budget?: SourceBudgetObservation | null;
  nowMs?: number;
  locale?: CountryLanguage;
  /** Omit for a preview. Starting a turn requires the owning stream's identity. */
  run?: Pick<PacingRunKey, "runId" | "threadId">;
  /**
   * Starting a turn: a stale quota snapshot is re-measured first (aborted with
   * the turn). Omit for a preview, which reads the saved snapshot only.
   */
  signal?: AbortSignal;
}

export interface NativeAdmissionDecision {
  block: NativeQuotaBlock | null;
  /**
   * Trusted per-run USD list-value cap to attach to `toolExecutionContext.nativeMaxValueUsd`
   * before `reserveNativeRun`. Null when uncapped.
   */
  maxValueUsd: number | null;
  reservation: PacingRunKey | null;
  /** The Claude sign-in this turn runs on, when Claude serves it. */
  claudeAccount?: string;
}

function minPositiveCap(
  caps: ReadonlyArray<number | null | undefined>,
): number | null {
  let smallest: number | null = null;
  for (const cap of caps) {
    if (cap !== null && cap !== undefined && Number.isFinite(cap)) {
      smallest = smallest === null ? cap : Math.min(smallest, cap);
    }
  }
  return smallest;
}

/**
 * Evaluate persisted usage-policy state, per-user grants, monetary budgets,
 * and saved provider quota, returning both any refusal block and the trusted
 * per-run USD list-value cap for `toolExecutionContext.nativeMaxValueUsd`.
 */
export async function checkNativeAdmissionDecision(
  params: CheckNativeAdmissionParams,
  database: typeof db = db,
): Promise<ResponseType<NativeAdmissionDecision>> {
  const provider = nativeQuotaProvider(params.providerModel);
  if (!provider) {
    return success({ block: null, maxValueUsd: null, reservation: null });
  }
  const locale = params.locale ?? defaultLocale;
  const actor = classifyRequestActor({
    user: params.user,
    rootFolderId: params.rootFolderId,
    toolExecutionContext: params.toolExecutionContext,
  });
  const isAdmin = params.isAdmin ?? actor.isAdmin;
  const ownerInteractive =
    isAdmin && (params.ownerInteractive ?? actor.ownerInteractive);

  try {
    const claudeAccounts =
      provider === QuotaProvider.CLAUDE_CODE
        ? await readClaudeAccounts(params.signal)
        : [];
    const singleQuota =
      provider === QuotaProvider.CLAUDE_CODE
        ? null
        : params.signal
          ? await readCurrentQuota(provider, params.signal)
          : await readSavedQuota(provider);
    return await withSourcePolicyLock(
      provider,
      async (tx) => {
        const nowMs = params.nowMs ?? Date.now();
        const policyResult = await readSourcePolicy(
          provider,
          nowMs,
          locale,
          tx,
        );
        if (!policyResult.success) {
          return policyResult;
        }
        const grantResult =
          !isAdmin && actor.userId
            ? await readUserSourceGrant(actor.userId, provider, locale, tx)
            : success(null);
        if (!grantResult.success) {
          return grantResult;
        }
        const storedPolicy = policyResult.data;
        const chosen = chooseClaudeAccount(
          claudeAccounts,
          storedPolicy,
          nowMs,
          claudeAccounts.length > 1 && params.run
            ? await warmClaudeAccount(params.run.threadId, nowMs, tx)
            : undefined,
        );
        const quota = chosen?.entry ?? singleQuota;
        const windows = quota
          ? currentQuotaWindows(quota)
          : { weekly: null, fiveHour: null };
        const probeError =
          quota?.stale && quota.probeError
            ? formatProbeError(quota.probeError)
            : null;
        const grant = grantResult.data;

        const admission = {
          provider,
          windows,
          policy: chosen
            ? claudeAccountPacing(storedPolicy.pacing, chosen.account.id)
            : storedPolicy.pacing,
          override: storedPolicy.override,
          isAdmin,
          ownerInteractive,
          requestsRawHostTools: params.requestsRawHostTools,
          grant,
          nowMs,
        };
        let budget = params.run ? null : params.budget;
        const initialBlock = evaluateNativeQuotaAdmission({
          ...admission,
          budget,
        });
        if (initialBlock) {
          return success({
            block:
              initialBlock.reason === "unknown"
                ? { ...initialBlock, probeError }
                : initialBlock,
            maxValueUsd: null,
            reservation: null,
          });
        }
        if (
          !budget &&
          (storedPolicy.pacing.weeklyBudgetUsd !== null ||
            (grant?.weeklyValueBudgetUsd ?? null) !== null)
        ) {
          const resetsAt = windows.weekly?.resetsAt ?? null;
          const sourceSpend =
            storedPolicy.pacing.weeklyBudgetUsd !== null
              ? await readWeeklySubscriptionValue(
                  { source: provider, resetsAt, nowMs },
                  tx,
                  locale,
                )
              : success(null);
          if (!sourceSpend.success) {
            return sourceSpend;
          }
          const userSpend =
            (grant?.weeklyValueBudgetUsd ?? null) !== null && actor.userId
              ? await readWeeklySubscriptionValue(
                  { source: provider, resetsAt, nowMs, actorId: actor.userId },
                  tx,
                  locale,
                )
              : success(null);
          if (!userSpend.success) {
            return userSpend;
          }
          budget = {
            sourceWeeklyUsedUsd: sourceSpend.data,
            userWeeklyValueUsd: userSpend.data,
          };
          const block = evaluateNativeQuotaAdmission({ ...admission, budget });
          if (block) {
            return success({ block, maxValueUsd: null, reservation: null });
          }
        }

        const remainingSourceBudget =
          storedPolicy.pacing.weeklyBudgetUsd !== null &&
          budget?.sourceWeeklyUsedUsd !== null &&
          budget?.sourceWeeklyUsedUsd !== undefined
            ? Math.max(
                0,
                storedPolicy.pacing.weeklyBudgetUsd -
                  budget.sourceWeeklyUsedUsd,
              )
            : storedPolicy.pacing.weeklyBudgetUsd;
        const remainingGrantBudget =
          !isAdmin &&
          grant?.weeklyValueBudgetUsd !== null &&
          grant?.weeklyValueBudgetUsd !== undefined
            ? budget?.userWeeklyValueUsd !== null &&
              budget?.userWeeklyValueUsd !== undefined
              ? Math.max(
                  0,
                  grant.weeklyValueBudgetUsd - budget.userWeeklyValueUsd,
                )
              : grant.weeklyValueBudgetUsd
            : null;

        const maxValueUsd = minPositiveCap([
          storedPolicy.pacing.maxValuePerRunUsd,
          remainingSourceBudget,
          remainingGrantBudget,
        ]);

        const reservation =
          params.run && actor.userId
            ? { ...params.run, actorId: actor.userId, source: provider }
            : null;
        if (params.run && !reservation) {
          return policyReadFailure(locale);
        }
        if (reservation) {
          const recorded = await recordPacingReservation(
            tx,
            reservation,
            maxValueUsd,
            nowMs,
            locale,
          );
          if (!recorded.success) {
            return recorded;
          }
        }
        return success({
          block: null,
          maxValueUsd,
          reservation,
          ...(chosen ? { claudeAccount: chosen.account.id } : {}),
        });
      },
      database,
    );
  } catch (error) {
    return policyReadFailure(locale, parseError(error));
  }
}

/** Format a localized error message showing used %, target %, override/expiry, and reserve. */
export function formatNativeQuotaBlockMessage(
  block: NativeQuotaBlock,
  modelName: string,
  locale: CountryLanguage = defaultLocale,
): TranslatedKeyType {
  return formatAdmissionBlockMessage(
    {
      model: modelName,
      source: block.provider,
      reason: block.reason,
      window: block.window,
      usedPercent: block.usedPercent,
      targetPercent: block.targetPercent,
      reservePercent: block.reservePercent,
      resetsAt: block.resetsAt,
      paceCatchesUpAt: block.paceCatchesUpAt,
      override: block.override,
      weeklyUsedUsd: block.weeklyUsedUsd,
      weeklyBudgetUsd: block.weeklyBudgetUsd,
      estimatedRunValueUsd: block.estimatedRunValueUsd,
      maxValuePerRunUsd: block.maxValuePerRunUsd,
      userWeeklyValueUsd: block.userWeeklyValueUsd,
      grantWeeklyValueBudgetUsd: block.grantWeeklyValueBudgetUsd,
      probeError: block.probeError ?? null,
    },
    locale,
  );
}

/** Check the saved snapshot of the native model's subscription (legacy fail-fast API). */
export async function checkNativeQuota(
  providerModel: string,
): Promise<NativeQuotaExhausted | null> {
  const provider = nativeQuotaProvider(providerModel);
  if (!provider) {
    return null;
  }
  const quota = await readSavedQuota(provider);
  return exhaustedWindow(provider, currentQuotaWindows(quota), Date.now());
}
