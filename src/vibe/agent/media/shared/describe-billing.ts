/**
 * Charge of one describe-image, -video or -audio call, by the rules of a chat
 * turn: the provider's reported cost x markup (the listed token price without
 * one), and never more than the price shown for the model.
 */

import "server-only";

import type { LanguageModelUsage, ProviderMetadata } from "ai";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { UsageRequestType } from "@/credits/db";
import type { CreditsT } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { shownRoute } from "../../ai-stream/models";
import {
  type OpenUncensoredCharge,
  takeOpenUncensoredCharge,
} from "../../ai-stream/providers/openuncensored/openuncensored";
import { TokenAccumulator } from "../../ai-stream/repository/billing/token-accumulator";
import type {
  AudioVisionModelOption,
  ImageVisionModelOption,
  VideoVisionModelOption,
} from "../../ai-stream/vision-models";
import type { AgentEnvAvailability } from "../../availability/env-availability";
import {
  extractLanguageModelRequestId,
  mergeProviderJobIds,
} from "./provider-job-id";

type DescribeModel =
  | AudioVisionModelOption
  | ImageVisionModelOption
  | VideoVisionModelOption;

type Deduction = Awaited<
  ReturnType<typeof CreditRepository.deductCreditsForModelUsage>
>;

export class DescribeBilling {
  private wireCharge: OpenUncensoredCharge | undefined;
  private wireDeduction: Deduction | undefined;

  constructor(
    private readonly deps: {
      operation: UsageRequestType;
      user: JwtPayloadType;
      availability: AgentEnvAvailability;
      logger: EndpointLogger;
      creditsT: CreditsT;
      locale: CountryLanguage;
    },
  ) {}

  /** A new attempt starts: only the last one's wire charge counts. */
  startAttempt(): void {
    this.wireCharge = undefined;
    this.wireDeduction = undefined;
  }

  /** OpenUncensored bills per HTTP request, also when the call failed. */
  async settleWire(
    languageModel: Parameters<typeof takeOpenUncensoredCharge>[0],
    model: DescribeModel,
  ): Promise<void> {
    const { operation, user, availability, logger, creditsT, locale } =
      this.deps;
    const charge = await takeOpenUncensoredCharge(
      languageModel,
      operation,
      undefined,
      undefined,
      shownRoute(model.id, user, availability),
    );
    if (!charge) {
      return;
    }
    this.wireCharge = charge;
    if (charge.credits > 0) {
      this.wireDeduction = await CreditRepository.deductCreditsForModelUsage(
        user,
        charge.credits,
        model.id,
        logger,
        creditsT,
        locale,
        charge.upstreamCost,
        model.apiProvider,
        charge.tokenUsage,
        charge.providerJob,
      );
    }
  }

  /** Charge the finished call once. `deduction` is null when it is free. */
  async settle(
    model: DescribeModel,
    result: {
      usage: Pick<LanguageModelUsage, "inputTokens" | "outputTokens">;
      providerMetadata: ProviderMetadata | undefined;
      response: Parameters<typeof extractLanguageModelRequestId>[0];
    },
  ): Promise<{ creditCost: number; deduction: Deduction | null }> {
    const { user, availability, logger, creditsT, locale } = this.deps;
    const { credits: creditCost, upstreamCost } =
      this.wireCharge ??
      TokenAccumulator.chargeSingleCall(
        model,
        {
          inputTokens: result.usage.inputTokens ?? 0,
          outputTokens: result.usage.outputTokens ?? 0,
          cachedInputTokens: 0,
          cacheWriteTokens: 0,
        },
        result.providerMetadata,
        logger,
        undefined,
        shownRoute(model.id, user, availability),
      );
    if (creditCost <= 0) {
      return { creditCost, deduction: null };
    }
    const deduction =
      this.wireDeduction ??
      (await CreditRepository.deductCreditsForModelUsage(
        user,
        creditCost,
        model.id,
        logger,
        creditsT,
        locale,
        upstreamCost,
        model.apiProvider,
        undefined,
        mergeProviderJobIds([extractLanguageModelRequestId(result.response)]),
      ));
    return { creditCost, deduction };
  }
}
