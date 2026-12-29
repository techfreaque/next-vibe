import "server-only";

import type { UsageUpstreamCost } from "@/credits/db";
import { CREDIT_VALUE_USD } from "@/products/constants";

import type { ToolExecutionContext } from "../../core/execution-context";
import type { JwtPayloadType } from "../../identity/auth/types";
import {
  type ChatModelOption,
  chatModelOptionsPool,
} from "../ai-stream/models";
import { nativeQuotaProvider } from "../ai-stream/providers/native-agent/billing/native-quota";
import type { NativeMeterReading } from "../ai-stream/providers/native-agent/billing/native-run-meter";
import { readSavedQuota } from "../ai-stream/providers/native-agent/quota/repository";
import {
  producedImageFile,
  readCacheUsage,
  readImageOutputTokens,
} from "../ai-stream/repository/billing/token-accumulator";
import type { ModelStepUsage } from "../ai-stream/repository/loop/state";
import { meteredBudgetCredits } from "./budget";
import {
  measureLocalUsage,
  modelListValue,
  resolveUsageSource,
  type UsageTokens,
} from "./measurement";
import { isOwnerMetered, type UsageExecutionLoad } from "./policy";
import {
  type UsageListValue,
  type UsageMeterEntry,
  type UsageQuotaSnapshot,
  usageQuotaSnapshotSchema,
} from "./schema";

export class OwnerUsageRun {
  readonly runId: string;
  readonly actorId: string;
  private readonly quotaProvider: ReturnType<typeof nativeQuotaProvider>;
  private quotaBefore: Promise<UsageQuotaSnapshot | null> | null = null;
  private quotaAfter: Promise<UsageQuotaSnapshot | null> | null = null;
  private readonly listedByProvider = new Map<
    string,
    { usd: number; steps: number; estimated: boolean }
  >();
  private budgetCredits = 0;
  private nativeReading?: () => NativeMeterReading;
  private claudeAccount?: string;

  constructor(params: {
    runId: string;
    actorId: string;
    model: ChatModelOption;
  }) {
    this.runId = params.runId;
    this.actorId = params.actorId;
    this.model = params.model;
    this.quotaProvider = nativeQuotaProvider(this.model.providerModel);
  }

  private readonly model: ChatModelOption;

  get settledBudgetCredits(): number {
    return this.budgetCredits;
  }

  noteBudgetCharge(measurement: Omit<UsageMeterEntry, "id">): number {
    const credits = meteredBudgetCredits(measurement);
    this.addBudgetCredits(credits);
    return credits;
  }

  addBudgetCredits(credits: number): void {
    this.budgetCredits += credits;
  }

  bindNativeMeter(read: () => NativeMeterReading): void {
    this.nativeReading = read;
  }

  async noteNativeStarted(claudeAccount?: string): Promise<void> {
    this.claudeAccount ??= claudeAccount;
    if (this.quotaProvider) {
      this.quotaBefore ??= this.readQuota(this.quotaProvider);
      await this.quotaBefore;
    }
  }

  private async readQuota(
    provider: NonNullable<ReturnType<typeof nativeQuotaProvider>>,
  ): Promise<UsageQuotaSnapshot | null> {
    const snapshot = await readSavedQuota(provider, this.claudeAccount).catch(
      () => null,
    );
    return usageQuotaSnapshotSchema.safeParse(snapshot).data ?? null;
  }

  noteSdkStep(
    model: ChatModelOption,
    step: ModelStepUsage,
    requestStartedAt: number | undefined,
  ): void {
    const { usage, providerMetadata } = step;
    this.noteModelStep(model, {
      ...readCacheUsage(
        usage,
        providerMetadata,
        model.providerModel.startsWith("anthropic/"),
      ),
      inputTokens: usage.inputTokens ?? 0,
      outputTokens: usage.outputTokens ?? 0,
      imageOutputTokens: readImageOutputTokens(
        usage,
        producedImageFile(step.files),
      ),
      requestStartedAt,
      promptCountKnown: (usage.inputTokens ?? 0) > 0,
    });
  }

  noteModelStep(model: ChatModelOption, tokens: UsageTokens): void {
    const prior = this.listedByProvider.get(model.apiProvider);
    this.listedByProvider.set(model.apiProvider, {
      usd: (prior?.usd ?? 0) + modelListValue(model, tokens, 1),
      steps: (prior?.steps ?? 0) + 1,
      estimated: prior?.estimated === true || tokens.promptCountKnown === false,
    });
  }

  async measure(params: {
    modelId: string | null;
    provider: string | null;
    providerRequestIds?: readonly string[];
    requestCount?: number;
    upstreamCost?: UsageUpstreamCost;
    tokens?: UsageTokens;
    settlement: UsageMeterEntry["settlement"];
    listedCredits: number;
    mainTurn: boolean;
  }): Promise<Omit<UsageMeterEntry, "id">> {
    const ownProvider: string = this.model.apiProvider;
    const model =
      params.modelId === this.model.id &&
      (params.provider === null || params.provider === ownProvider)
        ? this.model
        : chatModelOptionsPool.find(
            (route) =>
              route.id === params.modelId &&
              route.apiProvider === params.provider,
          );
    const provider = params.provider ?? model?.apiProvider ?? null;
    const quotaProvider =
      params.mainTurn && model === this.model ? this.quotaProvider : null;
    const source = resolveUsageSource(provider, quotaProvider);
    const native =
      params.mainTurn && model === this.model
        ? this.nativeReading?.()
        : undefined;
    const requestCount = native?.requestCount ?? params.requestCount;
    const listValue = this.resolveListValue({
      ...params,
      native,
      model,
      provider,
      requestCount,
    });
    if (quotaProvider && this.quotaBefore) {
      this.quotaAfter ??= this.readQuota(quotaProvider);
    }
    return measureLocalUsage({
      source,
      provider,
      providerModel: model?.providerModel ?? null,
      providerRequestIds: params.providerRequestIds,
      requestCount,
      upstreamCost: params.upstreamCost,
      settlement: params.settlement,
      listValue,
      nativeReportedUsd: native?.cliCostUsd,
      quotaBefore: quotaProvider ? await this.quotaBefore : null,
      quotaAfter: quotaProvider ? await this.quotaAfter : null,
    });
  }

  private resolveListValue(params: {
    model: ChatModelOption | undefined;
    provider: string | null;
    native: NativeMeterReading | undefined;
    mainTurn: boolean;
    tokens?: UsageTokens;
    requestCount?: number;
    listedCredits: number;
    upstreamCost?: UsageUpstreamCost;
  }): UsageListValue {
    if (params.native) {
      return {
        basis: params.native.estimated ? "estimated-usage" : "listed-tariff",
        usd: params.native.usd,
      };
    }
    const pricedAttempts = params.upstreamCost?.providerRequests?.filter(
      (attempt) => attempt.billingBasis !== "no-charge-evidence",
    );
    if (params.model && pricedAttempts?.length) {
      const model = params.model;
      const usage = pricedAttempts.flatMap(({ tokens, startedAt }) =>
        tokens
          ? [
              {
                inputTokens: tokens.input,
                outputTokens: tokens.output,
                cachedInputTokens: tokens.cacheRead,
                cacheWriteTokens: tokens.cacheWrite,
                requestStartedAt: startedAt,
                promptCountKnown: !tokens.estimatedInput,
                estimated: tokens.estimatedInput || tokens.estimatedOutput,
              },
            ]
          : [],
      );
      if (usage.length === pricedAttempts.length) {
        return {
          basis: usage.some((attempt) => attempt.estimated)
            ? "estimated-usage"
            : "listed-tariff",
          usd: usage.reduce(
            (sum, attempt) => sum + modelListValue(model, attempt, 1),
            0,
          ),
        };
      }
    }
    const recorded =
      params.mainTurn && params.provider
        ? this.listedByProvider.get(params.provider)
        : undefined;
    if (recorded && recorded.steps >= (params.requestCount ?? 1)) {
      return {
        basis: recorded.estimated ? "estimated-usage" : "listed-tariff",
        usd: recorded.usd,
      };
    }
    if (params.model && params.tokens) {
      const count = Math.max(1, params.requestCount ?? 1);
      return {
        basis:
          count > 1 || params.tokens.promptCountKnown === false
            ? "estimated-usage"
            : "listed-tariff",
        usd: modelListValue(params.model, params.tokens, count),
      };
    }
    if (!params.provider && params.listedCredits > 0) {
      return {
        basis: "listed-tariff",
        usd: params.listedCredits * CREDIT_VALUE_USD,
      };
    }
    return { basis: "unavailable" };
  }
}

/** Bind a trusted stream execution once, before it dispatches any tool or model work. */
export function bindOwnerUsageRun(params: {
  context: ToolExecutionContext;
  user: JwtPayloadType;
  model: ChatModelOption;
  load: UsageExecutionLoad;
}): void {
  const { context, user, model, load } = params;
  if (!user.isPublic && context.streamRunId && isOwnerMetered(user, load)) {
    context.ownerUsageRun = new OwnerUsageRun({
      runId: context.streamRunId,
      actorId: user.id,
      model,
    });
  }
}
