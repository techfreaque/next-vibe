import "server-only";

import type { UsageExecutionLoad } from "next-vibe/agent/usage-meter/policy";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  CREDIT_VALUE_USD,
  STANDARD_MARKUP_PERCENTAGE,
} from "@/products/constants";

import { ApiProvider, upstreamCostToCredits } from "../../../models/models";
import type { ChatModelId } from "../../models";

/** Return the caller's settled charge for all upstream steps, including its markup. */
export async function settleInferenceRelay(params: {
  user: JwtPayloadType;
  executionLoad?: UsageExecutionLoad;
  model: ChatModelId;
  providerCredits: number;
  listedCost: number;
  /** The remote run returned answer text or media and did not fail. */
  deliveredOutput: boolean;
  assistantMessageId?: string;
  instanceId: string;
  logger: EndpointLogger;
  locale: CountryLanguage;
}): Promise<number> {
  const {
    user,
    model,
    providerCredits,
    listedCost,
    deliveredOutput,
    instanceId,
    logger,
    locale,
  } = params;
  // The provider bills nothing for a run that delivered nothing (empty or
  // failed turns are free there): the listed estimate must not bill it here.
  if (providerCredits <= 0 && !deliveredOutput) {
    logger.info("[Relay] Remote run delivered no output - not billed", {
      model,
      instanceId,
    });
    return 0;
  }
  const charge =
    providerCredits > 0
      ? upstreamCostToCredits(providerCredits * CREDIT_VALUE_USD)
      : listedCost;
  if (charge <= 0) {
    return 0;
  }
  if (providerCredits <= 0) {
    logger.warn(
      "[Relay] Provider reported no charge - billing listed estimate",
      {
        model,
        originatorModelCost: listedCost,
      },
    );
  }
  try {
    const { CreditRepository } = await import("@/credits/repository");
    const { scopedTranslation } = await import("@/credits/i18n");
    const result = await CreditRepository.deductCreditsForModelUsage(
      user,
      charge,
      model,
      logger,
      scopedTranslation.scopedT(locale).t,
      locale,
      providerCredits > 0
        ? {
            upstreamCostUsd: providerCredits * CREDIT_VALUE_USD,
            fallbackCostUsd: 0,
            upstreamProvider: instanceId,
            billingBasis: "upstream_cost",
          }
        : {
            upstreamCostUsd: 0,
            fallbackCostUsd:
              (listedCost / (1 + STANDARD_MARKUP_PERCENTAGE)) *
              CREDIT_VALUE_USD,
            upstreamProvider: instanceId,
            billingBasis: "token_price",
          },
      ApiProvider.UNBOTTLED,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      params.executionLoad,
      params.assistantMessageId,
      { id: crypto.randomUUID() },
    );
    if (result.success) {
      return result.data.deducted ?? charge;
    }
    logger.error("[Relay] Originator inference-provider deduction failed", {
      errorType: result.errorType.errorKey,
    });
  } catch (error) {
    logger.error("[Relay] Originator inference-provider deduction failed", {
      error: parseError(error).message,
    });
  }
  return 0;
}
