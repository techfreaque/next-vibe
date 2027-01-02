/**
 * The one execution path behind every /v1 wire format (OpenAI chat
 * completions, OpenAI responses, Anthropic messages). Each format converts its
 * request into model messages + tools, then hands off here for: model
 * capability checks, the fail-closed credit pre-flight, inference through the
 * shared provider layer, billing at real usage, and the SSE loop (heartbeats,
 * abort, bill-what-ran). Formats only translate; they never bill or call a
 * provider themselves.
 */

import "server-only";

import type { ModelMessage, ProviderMetadata } from "ai";
import {
  type ChatModelOption,
  filterChatModels,
  getChatModelById,
  getChatModelForUser,
  isRetiredChatModel,
  routeLacksImageInput,
} from "next-vibe/agent/ai-stream/models";
import type { OpenUncensoredCharge } from "next-vibe/agent/ai-stream/providers/openuncensored/openuncensored";
import {
  hostFailureKind,
  isRegionRefusal as isRouteRegionRefusal,
} from "next-vibe/agent/ai-stream/providers/routing/content-refusal-failover";
import { isQuotaRouteShort } from "next-vibe/agent/ai-stream/providers/routing/quota-routes";
import {
  activeProviderAccountHold,
  isRouteStalled,
  providerAccountHoldRetryAfterSeconds,
} from "next-vibe/agent/ai-stream/providers/routing/route-stall-breaker";
import {
  compareRouteMargin,
  compareRouteRequestCost,
  routingTokens,
} from "next-vibe/agent/ai-stream/providers/routing/shown-price";
import { isProviderRequestFailureLogged } from "next-vibe/agent/ai-stream/providers/wire/provider-failure-receipt";
import { settlePendingProviderReceipt } from "next-vibe/agent/ai-stream/providers/wire/provider-failure-receipt";
import { requestHoldCredits } from "next-vibe/agent/ai-stream/repository/billing/credit-holds";
import { computeOutputCap } from "next-vibe/agent/ai-stream/repository/billing/output-cost-cap";
import { stepOutputTokenLimit } from "next-vibe/agent/ai-stream/repository/billing/output-token-limit";
import { PROVIDER_REQUEST_CONTEXT_CODE } from "next-vibe/agent/ai-stream/repository/billing/provider-request-budget";
import {
  chargeCutOffStep,
  type CostStreamOutcome,
  estimateCutOffStepCost,
  readStepUpstreamCost,
  TokenAccumulator,
} from "next-vibe/agent/ai-stream/repository/billing/token-accumulator";
import { estimateRequestInputTokens } from "next-vibe/agent/ai-stream/repository/context/request-input";
import {
  minimumOutputTokens,
  promptFitsContextWindow,
} from "next-vibe/agent/ai-stream/repository/context/token-budget";
import {
  type CutOffCostResult,
  reconcileCutOffStepCost,
} from "next-vibe/agent/ai-stream/repository/errors/cut-off-cost";
import {
  lateCutOffCostLookup,
  resolveCutOffUpstreamCost,
  warnCutOffEstimate,
} from "next-vibe/agent/ai-stream/repository/errors/errors";
import { providerErrorTranslationKey } from "next-vibe/agent/ai-stream/repository/errors/provider-error-key";
import { cutOffPrompt } from "next-vibe/agent/ai-stream/repository/loop/cut-off-prompt";
import { summarizePromptToolHistory } from "next-vibe/agent/ai-stream/repository/loop/prompt-size";
import { absorbProviderCutStep } from "next-vibe/agent/ai-stream/repository/loop/provider-cut";
import {
  type DearHostRule,
  nextRouteAfter,
} from "next-vibe/agent/ai-stream/repository/model-choice/route-refusal-failover";
import {
  AbortReason,
  StreamAbortError,
} from "next-vibe/agent/ai-stream/repository/run-state/constants";
import { scopedTranslation as streamScopedTranslation } from "next-vibe/agent/ai-stream/stream/i18n";
import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { aimlapiSafetyIdentifier } from "next-vibe/agent/media/shared/aimlapi-safety-identifier";
import {
  ApiProvider,
  calculateCreditCost,
} from "next-vibe/agent/models/models";
import {
  endedChatModelRoute,
  freeOfferEndedMessage,
} from "next-vibe/agent/models/selection/model-retirement";
import { UncensoredConsentRepository } from "next-vibe/agent/models/uncensored-consent/repository";
import { ModelSelectionType } from "next-vibe/agent/skills/enum";
import { isOwnerMetered } from "next-vibe/agent/usage-meter/policy";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { StreamingResponse } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { trackPendingDbWork } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  HANDLED_OUTCOME_EXTERNAL_SERVICE_ERROR,
  HANDLED_OUTCOME_HEADER,
} from "next-vibe/realtime/core/proxy-timing";

import { ApiKeyAuth } from "@/api-keys/auth";
import { recordRequestKeySpend, remainingKeyBudget } from "@/api-keys/spend";
import {
  apiUnlockForRequest,
  reportLockedCapReached,
} from "@/api-keys/unlock/status";
import { protectedBalance } from "@/credits/anti-farming/spending";
import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { PublicCapRepository } from "@/credits/public-cap/repository";
import {
  CREDIT_HOLD_KEEPALIVE_MS,
  CreditRepository,
} from "@/credits/repository";
import { runWithApiKeyUsageChannel } from "@/credits/usage-channel-context";
import { creditValidator } from "@/credits/validator";
import { formatCreditAmount, formatCreditPrice } from "@/products/credit-money";

import type { V1T } from "../i18n";
import {
  rateLimitVerdict,
  type V1Outcome,
  v1OutcomeFor,
  type V1OutcomeVerdict,
} from "../request-outcomes/recorder";
import {
  extractUpstreamRateLimit,
  providerAccountHoldError,
  UPSTREAM_PROVIDER_POLICY_UNAVAILABLE,
  UPSTREAM_UNREACHABLE,
  upstreamErrorClass,
  upstreamFailureReceipt,
  type UpstreamRateLimit,
  upstreamRateLimitError,
  type V1Error,
  v1Error,
  type V1ErrorRenderer,
} from "./errors";
import { apiUnlockRequiredError, keySpendLimitError } from "./gate";
import type {
  InferenceRequest,
  InferenceResult,
  InferenceRunner,
  InferenceStreamEvent,
  InferenceTool,
  InferenceToolChoice,
  InferenceUsage,
  OpenAiFinishReason,
} from "./inference";
import { buildToolSet } from "./inference";
import { messagesHoldImage } from "./model-messages";
import { missingModelMessage } from "./model-missing";
import { getUserTextChatRoute, requestedChatModelId } from "./models";
import { sseResponse } from "./openai";
import { CHARS_PER_TOKEN } from "./tokens";

export { CHARS_PER_TOKEN, estimateTokens, TOKENS_PER_IMAGE } from "./tokens";

const DEFAULT_ESTIMATED_OUTPUT_TOKENS = 4_096;
/** Idle gap after which a stream sends a heartbeat (clients have idle timeouts). */
export const V1_HEARTBEAT_MS = 15_000;
/** Give an errored stream a short window to deliver terminal billing data. */
const STREAM_ERROR_USAGE_GRACE_MS = 250;
/**
 * Providers that finish and bill a non-streaming completion after the caller
 * hangs up. NanoGPT: five calls on Dec 26 were accounted 40-140 s after the
 * hang-up at $0.00093-0.00183 each while the prompt-only estimate billed
 * $0.00001-0.00002. OpenRouter documents the same ("the model will continue
 * processing and you will be billed for the complete response"). Aborting
 * saves nothing there and loses the usage, so the call runs to its end and is
 * billed from the provider's own receipt.
 */
const FINISHES_ABANDONED_COMPLETIONS: ReadonlySet<ApiProvider> = new Set([
  ApiProvider.NANO_GPT,
  ApiProvider.OPENROUTER,
]);

/** Smaller of two optional limits; undefined only when both are. */
function minDefined(
  a: number | undefined,
  b: number | undefined,
): number | undefined {
  return a === undefined ? b : b === undefined ? a : Math.min(a, b);
}

export function clientIp(request: Request | undefined): string | undefined {
  return (
    request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request?.headers.get("x-real-ip") ||
    undefined
  );
}

/** Resolves the request's model for the API key's user, or a 404 V1Error. */
export async function resolveV1Model(
  requested: string,
  payer: JwtPrivatePayloadType,
  t: V1T,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<
  { ok: true; model: ChatModelOption } | { ok: false; error: V1Error }
> {
  const modelId = requestedChatModelId(requested);
  const availability = await getEnvAvailability();
  const ended = modelId && endedChatModelRoute(modelId, availability, payer);
  if (modelId && (isRetiredChatModel(modelId) || ended)) {
    const { t: streamT } = streamScopedTranslation.scopedT(locale);
    return {
      ok: false,
      error: v1Error(
        404,
        freeOfferEndedMessage(modelId, locale, ended || undefined) ??
          streamT("errors.modelRetired", {
            model: getChatModelById(modelId).name,
          }),
        "not_found_error",
        "model_retired",
        "model",
      ),
    };
  }
  const requestedRoute = modelId
    ? getUserTextChatRoute(modelId, payer, availability)
    : undefined;
  // A route whose upstream stalled recently is passed over for the model's
  // next route, exactly like chat turns (model-credit-phase). Prod 2026-12-07
  // 22:46-22:49: NanoGPT's YetaLabs Kimi route was held after a stall, yet
  // two more API calls went to it and failed.
  const model = requestedRoute
    ? getChatModelForUser(
        requestedRoute.id,
        payer,
        availability,
        (option) => isRouteStalled(option) || isQuotaRouteShort(option, null),
        undefined,
        compareRouteRequestCost(routingTokens()),
        compareRouteMargin(requestedRoute),
      )
    : undefined;
  if (requestedRoute && model && model !== requestedRoute) {
    logger.info("[v1] Route failover after an upstream stall", {
      model: requestedRoute.id,
      stalledProvider: requestedRoute.apiProvider,
      stalledProviderModel: requestedRoute.providerModel,
      servingProvider: model.apiProvider,
      servingProviderModel: model.providerModel,
    });
  }
  if (!model) {
    return {
      ok: false,
      error: v1Error(
        404,
        await missingModelMessage({
          requested,
          modelId,
          offered: (available) =>
            filterChatModels(
              { selectionType: ModelSelectionType.FILTERS },
              payer,
              available,
            ),
          user: payer,
          locale,
          t,
        }),
        "not_found_error",
        "model_not_found",
        "model",
      ),
    };
  }
  return { ok: true, model };
}

export interface V1CallInput {
  cacheControl?: InferenceRequest["cacheControl"];
  payer: JwtPrivatePayloadType;
  model: ChatModelOption;
  messages: ModelMessage[];
  tools: InferenceTool[];
  toolChoice: InferenceToolChoice | undefined;
  temperature: number | undefined;
  topP: number | undefined;
  /** as requested by the client; clamped to the route's own output limit */
  maxOutputTokens: number | undefined;
  stopSequences: string[] | undefined;
  request: Request | undefined;
  locale: CountryLanguage;
  logger: EndpointLogger;
  t: V1T;
  toolExecutionContext: ToolExecutionContext;
  /** log prefix, e.g. "v1/responses" */
  logTag: string;
  /** param name of the tools field in this wire format (error pointers) */
  toolsParam?: string;
}

/** Token + credit totals of one finished call, in neutral form. */
export interface V1Totals {
  /** all input tokens, cached included */
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens: number;
  cacheWriteTokens?: number;
  reasoningTokens: number;
  credits: number;
}

type FailoverBlock = "no-eligible-route" | "route-refused";

export interface V1Call {
  model: ChatModelOption;
  inference: InferenceRequest;
  estimatedInputTokens: number;
  logger: EndpointLogger;
  locale?: CountryLanguage;
  logTag: string;
  /** Outcome tracker of this request (absent outside wrapped routes). */
  outcome?: V1Outcome | undefined;
  /**
   * Charges real usage (estimate when the provider reported none). OpenRouter
   * models bill the call's real upstream cost from providerMetadata, exactly
   * like chat turns.
   */
  bill: (
    usage: InferenceUsage | undefined,
    outputChars: number,
    providerMetadata: ProviderMetadata | undefined,
    providerJobId?: string,
    noCharge?: boolean,
    streamOutcome?: CostStreamOutcome,
  ) => Promise<V1Totals>;
  /**
   * Charges a non-streaming call the HTTP caller hung up on, exactly like a
   * cut-off AI stream step: the provider's reported partial cost where it has
   * one (OpenUncensored), else the cut-off estimate (prompt + output so far,
   * which a non-streaming call never sees: 0) at the route's price.
   */
  billCutOff: () => Promise<V1Totals>;
  reserve?: () => Promise<
    { maxOutputTokens: number | undefined } | { error: V1Error }
  >;
  release?: () => Promise<void>;
  /**
   * The HTTP caller's own signal. `inference.abortSignal` may also carry other
   * stops (an account ban); only this one means the caller hung up.
   */
  requestSignal?: AbortSignal | undefined;
  /**
   * The same call prepared on the model's next route (same selection as chat
   * turns: another provider, not held, none that failed this request), for an
   * upstream availability failure before any output.
   */
  nextRoute?:
    | ((dearHost: DearHostRule | undefined) => Promise<V1Call | FailoverBlock>)
    | undefined;
}

function requestContextError(locale: CountryLanguage): V1Error {
  return v1Error(
    400,
    streamScopedTranslation.scopedT(locale).t("errors.providerRequestTooLarge"),
    "invalid_request_error",
    PROVIDER_REQUEST_CONTEXT_CODE,
  );
}

/**
 * Capability checks + credit pre-flight. Returns the ready-to-run call, or the
 * V1Error to render when the call must not run (nothing is charged then).
 */
export async function prepareV1Call(
  input: V1CallInput,
  /** Hosts that already failed this request. */
  tried: readonly ChatModelOption[] = [],
): Promise<{ ok: true; call: V1Call } | { ok: false; error: V1Error }> {
  const { payer, model, tools, toolChoice, t, logger, locale } = input;
  const outcome = v1OutcomeFor(input.request);
  outcome?.setModel(model.id, model.apiProvider);
  if (tools.length > 0 && !model.supportsTools) {
    return {
      ok: false,
      error: v1Error(
        400,
        t("openai.toolsUnsupportedByModel"),
        "invalid_request_error",
        "tools_not_supported",
        input.toolsParam ?? "tools",
      ),
    };
  }
  const needsImageInput = messagesHoldImage(input.messages);
  if (needsImageInput && routeLacksImageInput(model)) {
    // A text-only route of a vision model (compute.cheap drops image parts):
    // the same model's image route takes the call, never another model.
    const imageRoute = getChatModelForUser(
      model.id,
      payer,
      await getEnvAvailability(),
      (option) =>
        routeLacksImageInput(option) ||
        isRouteStalled(option) ||
        isQuotaRouteShort(option, null),
    );
    if (!routeLacksImageInput(imageRoute)) {
      logger.info(`[${input.logTag}] Image request moved to an image route`, {
        model: model.id,
        textOnlyProvider: model.apiProvider,
        servingProvider: imageRoute.apiProvider,
        servingProviderModel: imageRoute.providerModel,
      });
      return prepareV1Call({ ...input, model: imageRoute }, tried);
    }
  }
  if (needsImageInput && !model.inputs.includes("image")) {
    // The client's request, not our failure: /v1/models lists this model's
    // input_modalities without "image", and the caller gets the explicit
    // OpenAI-shaped images_not_supported 400 before any gate or billing (prod
    // p8HgvbLsliorfrRj / z-2TfCIRImpP5_sa 2026-12-07: one API client sent
    // images to two text-only models). Counted like the tools refusal above.
    logger.info(OperationalOutcome.V1_IMAGE_INPUT_UNSUPPORTED, {
      logTag: input.logTag,
      model: model.id,
      apiProvider: model.apiProvider,
    });
    return {
      ok: false,
      error: v1Error(
        400,
        t("openai.imagesUnsupportedByModel"),
        "invalid_request_error",
        "images_not_supported",
        "model",
      ),
    };
  }
  const effectiveChoice = tools.length > 0 ? toolChoice : undefined;
  if (
    typeof effectiveChoice === "object" &&
    !tools.some((spec) => spec.name === effectiveChoice.toolName)
  ) {
    return {
      ok: false,
      error: v1Error(
        400,
        t("openai.toolChoiceUnknown", { name: effectiveChoice.toolName }),
        "invalid_request_error",
        "invalid_value",
        "tool_choice",
      ),
    };
  }

  // Uncensored models: the key's account must have confirmed 18+ and
  // unfiltered output once (API keys page). 403, never charged.
  const consentGate = await UncensoredConsentRepository.gate({
    content: model.content,
    modelName: model.name,
    user: payer,
    locale,
    logger,
    surface: "api",
  });
  if (!consentGate.success) {
    return {
      ok: false,
      error: v1Error(
        consentGate.errorType.errorCode,
        consentGate.message,
        consentGate.errorType.errorCode === 403
          ? "permission_error"
          : "server_error",
        consentGate.errorType.errorCode === 403
          ? "uncensored_consent_required"
          : null,
        "model",
      ),
    };
  }

  // The route's own output limit (output-token-limit.ts) bounds every call
  // and is the default when the client sends none, so the host never applies
  // a lower default of its own (16,384 cut GLM 5.3, 2026-12-08). There is no
  // API cap of our own below it: relaying instances and clients get the full
  // length the model writes.
  const estimatedInputTokens = await estimateRequestInputTokens({
    messages: input.messages,
    tools: buildToolSet(tools),
    route: model,
  });
  const outputLimit = stepOutputTokenLimit(
    model,
    estimatedInputTokens,
    input.maxOutputTokens,
  );
  const reservedOutputTokens = minimumOutputTokens(
    minDefined(input.maxOutputTokens, model.maxOutputTokens),
  );
  if (
    !promptFitsContextWindow(
      estimatedInputTokens,
      model.contextWindow,
      reservedOutputTokens,
    )
  ) {
    return {
      ok: false,
      error: requestContextError(locale),
    };
  }
  const estimatedCost = calculateCreditCost(
    model,
    estimatedInputTokens,
    (input.maxOutputTokens !== undefined ? outputLimit : undefined) ??
      DEFAULT_ESTIMATED_OUTPUT_TOKENS,
  );
  const preflightResult = await preflight({
    user: payer,
    model,
    estimatedCost,
    locale,
    logger,
    t,
  });
  if ("error" in preflightResult) {
    return { ok: false, error: preflightResult.error };
  }
  const keyResolution = input.request
    ? await ApiKeyAuth.keyForRequest(input.request, logger)
    : undefined;
  const key =
    keyResolution?.status === "ok" && keyResolution.key.userId === payer.id
      ? keyResolution.key
      : undefined;
  const apiKeyId = key?.id;
  if (key) {
    const keyBudget = remainingKeyBudget(key);
    // Admission uses the estimate. A request that starts retains its output limit.
    if (keyBudget !== null && estimatedCost > 0 && estimatedCost > keyBudget) {
      return {
        ok: false,
        error: keySpendLimitError(key, input.request, locale, t),
      };
    }
  }
  // The card waiting-period allowance is an account access rule.
  const unlock = await apiUnlockForRequest(input.request, payer);
  const lockBound =
    !unlock.unlocked && unlock.allowanceRemaining < preflightResult.balance;
  const outputCap = computeOutputCap({
    model,
    modelCost: estimatedCost,
    remainingCredits: lockBound
      ? unlock.allowanceRemaining
      : preflightResult.balance,
    inputTokens: estimatedInputTokens,
  });
  if (outputCap.kind === "unaffordable" && lockBound && !unlock.unlocked) {
    void reportLockedCapReached(payer, unlock, logger);
    return {
      ok: false,
      error: apiUnlockRequiredError(unlock, input.request, locale, t),
    };
  }
  if (outputCap.kind === "unaffordable") {
    return {
      ok: false,
      error: v1Error(
        402,
        t("openai.insufficientCredits", {
          cost: formatCreditPrice(outputCap.requiredCredits, locale),
          balance: formatCreditAmount(preflightResult.balance, locale),
        }),
        "insufficient_quota",
        "insufficient_credits",
      ),
    };
  }
  const maxOutputTokens = minDefined(
    outputLimit,
    outputCap.kind === "capped" ? outputCap.maxOutputTokens : undefined,
  );

  let takeOpenUncensoredUsage:
    | (() => Promise<OpenUncensoredCharge | null>)
    | undefined;
  let activeProviderRequestId: string | null = null;
  // The price of the model's first route is the one we show, whichever route
  // serves the call.
  const shownPrice =
    getUserTextChatRoute(model.id, payer, await getEnvAvailability()) ?? model;
  const inference: InferenceRequest = {
    cacheControl: input.cacheControl,
    model,
    shownPrice,
    messages: input.messages,
    temperature: input.temperature,
    topP: input.topP,
    maxOutputTokens,
    stopSequences: input.stopSequences,
    abortSignal: input.request?.signal,
    tools,
    toolChoice: effectiveChoice,
    logger,
    toolExecutionContext: {
      ...input.toolExecutionContext,
      aimlapiSafetyIdentifier:
        input.toolExecutionContext.aimlapiSafetyIdentifier ??
        aimlapiSafetyIdentifier(input.payer),
    },
    registerOpenUncensoredUsage: (take) => {
      takeOpenUncensoredUsage = take;
    },
    onProviderRequestId: (id) => {
      activeProviderRequestId = id;
    },
  };
  const holdCost = requestHoldCredits({
    model,
    modelCost: estimatedCost,
    inputTokens: estimatedInputTokens,
    cap:
      maxOutputTokens === undefined
        ? { kind: "uncapped" }
        : { kind: "capped", maxOutputTokens },
  });
  const { t: creditsT } = creditsScopedTranslation.scopedT(locale);
  let holdIds: readonly string[] | undefined;
  let capId: string | null = null;
  let keepAlive: ReturnType<typeof setInterval> | undefined;
  const release = async (): Promise<void> => {
    clearInterval(keepAlive);
    const ids = holdIds;
    const reservationId = capId;
    holdIds = undefined;
    capId = null;
    if (ids) {
      await CreditRepository.releaseCreditHolds(ids, logger);
    }
    if (reservationId) {
      await PublicCapRepository.releaseUnusedReservation(reservationId, logger);
    }
  };
  const reserve: NonNullable<V1Call["reserve"]> = async () => {
    if (holdCost.desired <= 0 || isOwnerMetered(payer)) {
      return { maxOutputTokens };
    }
    const result = await runWithApiKeyUsageChannel(apiKeyId, () =>
      CreditRepository.reserveModelRequest(
        {
          user: payer,
          model: model.id,
          apiProvider: model.apiProvider,
          ...holdCost,
        },
        logger,
        creditsT,
        locale,
      ),
    );
    if (!result.success) {
      if (result.inferenceAccess) {
        return {
          error: {
            ...v1Error(
              402,
              result.message,
              "insufficient_quota",
              "api_unlock_required",
            ),
            inferenceAccess: result.inferenceAccess,
          },
        };
      }
      if (result.errorType.errorCode === 402) {
        return {
          error: v1Error(
            402,
            result.message,
            "insufficient_quota",
            "insufficient_credits",
          ),
        };
      }
      return {
        error: v1Error(
          503,
          t("openai.balanceCheckFailed"),
          "server_error",
          "balance_unavailable",
        ),
      };
    }
    const { holdId, granted, available, availableBalance } = result.data;
    const affordable =
      granted >= holdCost.desired
        ? outputCap
        : computeOutputCap({
            model,
            modelCost: estimatedCost,
            remainingCredits: granted,
            inputTokens: estimatedInputTokens,
          });
    if (!holdId || affordable.kind === "unaffordable") {
      if (holdId) {
        await CreditRepository.releaseCreditHolds([holdId], logger);
      }
      return {
        error: v1Error(
          402,
          t("openai.insufficientCredits", {
            cost: formatCreditPrice(holdCost.minimum, locale),
            balance: formatCreditAmount(availableBalance ?? available, locale),
          }),
          "insufficient_quota",
          "insufficient_credits",
        ),
      };
    }
    const cap = await CreditRepository.gateFreeTierCap(
      payer,
      clientIp(input.request),
      granted,
      model.id,
      logger,
      creditsT,
      locale,
      result.data.spendable,
      true,
      model.apiProvider,
    ).catch((error: Error) => {
      logger.error(`[${input.logTag}] Failed to reserve free-tier allowance`, {
        model: model.id,
        error: error.message,
      });
      return null;
    });
    if (!cap?.success) {
      await CreditRepository.releaseCreditHolds([holdId], logger);
      return {
        error:
          cap && cap.errorType.errorCode < 500
            ? v1Error(
                402,
                cap.message,
                "insufficient_quota",
                "free_tier_cap_reached",
              )
            : v1Error(
                503,
                t("openai.balanceCheckFailed"),
                "server_error",
                "balance_unavailable",
              ),
      };
    }
    capId = cap.data?.reservationId ?? null;
    holdIds = [holdId];
    keepAlive = setInterval(() => {
      void CreditRepository.extendCreditHolds([holdId], logger);
      if (capId) {
        void PublicCapRepository.extendReservation(capId, logger);
      }
    }, CREDIT_HOLD_KEEPALIVE_MS);
    return {
      maxOutputTokens: minDefined(
        maxOutputTokens,
        affordable.kind === "capped" ? affordable.maxOutputTokens : undefined,
      ),
    };
  };
  const findNext = (
    dearHost: DearHostRule | undefined,
    nextLogger?: EndpointLogger,
  ): Promise<ChatModelOption | undefined> =>
    nextRouteAfter(
      model,
      payer,
      null,
      needsImageInput,
      shownPrice,
      estimatedInputTokens,
      {
        tried,
        dearHost:
          dearHost === "last" && tried.length > 0
            ? "within-daily-loss"
            : dearHost,
        logger: nextLogger,
      },
    );
  if (await findNext("never")) {
    // The next host answers sooner than a second try here (2 s, then 4 s).
    inference.maxRetries = 0;
  }
  const requestStartedAt = Date.now();
  return {
    ok: true,
    call: {
      model,
      inference,
      estimatedInputTokens,
      logger,
      locale,
      logTag: input.logTag,
      reserve,
      release,
      outcome,
      requestSignal: input.request?.signal,
      nextRoute: async (dearHost) => {
        const next = await findNext(dearHost, logger);
        if (!next) {
          return "no-eligible-route";
        }
        const prepared = await prepareV1Call({ ...input, model: next }, [
          ...tried,
          model,
        ]);
        if (!prepared.ok) {
          // The next route's own gate refused the call (capability,
          // balance at its price): the first route's failure stands.
          logger.info(
            `[${input.logTag}] Route failover: next route refused the call`,
            {
              model: model.id,
              servingProvider: next.apiProvider,
              servingProviderModel: next.providerModel,
              refusalStatus: prepared.error.status,
              refusalCode: prepared.error.code,
            },
          );
          return "route-refused";
        }
        return prepared.call;
      },
      billCutOff: async () => {
        const take = takeOpenUncensoredUsage;
        takeOpenUncensoredUsage = undefined;
        const wireCharge = await take?.();
        const totals = await runWithApiKeyUsageChannel(apiKeyId, () =>
          wireCharge || model.apiProvider === ApiProvider.OPENUNCENSORED
            ? bill({
                request: input.request,
                user: payer,
                model,
                shownPrice,
                usage: undefined,
                providerMetadata: undefined,
                estimatedInputTokens,
                requestStartedAt,
                holdIds,
                capId,
                outputChars: 0,
                locale,
                logger,
                logTag: input.logTag,
                wireCharge,
                noCharge: undefined,
              })
            : billCutOffCall({
                request: input.request,
                user: payer,
                model,
                shownPrice,
                estimatedInputTokens,
                outputChars: 0,
                providerRequestId: activeProviderRequestId,
                requestStartedAt,
                holdIds,
                capId,
                locale,
                logger,
                logTag: input.logTag,
              }),
        );
        outcome?.addBilling(
          totals.credits,
          wireCharge ? wireCharge.requestCount - 1 : 0,
        );
        return totals;
      },
      bill: async (
        usage,
        outputChars,
        providerMetadata,
        providerJobId,
        noCharge,
        streamOutcome,
      ) => {
        const take = takeOpenUncensoredUsage;
        takeOpenUncensoredUsage = undefined;
        const wireCharge = await take?.();
        // The caller hung up mid-stream: no usage frame arrived, so the call
        // settles like a chat answer the person stopped.
        const cutByCaller =
          streamOutcome?.clientDisconnected === true &&
          !streamOutcome.providerCut &&
          usage === undefined &&
          !wireCharge &&
          !noCharge &&
          outputChars > 0;
        const totals = await runWithApiKeyUsageChannel(apiKeyId, () =>
          cutByCaller
            ? billCutOffCall({
                request: input.request,
                user: payer,
                model,
                shownPrice,
                estimatedInputTokens,
                outputChars,
                providerRequestId: providerJobId ?? activeProviderRequestId,
                requestStartedAt,
                holdIds,
                capId,
                locale,
                logger,
                logTag: input.logTag,
              })
            : bill({
                request: input.request,
                user: payer,
                model,
                shownPrice,
                usage,
                providerMetadata,
                providerJobId,
                estimatedInputTokens,
                requestStartedAt,
                holdIds,
                capId,
                outputChars,
                locale,
                logger,
                logTag: input.logTag,
                wireCharge,
                noCharge,
                streamOutcome,
              }),
        );
        outcome?.addBilling(
          totals.credits,
          wireCharge ? wireCharge.requestCount - 1 : 0,
        );
        return totals;
      },
    },
  };
}

/** A V1Error when the call must not run, else the spendable balance. */
async function preflight(params: {
  user: JwtPrivatePayloadType;
  model: ChatModelOption;
  estimatedCost: number;
  locale: CountryLanguage;
  logger: EndpointLogger;
  t: V1T;
}): Promise<{ error: V1Error } | { balance: number }> {
  const { user, model, estimatedCost, locale, logger, t } = params;
  const { t: creditsT } = creditsScopedTranslation.scopedT(locale);
  if (isOwnerMetered(user)) {
    return { balance: Number.POSITIVE_INFINITY };
  }
  const validation = await creditValidator.validateUserCredits(
    user,
    model.id,
    estimatedCost,
    logger,
    creditsT,
    locale,
    model.apiProvider,
  );
  if (!validation.success) {
    // Fail closed: cannot read the balance -> do not run.
    return {
      error: v1Error(
        503,
        t("openai.balanceCheckFailed"),
        "server_error",
        "balance_unavailable",
      ),
    };
  }
  const eligible = await protectedBalance(
    user.id,
    user.leadId,
    model.id,
    validation.data.spendable,
    estimatedCost,
    creditsT,
    locale,
    model.apiProvider,
  );
  if (!eligible.success) {
    return {
      error: v1Error(
        402,
        eligible.message,
        "insufficient_quota",
        "free_credit_policy",
      ),
    };
  }
  if (!validation.data.canUseModel) {
    return {
      error: v1Error(
        402,
        t("openai.insufficientCredits", {
          cost: formatCreditPrice(estimatedCost, locale),
          balance: formatCreditAmount(validation.data.balance, locale),
        }),
        "insufficient_quota",
        "insufficient_credits",
      ),
    };
  }
  return { balance: eligible.data };
}

/** True when a /v1 call delivered anything billable to the client. */
export function v1CallDeliveredOutput(
  outputChars: number,
  usage: Pick<InferenceUsage, "imageOutputTokens"> | undefined,
): boolean {
  return outputChars > 0 || (usage?.imageOutputTokens ?? 0) > 0;
}

async function bill(params: {
  request: Request | undefined;
  requestStartedAt: number;
  holdIds?: readonly string[] | undefined;
  capId?: string | null;
  user: JwtPrivatePayloadType;
  model: ChatModelOption;
  shownPrice: ChatModelOption;
  usage: InferenceUsage | undefined;
  providerMetadata: ProviderMetadata | undefined;
  providerJobId?: string | undefined;
  estimatedInputTokens: number;
  outputChars: number;
  locale: CountryLanguage;
  logger: EndpointLogger;
  logTag: string;
  wireCharge: OpenUncensoredCharge | null | undefined;
  noCharge: boolean | undefined;
  streamOutcome?: CostStreamOutcome;
}): Promise<V1Totals> {
  const { user, model, usage, locale, logger } = params;
  const inputTokens = usage?.inputTokens ?? params.estimatedInputTokens;
  const outputTokens =
    usage?.outputTokens ?? Math.ceil(params.outputChars / CHARS_PER_TOKEN);
  const cachedInputTokens = usage?.cachedInputTokens ?? 0;
  const cacheWriteTokens = usage?.cacheWriteTokens ?? 0;
  const providerCut = params.streamOutcome?.providerCut === true;
  if (
    providerCut &&
    (params.outputChars > 0 || usage !== undefined || params.providerJobId)
  ) {
    absorbProviderCutStep(
      model,
      {
        cause: "stream-failed",
        inputTokens: usage?.inputTokens ?? 0,
        outputTokens: usage?.outputTokens ?? 0,
        cachedInputTokens,
        cacheWriteTokens,
        hourWriteTokens: usage?.hourWriteTokens,
        reportedCostUsd: readStepUpstreamCost(params.providerMetadata).costUsd,
        streamedOutputChars: params.outputChars,
        promptTokensEstimate: params.estimatedInputTokens,
        providerRequestId: params.providerJobId ?? null,
        startedAt: params.requestStartedAt,
        messageId: null,
      },
      logger,
    );
  }
  // OpenUncensored settles at the HTTP attempt boundary. SDK-only providers
  // use the existing delivered-output rule.
  if (
    providerCut ||
    params.noCharge ||
    (!params.wireCharge && !v1CallDeliveredOutput(params.outputChars, usage))
  ) {
    logger.info(`[${params.logTag}] Call not billed`, {
      model: model.id,
      inputTokens,
      outputTokens,
      usageReported: usage !== undefined,
      providerCut,
    });
    return {
      inputTokens,
      outputTokens,
      cachedInputTokens,
      cacheWriteTokens,
      reasoningTokens: usage?.reasoningTokens ?? 0,
      credits: 0,
    };
  }
  // Same rule as chat turns: OpenRouter per-token models bill the call's
  // real upstream cost x markup; a call without a reported cost (stream cut,
  // provider omitted it) falls back to the listed token price with a warning.
  const { credits: cost, upstreamCost } =
    params.wireCharge ??
    TokenAccumulator.chargeSingleCall(
      model,
      {
        inputTokens,
        outputTokens,
        cachedInputTokens,
        cacheWriteTokens,
        hourWriteTokens: usage?.hourWriteTokens,
        requestStartedAt: params.requestStartedAt,
        promptCountKnown:
          usage?.inputTokens !== undefined && usage.inputTokens > 0,
        imageOutputTokens: usage?.imageOutputTokens ?? 0,
      },
      params.providerMetadata,
      logger,
      params.streamOutcome,
      params.shownPrice,
    );
  logger.info(`[${params.logTag}] Call charge`, {
    model: model.id,
    creditCost: cost,
    upstreamCostUsd: upstreamCost?.upstreamCostUsd ?? null,
    upstreamProvider: upstreamCost?.upstreamProvider ?? null,
    billingBasis: upstreamCost?.billingBasis ?? "token_price",
  });
  const { t: creditsT } = creditsScopedTranslation.scopedT(locale);
  const deducted = await CreditRepository.deductCreditsForModelUsage(
    user,
    cost,
    model.id,
    logger,
    creditsT,
    locale,
    upstreamCost,
    model.apiProvider,
    // The lengths go on the row too: without them the ledger cannot say which
    // part of a prompt came from the cache.
    params.wireCharge?.tokenUsage ?? {
      cachedInputTokens,
      cacheWriteTokens,
      ...(usage && { inputTokens, outputTokens }),
    },
    params.wireCharge?.providerJob ??
      (params.providerJobId
        ? { providerJobId: params.providerJobId }
        : undefined),
    params.holdIds,
    undefined,
    params.capId,
    undefined,
    undefined,
    { id: crypto.randomUUID() },
  );
  if (!deducted.success) {
    logger.error(
      `[${params.logTag}] Credit deduction failed after generation`,
      {
        userId: user.id,
        model: model.id,
        cost,
      },
    );
  } else if (!isOwnerMetered(user)) {
    await recordRequestKeySpend(params.request, deducted.data.charged, logger);
  }
  return {
    inputTokens,
    outputTokens,
    cachedInputTokens,
    cacheWriteTokens,
    reasoningTokens: usage?.reasoningTokens ?? 0,
    credits: deducted.success ? deducted.data.charged : 0,
  };
}

/**
 * Charge a call the HTTP caller hung up on, by the rules of a stopped chat
 * answer (errors.ts): the provider's receipt where a chunk named the request,
 * else the low end of the estimate. A receipt that is not written yet settles
 * after the response, once.
 */
export async function billCutOffCall(params: {
  request: Request | undefined;
  requestStartedAt: number;
  holdIds?: readonly string[] | undefined;
  capId?: string | null;
  user: JwtPrivatePayloadType;
  model: ChatModelOption;
  shownPrice: ChatModelOption;
  estimatedInputTokens: number;
  outputChars: number;
  providerRequestId: string | null;
  locale: CountryLanguage;
  logger: EndpointLogger;
  logTag: string;
  /** Injectable for tests. */
  costLookup?: typeof reconcileCutOffStepCost;
}): Promise<V1Totals> {
  const { user, model, locale, logger } = params;
  const lookup = params.costLookup ?? reconcileCutOffStepCost;
  const prompt = cutOffPrompt(params.estimatedInputTokens);
  const stepEstimate = estimateCutOffStepCost(
    model,
    prompt,
    params.outputChars,
    0,
    params.requestStartedAt,
  );
  const totals: V1Totals = {
    inputTokens: prompt.cost.inputTokens,
    outputTokens: stepEstimate.completionTokens,
    cachedInputTokens: 0,
    cacheWriteTokens: 0,
    reasoningTokens: 0,
    credits: 0,
  };
  const settle = async (costResult: CutOffCostResult): Promise<V1Totals> => {
    const { credits, carriedUsd } = chargeCutOffStep(
      model,
      stepEstimate,
      costResult.kind === "reconciled" ? costResult : null,
      params.shownPrice,
    );
    logger.info(`[${params.logTag}] Caller hung up - cut-off call billed`, {
      model: model.id,
      apiProvider: model.apiProvider,
      promptTokens: totals.inputTokens,
      completionTokens: totals.outputTokens,
      creditCost: credits,
      upstreamCostUsd:
        costResult.kind === "reconciled" ? costResult.costUsd : null,
      costLookup: costResult.kind === "unavailable" ? costResult.reason : null,
      estimatedUsd: stepEstimate.estimatedUsd,
      carriedUsd,
      elapsedMs: Date.now() - params.requestStartedAt,
    });
    if (credits <= 0 && !isOwnerMetered(user)) {
      return totals;
    }
    const { t: creditsT } = creditsScopedTranslation.scopedT(locale);
    const deducted = await CreditRepository.deductCreditsForModelUsage(
      user,
      credits,
      model.id,
      logger,
      creditsT,
      locale,
      resolveCutOffUpstreamCost({
        modelConfig: model,
        costResult,
        stepEstimate,
        billsCutOffStep: true,
        shownPrice: params.shownPrice,
      }),
      model.apiProvider,
      { cachedInputTokens: 0, cacheWriteTokens: 0 },
      params.providerRequestId
        ? { providerJobId: params.providerRequestId }
        : undefined,
      params.holdIds,
      undefined,
      params.capId,
      undefined,
      undefined,
      { id: crypto.randomUUID() },
    );
    if (!deducted.success) {
      logger.error(`[${params.logTag}] Credit deduction failed after cut-off`, {
        userId: user.id,
        model: model.id,
        cost: credits,
      });
      return totals;
    }
    if (!isOwnerMetered(user)) {
      await recordRequestKeySpend(
        params.request,
        deducted.data.charged,
        logger,
      );
    }
    return { ...totals, credits: deducted.data.charged };
  };
  const receipt = await lookup({
    apiProvider: model.apiProvider,
    generationId: params.providerRequestId,
  });
  const estimateEvidence = {
    apiProvider: model.apiProvider,
    estimatedCredits: stepEstimate.credits,
    estimatedUsd: stepEstimate.estimatedUsd,
    evidence: { model: model.id, logTag: params.logTag },
    logger,
  };
  if (
    receipt.kind === "reconciled" ||
    (receipt.reason !== "stats-not-ready" && receipt.reason !== "lookup-failed")
  ) {
    if (
      receipt.kind === "unavailable" &&
      receipt.reason === "upstream-request-id"
    ) {
      warnCutOffEstimate(estimateEvidence, receipt, false);
    }
    return settle(receipt);
  }
  const lateSettlement = async (): Promise<void> => {
    try {
      await settle(
        await lateCutOffCostLookup({
          ...estimateEvidence,
          generationId: params.providerRequestId,
          lookup,
        }),
      );
    } catch (error) {
      logger.error(`[${params.logTag}] Late cut-off settlement failed`, {
        model: model.id,
        providerJobId: params.providerRequestId,
        error: parseError(error).message,
      });
    }
  };
  trackPendingDbWork(lateSettlement());
  return totals;
}

function resultChars(result: InferenceResult): number {
  let chars = 0;
  for (const part of result.parts) {
    chars +=
      part.type === "tool-call"
        ? part.name.length + part.arguments.length
        : part.text.length;
  }
  return Math.max(chars, result.text.length);
}

function contentFilterError(
  call: V1Call,
  t: V1T,
  usage: InferenceUsage | undefined,
  providerJobId: string | undefined,
): V1Error {
  call.logger.info(OperationalOutcome.V1_CONTENT_FILTER_REFUSED, {
    logTag: call.logTag,
    model: call.model.id,
    apiProvider: call.model.apiProvider,
    providerModel: call.model.providerModel,
    usageReported: usage !== undefined,
    providerRequestId:
      providerJobId && /^[a-z0-9_.:-]{1,128}$/i.test(providerJobId)
        ? providerJobId
        : null,
  });
  return v1Error(
    400,
    t("openai.upstreamContentFiltered"),
    "invalid_request_error",
    "content_filter",
  );
}

function contentFilterVerdict(httpStatus: number): V1OutcomeVerdict {
  return {
    status: "upstream_error",
    errorClass: "provider_content_filter",
    errorCode: "content_filter",
    httpStatus,
  };
}

/** Non-streaming run: generate, bill, return the neutral result + totals. */
/**
 * The call's provider account is held (spend cap, balance: the provider
 * wrapper recorded and logged the refusal once, route-stall-breaker.ts) and
 * resolveV1Model found no other route: answer 503 + Retry-After without an
 * upstream request. Nothing is billed.
 */
/** Upstream failure classes our provider account refusals arrive as. */
const RATE_LIMITED_CLASS = "upstream_http_429";
const HELD_ACCOUNT_FAILURE_CLASSES: ReadonlySet<string> = new Set([
  "upstream_http_402",
  RATE_LIMITED_CLASS,
]);

function providerAccountHoldRefusal(call: V1Call, t: V1T): V1Error | undefined {
  const hold = activeProviderAccountHold(call.inference.model.apiProvider);
  if (!hold) {
    return undefined;
  }
  const retryAfterSeconds = providerAccountHoldRetryAfterSeconds(hold);
  call.logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
    source: call.logTag,
    model: call.model.id,
    apiProvider: call.inference.model.apiProvider,
    holdReason: hold.reason,
    retryAfterSeconds,
  });
  call.outcome?.settle({
    status: "provider_budget",
    errorClass:
      hold.reason === "spend-cap" ? "provider_budget" : "provider_balance",
    errorCode: "model_overloaded",
    httpStatus: 503,
  });
  return providerAccountHoldError(retryAfterSeconds, t);
}

/**
 * An upstream 429. Our provider key's spend cap while the provider wrapper
 * holds the account was already logged there once per episode: count it.
 * Any other 429 (a caller's or provider's rate limit) stays a warning.
 */
function logUpstreamRateLimit(
  call: V1Call,
  apiProvider: string,
  rateLimit: UpstreamRateLimit,
  rateLimitPhase: "completion" | "first-stream-event" | "opening-stream",
  failoverBlockedBy: FailoverBlock | undefined,
): boolean {
  const providerAccountHeld =
    rateLimit.providerBudgetExhausted === true &&
    activeProviderAccountHold(apiProvider) !== undefined;
  const meta = {
    model: call.model.id,
    apiProvider,
    retryAfter: rateLimit.retryAfter,
    rateLimitPhase,
    failoverBlockedBy,
    refusalDetail: {
      providerBudgetExhausted: rateLimit.providerBudgetExhausted,
      modelOverloaded: rateLimit.modelOverloaded,
      supplierReceipt: rateLimit.supplierReceipt ?? null,
    },
  };
  if (providerAccountHeld) {
    call.logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
      source: call.logTag,
      ...meta,
    });
  } else {
    call.logger.warn(`[${call.logTag}] Upstream rate limited`, meta);
  }
  return providerAccountHeld;
}

const OVERLOADED_CLASS = "upstream_model_overloaded";
const HOST_OUT_CLASSES: ReadonlySet<string> = new Set([
  OVERLOADED_CLASS,
  "upstream_stream_busy",
]);
/** Our account at the provider was found empty before this call was sent. */
const ACCOUNT_HELD_CLASS = "provider_account_held";

/** The host itself failed (chat's reading of a status: hostFailureKind). */
function isHostDown(failureClass: string): boolean {
  const status = /^upstream_(?:stream_)?http_(\d{3})$/.exec(failureClass)?.[1];
  return status
    ? hostFailureKind(Number(status)) !== null
    : failureClass === UPSTREAM_UNREACHABLE ||
        failureClass === ACCOUNT_HELD_CLASS ||
        HOST_OUT_CLASSES.has(failureClass);
}

/** A dear host comes last, after a host that stayed out through its retries. */
function dearHostRule(failureClass: string): DearHostRule | undefined {
  if (!isHostDown(failureClass)) {
    return undefined;
  }
  return HOST_OUT_CLASSES.has(failureClass) ||
    /^upstream_(?:stream_)?http_5\d\d$/.test(failureClass)
    ? "last"
    : "within-daily-loss";
}

/**
 * Upstream availability failures a call fails over on when nothing was
 * forwarded yet. Content filters and client aborts keep their own handling.
 */
function isUpstreamAvailabilityFailure(
  failureClass: string | undefined,
  message: string,
): boolean {
  if (failureClass === UPSTREAM_PROVIDER_POLICY_UNAVAILABLE) {
    return true;
  }
  return (
    failureClass !== undefined &&
    (isHostDown(failureClass) ||
      failureClass === "upstream_model_unavailable" ||
      isRegionRefusal(failureClass, message)) &&
    providerErrorTranslationKey(message) !== "errors.contentFiltered"
  );
}

/**
 * A route's 403 "Service is not available in your region."
 * (restricted_jurisdiction): nothing was served, the next route can take it.
 * Same rule as the chat turn's route failover (c98ef5f3eb); prod 12-19 08:50
 * OG28-AINKFdcJYZq: NanoGPT refused a /v1 stream this way and the caller got
 * "Stream failed" although the model has other routes.
 */
function isRegionRefusal(failureClass: string, message: string): boolean {
  return (
    /^upstream_(?:stream_)?http_403$/.test(failureClass) &&
    isRouteRegionRefusal(403, message)
  );
}

/**
 * The call moved to the model's next route after `call`'s route failed with
 * an availability failure before any output (prod 2026-12-15: OpenUncensored
 * answered 503 upstream_unavailable on three attempts and the API caller got
 * "Stream failed" while the model had five other routes). Keeps the caller's
 * signals (account revocation watch included). The failed provider's own
 * error row stays, or is written here if its wrapper wrote none; this
 * request's move is info with its evidence.
 */
async function failoverCall(
  call: V1Call,
  failureClass: string,
  phase: "completion" | "opening-stream",
  receipt?: ReturnType<typeof upstreamFailureReceipt>,
): Promise<V1Call | FailoverBlock> {
  if (!call.nextRoute) {
    return "no-eligible-route";
  }
  const next = await call.nextRoute(dearHostRule(failureClass));
  if (typeof next === "string") {
    return next;
  }
  if (receipt && !receipt.logged && receipt.pendingKey === undefined) {
    call.logger.error(
      `[${call.logTag}] Provider failed before its answer, the next host takes the call`,
      {
        model: call.model.id,
        apiProvider: call.inference.model.apiProvider,
        providerModel: call.inference.model.providerModel,
        refusalDetail: { failureClass, phase },
        occurrenceEvidence: { providerRequestId: receipt.requestId },
      },
    );
  }
  call.logger.info(
    `[${call.logTag}] Route failover after an upstream failure`,
    {
      model: call.model.id,
      failedProvider: call.inference.model.apiProvider,
      failedProviderModel: call.inference.model.providerModel,
      failureClass,
      phase,
      servingProvider: next.model.apiProvider,
      servingProviderModel: next.model.providerModel,
    },
  );
  return {
    ...next,
    inference: { ...next.inference, abortSignal: call.inference.abortSignal },
    requestSignal: call.requestSignal,
  };
}

export async function runV1Generate(
  call: V1Call,
  runner: InferenceRunner,
  t: V1T,
): Promise<
  | { ok: true; result: InferenceResult; totals: V1Totals }
  | { ok: false; error: V1Error }
> {
  if (activeProviderAccountHold(call.inference.model.apiProvider)) {
    const next = await failoverCall(call, ACCOUNT_HELD_CLASS, "completion");
    if (typeof next !== "string") {
      return await runV1Generate(next, runner, t);
    }
  }
  const heldRefusal = providerAccountHoldRefusal(call, t);
  if (heldRefusal) {
    return { ok: false, error: heldRefusal };
  }
  const reservation = await call.reserve?.();
  if (reservation && "error" in reservation) {
    return { ok: false, error: reservation.error };
  }
  // The provider needs to know WHY the call stopped: a bare request signal
  // carries no reason, so a caller that hung up looked like a transport
  // failure of the provider (prod 1ab51364 2026-12-09 05:48, "[OpenUncensored]
  // Chat attempt has no charge evidence" at warn plus "Inference failed" at
  // error for a request the caller abandoned after 17 s).
  const requestSignal = call.inference.abortSignal;
  const hangUp = new AbortController();
  const callerHungUp = (): boolean =>
    (call.requestSignal ?? call.inference.abortSignal)?.aborted === true;
  let dispatched = false;
  const onRequestAbort = (): void => {
    if (
      dispatched &&
      callerHungUp() &&
      FINISHES_ABANDONED_COMPLETIONS.has(call.inference.model.apiProvider)
    ) {
      return;
    }
    if (!hangUp.signal.aborted) {
      hangUp.abort(
        new StreamAbortError(
          AbortReason.CLIENT_DISCONNECTED,
          undefined,
          "request-signal",
        ),
      );
    }
  };
  if (requestSignal?.aborted) {
    onRequestAbort();
  } else {
    requestSignal?.addEventListener("abort", onRequestAbort, { once: true });
  }
  const settleDisconnected = (): void => {
    call.outcome?.settle({
      status: "aborted",
      errorClass: "client_disconnect",
      errorCode: null,
      httpStatus: 502,
    });
    // The caller closed the connection while the model was still working.
    // Nobody is left to read an answer; what ran is billed and the
    // outcome row says "aborted". A fault of ours would not set the flag.
    call.logger.info(OperationalOutcome.V1_CALLER_DISCONNECTED, {
      source: call.logTag,
      model: call.model.id,
      apiProvider: call.inference.model.apiProvider,
      refusalDetail: { failureClass: "client_disconnect" },
    });
  };
  try {
    dispatched = !hangUp.signal.aborted;
    const result = await runner.generate({
      ...call.inference,
      maxOutputTokens: reservation
        ? reservation.maxOutputTokens
        : call.inference.maxOutputTokens,
      abortSignal: hangUp.signal,
    });
    let finishReason = result.finishReason;
    if (finishReason === "content_filter") {
      // Some providers attach this finish reason to a delivered answer.
      if (result.text.trim() === "" && result.toolCalls.length === 0) {
        await call.bill(
          result.usage,
          0,
          result.providerMetadata,
          result.providerJobId,
          true,
        );
        const error = contentFilterError(
          call,
          t,
          result.usage,
          result.providerJobId,
        );
        call.outcome?.settle(contentFilterVerdict(error.status));
        return { ok: false, error };
      }
      finishReason = result.toolCalls.length > 0 ? "tool_calls" : "stop";
    }
    const totals = await call.bill(
      result.usage,
      resultChars(result),
      result.providerMetadata,
      result.providerJobId,
    );
    if (callerHungUp()) {
      settleDisconnected();
    }
    return { ok: true, result: { ...result, finishReason }, totals };
  } catch (error) {
    const receipt = upstreamFailureReceipt(
      error instanceof Error ? error : undefined,
    );
    const answerFrom = async (
      next: V1Call,
    ): ReturnType<typeof runV1Generate> => {
      await call.release?.();
      const answered = await runV1Generate(next, runner, t);
      settlePendingProviderReceipt(receipt.pendingKey, {
        recovered: answered.ok,
      });
      return answered;
    };
    const errorClass = upstreamErrorClass(
      error instanceof Error ? error : undefined,
    );
    if (errorClass === PROVIDER_REQUEST_CONTEXT_CODE) {
      return {
        ok: false,
        error: requestContextError(call.locale ?? defaultLocale),
      };
    }
    const parsedError = parseError(error);
    const { message } = parsedError;
    const rateLimit = extractUpstreamRateLimit(
      error instanceof Error ? error : undefined,
    );
    // Our own stop of the provider call. A call that kept running after the
    // caller left can still fail at the provider: that is not a caller stop.
    const aborted = hangUp.signal.aborted;
    if (
      !aborted &&
      !rateLimit &&
      errorClass !== UPSTREAM_PROVIDER_POLICY_UNAVAILABLE &&
      providerErrorTranslationKey(message) === "errors.contentFiltered"
    ) {
      await call.bill(undefined, 0, undefined, undefined, true);
      const filterError = contentFilterError(call, t, undefined, undefined);
      call.outcome?.settle(contentFilterVerdict(filterError.status));
      return { ok: false, error: filterError };
    }
    // The caller hung up (not an account-ban stop): bill like a cut-off step.
    if (aborted && callerHungUp()) {
      await call.billCutOff();
    } else if (call.model.apiProvider === ApiProvider.OPENUNCENSORED) {
      await call.bill(undefined, 0, undefined);
    }
    if (rateLimit) {
      let failoverBlockedBy: FailoverBlock | undefined;
      if (!aborted && !callerHungUp()) {
        const next = await failoverCall(
          call,
          rateLimit.modelOverloaded ? OVERLOADED_CLASS : RATE_LIMITED_CLASS,
          "completion",
          receipt,
        );
        if (typeof next !== "string") {
          return await answerFrom(next);
        }
        failoverBlockedBy = next;
      }
      const providerAccountHeld = logUpstreamRateLimit(
        call,
        call.inference.model.apiProvider,
        rateLimit,
        "completion",
        failoverBlockedBy,
      );
      const rateLimitError = upstreamRateLimitError(
        rateLimit,
        t,
        providerAccountHeld,
      );
      call.outcome?.settle(rateLimitVerdict(rateLimit, rateLimitError.status));
      return { ok: false, error: rateLimitError };
    }
    const failureClass = aborted ? "client_disconnect" : errorClass;
    let failoverBlockedBy: FailoverBlock | undefined;
    if (
      !aborted &&
      !callerHungUp() &&
      isUpstreamAvailabilityFailure(failureClass, message)
    ) {
      // What the failed route charged is billed above (OpenUncensored).
      const next = await failoverCall(
        call,
        failureClass,
        "completion",
        receipt,
      );
      if (typeof next !== "string") {
        return await answerFrom(next);
      }
      failoverBlockedBy = next;
    }
    // The request that opened a provider account hold (402 balance): the
    // provider wrapper logged it; answer like every held call after it.
    const openingHeldRefusal = HELD_ACCOUNT_FAILURE_CLASSES.has(failureClass)
      ? providerAccountHoldRefusal(call, t)
      : undefined;
    if (openingHeldRefusal) {
      return { ok: false, error: openingHeldRefusal };
    }
    if (aborted) {
      settleDisconnected();
    } else {
      call.outcome?.settle({
        status: "upstream_error",
        errorClass: failureClass,
        errorCode: "upstream_error",
        httpStatus: 502,
      });
      call.logger.error(`[${call.logTag}] Inference failed`, parsedError, {
        model: call.model.id,
        apiProvider: call.inference.model.apiProvider,
        refusalDetail: { failureClass, aborted, failoverBlockedBy },
      });
    }
    return {
      ok: false,
      error: v1Error(
        502,
        t("openai.upstreamFailed", { error: message }),
        "server_error",
        "upstream_error",
        null,
        { [HANDLED_OUTCOME_HEADER]: HANDLED_OUTCOME_EXTERNAL_SERVICE_ERROR },
      ),
    };
  } finally {
    requestSignal?.removeEventListener("abort", onRequestAbort);
    await call.release?.();
  }
}

/** Content events a format encoder renders (finish/error are handled by the loop). */
export type V1ContentEvent = Exclude<
  InferenceStreamEvent,
  { type: "finish" } | { type: "error" }
>;

/** Turns neutral stream events into one wire format's SSE text. */
export interface V1StreamEncoder {
  /** sent before the model runs (e.g. message_start / response.created) */
  start(): string;
  event(event: V1ContentEvent): string;
  /** normal end; the call is already billed */
  finish(finishReason: OpenAiFinishReason, totals: V1Totals): string;
  /** provider error mid-stream; what ran is already billed */
  fail(
    message: string,
    rateLimit: UpstreamRateLimit | undefined,
    result: { totals: V1Totals; error?: V1Error },
  ): string;
  /** keeps idle-timeout clients alive while the model thinks */
  heartbeat(): string;
}

export interface RunV1StreamOptions {
  renderError: V1ErrorRenderer;
  t: V1T;
  /** Called once when the stream ends, fails, or is cancelled (e.g. release concurrency slot). */
  onDone?: () => void;
}

/**
 * Streams one call through an encoder. Bills completed calls and caller cuts.
 * The platform absorbs upstream cuts. If the upstream provider rejects
 * immediately with HTTP 429 before any content is streamed, passes through
 * HTTP 429 with Retry-After and charges nothing.
 */
export async function runV1Stream(
  call: V1Call,
  runner: InferenceRunner,
  encoder: V1StreamEncoder,
  options: RunV1StreamOptions,
): Promise<StreamingResponse> {
  const encoderBytes = new TextEncoder();
  const abort = new AbortController();
  const requestSignal = call.inference.abortSignal;
  let disconnectSource: "request-signal" | "response-body" | undefined;
  const disconnect = (source: NonNullable<typeof disconnectSource>): void => {
    if (!abort.signal.aborted) {
      disconnectSource = source;
      abort.abort(
        new StreamAbortError(
          AbortReason.CLIENT_DISCONNECTED,
          undefined,
          source,
        ),
      );
    }
  };
  const onRequestAbort = (): void => disconnect("request-signal");
  if (requestSignal?.aborted) {
    onRequestAbort();
  } else {
    requestSignal?.addEventListener("abort", onRequestAbort, { once: true });
  }
  let done = false;
  const complete = (): void => {
    if (done) {
      return;
    }
    done = true;
    requestSignal?.removeEventListener("abort", onRequestAbort);
    options.onDone?.();
  };
  const run: InferenceRequest = {
    ...call.inference,
    abortSignal: abort.signal,
  };

  if (
    !abort.signal.aborted &&
    activeProviderAccountHold(call.inference.model.apiProvider)
  ) {
    const next = await failoverCall(call, ACCOUNT_HELD_CLASS, "opening-stream");
    if (typeof next !== "string") {
      requestSignal?.removeEventListener("abort", onRequestAbort);
      return await runV1Stream(next, runner, encoder, options);
    }
  }
  const heldRefusal = providerAccountHoldRefusal(call, options.t);
  if (heldRefusal) {
    complete();
    return options.renderError(heldRefusal);
  }

  const reservation = await call.reserve?.();
  if (reservation && "error" in reservation) {
    complete();
    return options.renderError(reservation.error);
  }
  if (reservation) {
    run.maxOutputTokens = reservation.maxOutputTokens;
  }
  let iterator: AsyncIterator<InferenceStreamEvent> | undefined;
  let firstEvent: InferenceStreamEvent | undefined;
  let firstDone = false;
  let initialFailure: string | undefined;
  let initialFailureClass: string | undefined;
  let initialFailureReceipt:
    | ReturnType<typeof upstreamFailureReceipt>
    | undefined;
  let openingRateLimit: UpstreamRateLimit | undefined;
  let rateLimitPhase: "first-stream-event" | "opening-stream" =
    "first-stream-event";

  try {
    iterator = runner.stream(run)[Symbol.asyncIterator]();
    const first = await iterator.next();
    if (first.done) {
      firstDone = true;
    } else if (first.value.type === "error" && first.value.upstreamRateLimit) {
      openingRateLimit = first.value.upstreamRateLimit;
      initialFailureReceipt = first.value.upstreamReceipt;
    } else {
      firstEvent = first.value;
      if (firstEvent.type === "error") {
        initialFailureReceipt = firstEvent.upstreamReceipt;
      }
    }
  } catch (error) {
    const errorInstance = error instanceof Error ? error : undefined;
    openingRateLimit = extractUpstreamRateLimit(errorInstance);
    rateLimitPhase = "opening-stream";
    initialFailure = parseError(error).message;
    initialFailureClass = upstreamErrorClass(errorInstance);
    initialFailureReceipt = upstreamFailureReceipt(errorInstance);
    firstDone = true;
  }

  const streamFrom = async (next: V1Call): ReturnType<typeof runV1Stream> => {
    await call.release?.();
    requestSignal?.removeEventListener("abort", onRequestAbort);
    const answered = await runV1Stream(next, runner, encoder, options);
    settlePendingProviderReceipt(initialFailureReceipt?.pendingKey, {
      recovered: answered.response.ok,
    });
    return answered;
  };
  /** This request opened the provider account hold; its wrapper logged it. */
  const openedHoldRefusal = async (): Promise<
    StreamingResponse | undefined
  > => {
    const refusal = abort.signal.aborted
      ? undefined
      : providerAccountHoldRefusal(call, options.t);
    if (!refusal) {
      return undefined;
    }
    void iterator?.return?.().catch(() => undefined);
    await call.release?.();
    complete();
    return options.renderError(refusal);
  };

  if (openingRateLimit) {
    void iterator?.return?.().catch(() => undefined);
    if (call.model.apiProvider === ApiProvider.OPENUNCENSORED) {
      await call.bill(undefined, 0, undefined);
    }
    let failoverBlockedBy: FailoverBlock | undefined;
    if (!abort.signal.aborted) {
      const next = await failoverCall(
        call,
        openingRateLimit.modelOverloaded
          ? OVERLOADED_CLASS
          : RATE_LIMITED_CLASS,
        "opening-stream",
        initialFailureReceipt,
      );
      if (typeof next !== "string") {
        return await streamFrom(next);
      }
      failoverBlockedBy = next;
    }
    const held =
      openingRateLimit.providerBudgetExhausted === true
        ? undefined
        : await openedHoldRefusal();
    if (held) {
      return held;
    }
    const providerAccountHeld = logUpstreamRateLimit(
      call,
      run.model.apiProvider,
      openingRateLimit,
      rateLimitPhase,
      failoverBlockedBy,
    );
    await call.release?.();
    complete();
    const rateLimitError = upstreamRateLimitError(
      openingRateLimit,
      options.t,
      providerAccountHeld,
    );
    call.outcome?.settle(
      rateLimitVerdict(openingRateLimit, rateLimitError.status),
    );
    return options.renderError(rateLimitError);
  }

  // Nothing reached the caller yet: an availability failure of this route
  // moves the request to the model's next route.
  const openingFailure =
    firstEvent?.type === "error"
      ? { message: firstEvent.message, errorClass: firstEvent.errorClass }
      : initialFailure === undefined
        ? undefined
        : { message: initialFailure, errorClass: initialFailureClass };
  if (openingFailure?.errorClass === PROVIDER_REQUEST_CONTEXT_CODE) {
    void iterator?.return?.().catch(() => undefined);
    await call.release?.();
    complete();
    return options.renderError(
      requestContextError(call.locale ?? defaultLocale),
    );
  }
  let failoverBlockedBy: FailoverBlock | undefined;
  if (
    openingFailure?.errorClass !== undefined &&
    !abort.signal.aborted &&
    isUpstreamAvailabilityFailure(
      openingFailure.errorClass,
      openingFailure.message,
    )
  ) {
    const next = await failoverCall(
      call,
      openingFailure.errorClass,
      "opening-stream",
      initialFailureReceipt,
    );
    if (typeof next !== "string") {
      void iterator?.return?.().catch(() => undefined);
      if (call.model.apiProvider === ApiProvider.OPENUNCENSORED) {
        await call.bill(undefined, 0, undefined);
      }
      return await streamFrom(next);
    }
    failoverBlockedBy = next;
  }
  if (HELD_ACCOUNT_FAILURE_CLASSES.has(openingFailure?.errorClass ?? "")) {
    const held = await openedHoldRefusal();
    if (held) {
      return held;
    }
  }

  const body = new ReadableStream<Uint8Array>({
    async start(controller): Promise<void> {
      let lastSent = Date.now();
      const send = (text: string): void => {
        if (text === "") {
          return;
        }
        lastSent = Date.now();
        try {
          controller.enqueue(encoderBytes.encode(text));
        } catch {
          // client went away; the loop below stops via abort
        }
      };
      const heartbeat = setInterval(() => {
        if (Date.now() - lastSent >= V1_HEARTBEAT_MS) {
          send(encoder.heartbeat());
        }
      }, V1_HEARTBEAT_MS / 3);

      const output = { chars: 0, hasText: false, hasToolCall: false };
      const terminal: {
        finish?: Extract<InferenceStreamEvent, { type: "finish" }>;
      } = {};
      const failure: {
        message: string | undefined;
        source: "error-event" | "exception" | undefined;
        rateLimit?: UpstreamRateLimit | undefined;
        errorClass?: string | undefined;
        receipt: ReturnType<typeof upstreamFailureReceipt> | undefined;
      } = {
        message: initialFailure,
        source: initialFailure === undefined ? undefined : "exception",
        errorClass: initialFailureClass,
        receipt: initialFailureReceipt,
      };
      let abortedByClient = false;
      let blockedByProvider = false;
      let cutByProvider = initialFailure !== undefined && !abort.signal.aborted;
      let terminalUsageDrain:
        | "finish"
        | "closed"
        | "exception"
        | "timed-out"
        | undefined;

      const processEvent = (event: InferenceStreamEvent): void => {
        if (event.type === "finish") {
          terminal.finish = event;
          return;
        }
        if (event.type === "error") {
          cutByProvider = !abort.signal.aborted;
          failure.message = event.message;
          failure.source = "error-event";
          failure.rateLimit = event.upstreamRateLimit;
          failure.errorClass = event.errorClass;
          failure.receipt = event.upstreamReceipt;
          return;
        }
        call.outcome?.markFirstToken();
        if (event.type === "text" || event.type === "reasoning") {
          output.chars += event.text.length;
          if (event.type === "text" && event.text.trim() !== "") {
            output.hasText = true;
          }
        } else if (event.type === "tool-call-start") {
          output.chars += event.name.length;
        } else if (event.type === "tool-call-delta") {
          output.chars += event.argumentsDelta.length;
        } else if (event.type === "tool-call-end") {
          output.hasToolCall = true;
        }
        send(encoder.event(event));
      };

      try {
        send(encoder.start());
        if (firstEvent !== undefined) {
          processEvent(firstEvent);
        }
        if (!firstDone && failure.message === undefined) {
          try {
            while (true) {
              const next = await iterator?.next();
              if (!next || next.done) {
                break;
              }
              processEvent(next.value);
              if (failure.message !== undefined) {
                break;
              }
            }
          } catch (error) {
            const errorInstance = error instanceof Error ? error : undefined;
            cutByProvider = !abort.signal.aborted;
            failure.rateLimit = extractUpstreamRateLimit(errorInstance);
            failure.message =
              failure.rateLimit?.message ?? parseError(error).message;
            failure.source = "exception";
            failure.errorClass = upstreamErrorClass(errorInstance);
            failure.receipt = upstreamFailureReceipt(errorInstance);
          }
        }
        abortedByClient = abort.signal.aborted;
        if (failure.source === "error-event" && !abortedByClient) {
          const drain = async (): Promise<
            "finish" | "closed" | "exception"
          > => {
            try {
              while (!abort.signal.aborted) {
                const next = await iterator?.next();
                if (!next || next.done || abort.signal.aborted) {
                  break;
                }
                if (next.value.type === "finish") {
                  processEvent(next.value);
                  return "finish";
                }
              }
              return "closed";
            } catch {
              // Keep the original error that the client will see.
              return "exception";
            }
          };
          let timer: ReturnType<typeof setTimeout> | undefined;
          const deadline = new Promise<"timed-out">((resolve) => {
            timer = setTimeout(
              () => resolve("timed-out"),
              STREAM_ERROR_USAGE_GRACE_MS,
            );
          });
          terminalUsageDrain = await Promise.race([drain(), deadline]);
          clearTimeout(timer);
          abortedByClient = abort.signal.aborted;
          if (terminalUsageDrain === "timed-out") {
            abort.abort();
          }
        }
        if (failure.message !== undefined) {
          void iterator?.return?.().catch(() => undefined);
        }
        clearInterval(heartbeat);
        const { usage, providerMetadata, providerJobId } = terminal.finish ?? {
          usage: undefined,
          providerMetadata: undefined,
          providerJobId: undefined,
        };
        const finishReason = terminal.finish?.finishReason ?? "stop";
        const hasAnswer = output.hasText || output.hasToolCall;
        const filterFinish = finishReason === "content_filter";
        blockedByProvider =
          !abortedByClient &&
          !hasAnswer &&
          failure.rateLimit === undefined &&
          failure.errorClass !== UPSTREAM_PROVIDER_POLICY_UNAVAILABLE &&
          (filterFinish ||
            (failure.message !== undefined &&
              providerErrorTranslationKey(failure.message) ===
                "errors.contentFiltered"));
        // A provider block without an answer takes precedence over metered usage.
        const totals =
          blockedByProvider || (filterFinish && !hasAnswer)
            ? await call.bill(usage, 0, providerMetadata, providerJobId, true)
            : await call.bill(
                usage,
                output.chars,
                providerMetadata,
                providerJobId,
                undefined,
                {
                  source: call.logTag,
                  clientDisconnected: abortedByClient,
                  disconnectSource,
                  failureSource: failure.source,
                  finishReason: terminal.finish?.finishReason,
                  providerCut: cutByProvider,
                },
              );
        if (blockedByProvider) {
          const error = contentFilterError(
            call,
            options.t,
            usage,
            providerJobId,
          );
          send(encoder.fail(error.message, undefined, { totals, error }));
        } else if (failure.message !== undefined) {
          const failureRequestId = failure.receipt?.requestId ?? providerJobId;
          const providerRequestId =
            failureRequestId?.match(/^[a-z0-9_.:-]{1,128}$/i)?.[0] ?? null;
          const failureEvidence = {
            model: call.model.id,
            streamFailureEvidence: {
              apiProvider: run.model.apiProvider,
              providerModel: run.model.providerModel,
              promptToolHistory: summarizePromptToolHistory(run.messages),
              offeredToolCount: run.tools?.length ?? 0,
              outputChars: output.chars,
              usageReported: usage !== undefined,
              aborted: abortedByClient,
              disconnectSource,
              failureSource: failure.source,
              upstreamFailureClass: failure.errorClass,
              failoverBlockedBy,
              rateLimitReported: failure.rateLimit !== undefined,
              providerBudgetExhausted:
                failure.rateLimit?.providerBudgetExhausted ?? null,
              rateLimitSupplierReceipt:
                failure.rateLimit?.supplierReceipt ?? null,
              acceptedFirstEvent: firstEvent !== undefined,
              terminalUsageDrain,
              providerRequestId,
              providerCut: cutByProvider,
              creditsBilled: totals.credits,
            },
            occurrenceEvidence: {
              model: call.model.id,
              apiProvider: run.model.apiProvider,
              providerModel: run.model.providerModel,
              upstreamFailureClass: failure.errorClass ?? null,
              providerRequestId,
              failoverBlockedBy: failoverBlockedBy ?? null,
            },
            error: failure.message,
          };
          const supplierReceiptLogged =
            failure.receipt?.logged === true ||
            isProviderRequestFailureLogged(failureRequestId) ||
            isProviderRequestFailureLogged(providerJobId);
          if (supplierReceiptLogged) {
            call.logger.info(
              `[${call.logTag}] Stream failed (supplier receipt recorded)`,
              failureEvidence,
            );
          } else {
            call.logger.error(
              `[${call.logTag}] Stream failed`,
              failureEvidence,
            );
          }
          send(encoder.fail(failure.message, failure.rateLimit, { totals }));
        } else {
          const reportedFinish =
            filterFinish && hasAnswer
              ? output.hasToolCall
                ? "tool_calls"
                : "stop"
              : finishReason;
          send(encoder.finish(reportedFinish, totals));
        }
        // Free the credit holds and the key's concurrency slot before the
        // client sees end-of-stream: a client that opens its next stream on
        // the last byte must not hit its own finished stream's slot (429).
        clearInterval(heartbeat);
        await call.release?.();
        complete();
        try {
          controller.close();
        } catch {
          // already closed by cancel
        }
      } finally {
        clearInterval(heartbeat);
        await call.release?.();
        complete();
        call.outcome?.finishStream(
          blockedByProvider
            ? contentFilterVerdict(200)
            : streamVerdict(
                failure,
                abortedByClient || disconnectSource !== undefined,
                output.chars,
              ),
        );
      }
    },
    cancel(): void {
      disconnect("response-body");
      complete();
    },
  });

  call.outcome?.defer();
  return sseResponse(body);
}

/** Outcome of a stream that started (HTTP 200 already sent). */
function streamVerdict(
  failure: {
    message: string | undefined;
    rateLimit?: UpstreamRateLimit | undefined;
    errorClass?: string | undefined;
  },
  abortedByClient: boolean,
  outputChars: number,
): V1OutcomeVerdict {
  if (abortedByClient) {
    return {
      status: "aborted",
      errorClass: "client_disconnect",
      errorCode: null,
      httpStatus: 200,
    };
  }
  if (failure.message === undefined) {
    return { status: "ok", errorClass: null, errorCode: null, httpStatus: 200 };
  }
  if (failure.rateLimit) {
    return rateLimitVerdict(failure.rateLimit, 200);
  }
  return {
    status: outputChars > 0 ? "cut" : "upstream_error",
    errorClass: failure.errorClass ?? "stream_failed",
    errorCode: "upstream_error",
    httpStatus: 200,
  };
}
