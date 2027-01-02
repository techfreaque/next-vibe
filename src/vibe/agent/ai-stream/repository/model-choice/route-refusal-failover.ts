/**
 * Shared route-refusal failover for chat turns AND compaction: where a
 * refused NanoGPT request continues (the model's next route that is not
 * held) and the one error row per refused request
 * (providers/routing/content-refusal-failover.ts decides WHEN to fail over).
 *
 * Owner 2026-12-11: a provider failure stays an ERROR even when the failover
 * recovered the request; the row is grouped per provider, route and refusal
 * kind and says whether it recovered. Content-policy refusals keep their
 * existing info-level outcome (the provider refused this prompt, not the
 * route), except on an uncensored model: its routes are chosen because they
 * serve it unfiltered, so a filter there is the route failing (see
 * `logRouteRefusalOutcome`).
 */

import "server-only";

import {
  APICallError,
  type LanguageModelV4,
  type LanguageModelV4CallOptions,
} from "@ai-sdk/provider";
import { isAbortError } from "@ai-sdk/provider-utils";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  type DefaultFolderId,
  type ToolExecutionContext,
} from "../../../../core/execution-context";
import { getEnvAvailability } from "../../../availability/env-availability";
import { endedProviderRoute } from "../../../availability/route-availability";
import { messagesUseResourceChannel } from "../../../chat/threads/[threadId]/messages/constants";
import type { Modality } from "../../../models/enum";
import { ApiProvider, apiProviderDisplayNames } from "../../../models/models";
import { ContentLevel } from "../../../skills/enum";
import {
  type ChatModelId,
  type ChatModelOption,
  chatModelOptionsPool,
  findChatModelRouteForUser,
  getChatModelById,
} from "../../models";
import { createUnreportedChatAttemptRecorder } from "../../provider-costs/estimated-attempts";
import { classifyAimlApiRouteRefusal } from "../../providers/aiml-api";
import { classifyComputeCheapRouteRefusal } from "../../providers/compute-cheap";
import { nanoGptHasRouteFailover } from "../../providers/nano-gpt/nano-gpt";
import { openUncensoredHasRouteFailover } from "../../providers/openuncensored/openuncensored";
import {
  classifyGabRouteRefusalPart,
  classifyRouteRefusal,
  classifyRouteRefusalPart,
  type ContentRefusalFailoverTarget,
  endsOnContentRefusal,
  hostGaveUp,
  isHostFailure,
  type RouteRefusalKind,
  type RouteRefusalOutcome,
  withContentRefusalFailover,
} from "../../providers/routing/content-refusal-failover";
import { dearHostLossLeft } from "../../providers/routing/dear-host-budget";
import { endedRouteCode } from "../../providers/routing/ended-route-code";
import { isQuotaRouteShort } from "../../providers/routing/quota-routes";
import {
  activeProviderFamilyHold,
  activeProviderModelHold,
  familyHoldDisplayName,
  formatFamilyHoldEnd,
  isRouteStalled,
  type ProviderFamilyHold,
  type ProviderModelHold,
  recordRouteStall,
  routeStallRequester,
} from "../../providers/routing/route-stall-breaker";
import {
  compareRouteMargin,
  compareRouteRequestCost,
  keepsMarginAtShownPrice,
  routingTokens,
} from "../../providers/routing/shown-price";
import {
  isProviderFailureLogged,
  isProviderRequestFailureLogged,
  markProviderFailureLogged,
  markProviderRequestFailureLogged,
  pendingProviderReceiptKey,
  settlePendingProviderReceipt,
} from "../../providers/wire/provider-failure-receipt";
import type { AiStreamT } from "../../stream/i18n";
import { estimateModelMessageTokens } from "../billing/token-estimator";
import {
  minimumOutputTokens,
  promptFitsContextWindow,
} from "../context/token-budget";
import { upstreamHttpAttempt } from "../errors/error-utils";
import { promptOwesNoAnswer } from "../loop/helpers";
import { recordsOwnAttempts } from "../loop/provider-cut";
import { isStreamAbort } from "../run-state/constants";
import type { TurnTiming } from "../timing/turn-timing";
import { scopedTranslation } from "./i18n";
import { ProviderFactory } from "./infra";

type RouteProvider = ReturnType<typeof ProviderFactory.getProviderForModel>;

/** Where the refused request came from (log evidence only). */
export type RouteRefusalSource = "chat" | "compaction";

interface RouteRefusalContext {
  readonly user: JwtPayloadType;
  readonly logger: EndpointLogger;
  readonly toolExecutionContext: ToolExecutionContext;
  readonly threadId: string | null;
  readonly source: RouteRefusalSource;
  readonly timing?: TurnTiming;
  /** The route whose price the person sees; the refused one if absent. */
  readonly shownPrice?: ChatModelOption;
  /** Hosts that failed this request before the refused one. */
  readonly tried?: readonly ChatModelOption[];
}

/**
 * What may happen with a next host below TARGET_NET_MARGIN at the price shown.
 * It always comes after every host that keeps the margin.
 */
export type DearHostRule = "never" | "within-daily-loss" | "last";

/**
 * The model's next configured route after `failed` refused or failed, for this
 * user: another provider whose route is not held (stall breaker, quota). Shared
 * by chat turns, compaction and /v1 calls (src/v1/shared/execution.ts), so all
 * pick the same route. Undefined when no other route can serve.
 */
export async function nextRouteAfter(
  failed: ChatModelOption,
  user: JwtPayloadType,
  threadId: string | null,
  requiredInputs: boolean | readonly Modality[] = false,
  shown = failed,
  inputTokens?: number,
  {
    tried = [],
    dearHost,
    logger,
    hostTriedAgain = false,
  }: {
    /** Hosts that failed this request before `failed`. */
    tried?: readonly ChatModelOption[];
    /** Absent: the margin orders the hosts and refuses none. */
    dearHost?: DearHostRule;
    /** Names a host below our margin, taken or not. */
    logger?: EndpointLogger;
    /** The refused host gets another try, so "not taken" is not decided yet. */
    hostTriedAgain?: boolean;
  } = {},
): Promise<ChatModelOption | undefined> {
  const modalities: readonly Modality[] =
    requiredInputs === true ? ["image"] : requiredInputs || [];
  const availability = await getEnvAvailability();
  const ended = endedProviderRoute(failed, availability);
  const isUnsuitable = (option: ChatModelOption): boolean =>
    (option.apiProvider === failed.apiProvider &&
      (!ended || option.providerModel === failed.providerModel)) ||
    tried.some((host) => host.apiProvider === option.apiProvider) ||
    (inputTokens !== undefined &&
      !promptFitsContextWindow(
        inputTokens,
        option.contextWindow,
        minimumOutputTokens(option.maxOutputTokens),
      )) ||
    modalities.some((modality) => !option.inputs.includes(modality)) ||
    isRouteStalled(option, undefined, threadId ?? undefined) ||
    isQuotaRouteShort(option, null);
  const tokens = routingTokens(inputTokens);
  // Hosts that keep the margin come first: a first one below it is the last.
  const next = findChatModelRouteForUser(
    failed.id,
    user,
    availability,
    isUnsuitable,
    compareRouteRequestCost(tokens),
    compareRouteMargin(shown, tokens),
  );
  if (!next || !dearHost || keepsMarginAtShownPrice(next, shown, tokens)) {
    return next;
  }
  const taken =
    dearHost === "last" ||
    (dearHost === "within-daily-loss" && (await dearHostLossLeft()));
  if (!taken && hostTriedAgain) {
    return undefined;
  }
  logger?.warn(
    taken
      ? "[Route failover] Next host asked below our margin at the price shown"
      : "[Route failover] Next host not asked: below our margin at the price shown",
    {
      model: failed.id,
      failedProvider: failed.apiProvider,
      dearProvider: next.apiProvider,
      dearProviderModel: next.providerModel,
      shownProvider: shown.apiProvider,
      threadId,
    },
  );
  return taken ? next : undefined;
}

/**
 * A wider-context route of the SAME model when the current route's context
 * window cannot fit `inputTokens` (prod 2026-12-21 d8L0nDBW: DeepSeek V4.1
 * Flash 1214 on NanoGPT dealignai with 262,144 context refused a 266,198-token
 * prompt while sibling 1,000,000-token routes of the same model were available).
 */
export async function nextWiderContextRoute(
  current: ChatModelOption,
  inputTokens: number,
  user: JwtPayloadType,
  threadId: string | null,
  needsImageInput = false,
  shown = current,
): Promise<ChatModelOption | undefined> {
  const isUnsuitable = (option: ChatModelOption): boolean =>
    (option.apiProvider === current.apiProvider &&
      option.providerModel === current.providerModel) ||
    !promptFitsContextWindow(
      inputTokens,
      option.contextWindow,
      minimumOutputTokens(option.maxOutputTokens),
    ) ||
    (needsImageInput && !option.inputs.includes("image")) ||
    isRouteStalled(option, undefined, threadId ?? undefined) ||
    isQuotaRouteShort(option, null);
  return findChatModelRouteForUser(
    current.id,
    user,
    await getEnvAvailability(),
    isUnsuitable,
    compareRouteRequestCost(routingTokens(inputTokens)),
    compareRouteMargin(shown, routingTokens(inputTokens)),
  );
}

/**
 * A dear host is the last resort after a first host that gave up. Behind the
 * other providers, and after a second host, it needs room in the daily loss.
 */
function dearHostRule(
  refused: ChatModelOption,
  kind: RouteRefusalKind,
  error: Error,
  tried: readonly ChatModelOption[],
): DearHostRule | undefined {
  if (!isHostFailure(kind)) {
    return undefined;
  }
  const readsEveryStatus =
    refused.apiProvider === ApiProvider.AIMLAPI ||
    refused.apiProvider === ApiProvider.COMPUTE_CHEAP;
  return tried.length === 0 &&
    hasRouteRefusalFailover(refused) &&
    (readsEveryStatus || hostGaveUp(error))
    ? "last"
    : "within-daily-loss";
}

/**
 * The route a refusal of `refused` continues on: the model's next configured
 * route that is not held, for this user. `onServing` runs when the next
 * route takes the request (ContentRefusalFailoverTarget.onFailover) so the
 * caller bills and records that route.
 */
export async function resolveRouteRefusalFailover(
  refused: ChatModelOption,
  kind: RouteRefusalKind,
  context: RouteRefusalContext,
  onServing: (next: ChatModelOption, provider: RouteProvider) => void,
  error: Error,
  options?: LanguageModelV4CallOptions,
  hostTriedAgain?: boolean,
): Promise<
  (ContentRefusalFailoverTarget & { route: ChatModelOption }) | undefined
> {
  if (kind === "content-policy" && endsOnContentRefusal(refused)) {
    return undefined;
  }
  const { user, logger, threadId, source, tried = [] } = context;
  const requiredInputs = new Set<Modality>();
  for (const message of options?.prompt ?? []) {
    if (!Array.isArray(message.content)) {
      continue;
    }
    for (const part of message.content) {
      if (part.type !== "file") {
        continue;
      }
      const modality = part.mediaType.split("/", 1)[0]?.toLowerCase();
      if (
        modality === "image" ||
        modality === "audio" ||
        modality === "video"
      ) {
        requiredInputs.add(modality);
      }
    }
  }
  const shown = context.shownPrice ?? refused;
  const inputTokens = options && estimateModelMessageTokens(options.prompt);
  const next = await nextRouteAfter(
    refused,
    user,
    threadId,
    [...requiredInputs],
    shown,
    inputTokens,
    {
      tried,
      dearHost: dearHostRule(refused, kind, error, tried),
      logger,
      hostTriedAgain,
    },
  );
  if (!next) {
    logger.info("[AI Stream] Route refusal: no other route", {
      kind,
      source,
      model: refused.id,
      apiProvider: refused.apiProvider,
      providerModel: refused.providerModel,
      threadId,
    });
    return undefined;
  }
  const provider = ProviderFactory.getProviderForModel(
    next,
    logger,
    context.toolExecutionContext,
    undefined,
    source === "chat" ? "chat-stream" : undefined,
    context.timing,
  );
  const nextModel = provider.chat(next.providerModel);
  if (nextModel.specificationVersion !== "v4") {
    return undefined;
  }
  // The next host may be down too: its own wrapper asks the one after it. It
  // can move before this host is reported as serving, so its report waits.
  let serving = false;
  const reportsAfter: Array<() => void> = [];
  const model = withRouteRefusalFailover(
    nextModel,
    next,
    { ...context, shownPrice: shown, tried: [...tried, refused] },
    (later, laterProvider) => {
      const report = (): void => onServing(later, laterProvider);
      if (serving) {
        report();
      } else {
        reportsAfter.push(report);
      }
    },
  );
  const dear = !keepsMarginAtShownPrice(
    next,
    shown,
    routingTokens(inputTokens),
  );
  return {
    route: next,
    model,
    maxOutputTokens: next.maxOutputTokens,
    sameHostFirst: dear,
    onFailover: (): void => {
      logger.info("[AI Stream] Route refusal: request sent to the next route", {
        kind,
        source,
        model: refused.id,
        refusedProvider: refused.apiProvider,
        refusedProviderModel: refused.providerModel,
        servingProvider: next.apiProvider,
        servingProviderModel: next.providerModel,
        threadId,
      });
      const requester = threadId ?? routeStallRequester(logger);
      if (
        isHostFailure(kind) &&
        // One prompt can come back empty from a host that serves every other.
        kind !== "upstream-empty-response" &&
        // Without a requester one failed request would hold it for everyone.
        requester !== undefined &&
        // The next message asks the first host again before a dear one.
        !dear &&
        !isRouteStalled(refused, undefined, requester)
      ) {
        // The person's next message starts on a host that answers.
        recordRouteStall(refused.apiProvider, refused.providerModel, {
          kind: "provider-unavailable",
          requester,
        });
      }
      serving = true;
      onServing(next, provider);
      for (const report of reportsAfter.splice(0)) {
        report();
      }
    },
  };
}

/** Providers whose fetch wrapper logs every SDK-retried request's outcome. */
const PROVIDERS_WITH_RETRY_RECEIPTS: ReadonlySet<ApiProvider> = new Set([
  ApiProvider.NANO_GPT,
  ApiProvider.OPENUNCENSORED,
]);

/**
 * One row per refused request. A paused model family is a provider failure:
 * ERROR, recovered or not. A content-policy refusal stays info (the provider
 * refused this prompt under its rules; the chat turn maps it to its
 * content-filter outcome when no route took it), except on an uncensored
 * model: we add no filter and list those routes as unfiltered, so a safety
 * filter there is the route failing, an ERROR grouped per provider and route.
 * Prod 2026-12-17 06:03 (IDDepH8IVg_TdrDO): NanoGPT answered the DealignAI
 * Qwen4 abliterated route with 400 content_policy_violation "Your prompt was
 * blocked by safety filters" (we never send NanoGPT's opt-in `moderation`
 * header). NanoGPT is the only provider listing that checkpoint, so there was
 * no next route; a model with another route continues there.
 */
export function logRouteRefusalOutcome(
  refused: ChatModelOption,
  outcome: RouteRefusalOutcome,
  context: Pick<
    RouteRefusalContext,
    "logger" | "threadId" | "source" | "timing"
  >,
  next: ChatModelOption | undefined,
  /** The refused request only followed up on renames after the answer. */
  promptOwedNoAnswer = false,
): void {
  const hold =
    outcome.kind === "model-family-restricted"
      ? activeProviderFamilyHold(refused.apiProvider, refused.providerModel)
      : undefined;
  const metadata = {
    kind: outcome.kind,
    source: context.source,
    apiProvider: refused.apiProvider,
    providerModel: refused.providerModel,
    recovered: outcome.recovered,
    ending: outcome.ending,
    // The row's sample is the latest event only; this names each one.
    occurrenceEvidence: {
      model: refused.id,
      apiProvider: refused.apiProvider,
      providerModel: refused.providerModel,
      ending: outcome.ending,
      recovered: outcome.recovered,
      source: context.source,
    },
    providerStepEvidence: {
      model: refused.id,
      threadId: context.threadId,
      heldUntil: hold ? new Date(hold.until).toISOString() : null,
      familyLabel: hold?.familyLabel ?? null,
      nextRouteError: outcome.nextError?.message.slice(0, 300) ?? null,
      refusedAttempt: APICallError.isInstance(outcome.error)
        ? upstreamHttpAttempt(outcome.error)
        : null,
      refusedStream: outcome.refusedStream ?? null,
      nextRoute: next
        ? { apiProvider: next.apiProvider, providerModel: next.providerModel }
        : null,
      replacementStream: outcome.replacementStream ?? null,
      brokenAnswerChars: outcome.brokenAnswer?.outputChars ?? null,
      attemptMs: context.timing?.stepAttemptMs() ?? null,
      nextAttempt: APICallError.isInstance(outcome.nextError)
        ? upstreamHttpAttempt(outcome.nextError)
        : null,
    },
  };
  const pendingReceipt = pendingProviderReceiptKey(outcome.error);
  const providerReceiptPending =
    pendingReceipt !== undefined && isHostFailure(outcome.kind);
  if (outcome.ending !== "no-other-route" && !outcome.sdkRetries) {
    // Only an alternate route takes the receipt over. Where the SDK still
    // retries, the provider records whether that succeeded.
    settlePendingProviderReceipt(pendingReceipt, {
      recovered: outcome.recovered,
    });
  }
  const refusedFailureLogged = isProviderFailureLogged(outcome.error);
  const replacement = outcome.replacementStream;
  if (
    !promptOwedNoAnswer &&
    outcome.ending === "next-route-empty" &&
    next &&
    replacement &&
    (refusedFailureLogged || providerReceiptPending)
  ) {
    // The first provider records its own failure. Attribute the empty reply
    // to the provider that served it, and give the finalizer the same receipt.
    if (
      isProviderRequestFailureLogged(replacement.responseId) ||
      isProviderRequestFailureLogged(replacement.requestId)
    ) {
      context.logger.info(
        "[Route failover] Both provider failures already recorded",
        metadata,
      );
      return;
    }
    context.logger.error(
      "[Route failover] Replacement provider returned no answer",
      {
        ...metadata,
        kind: "upstream-empty-response",
        apiProvider: next.apiProvider,
        providerModel: next.providerModel,
      },
    );
    markProviderRequestFailureLogged(replacement.responseId);
    markProviderRequestFailureLogged(replacement.requestId);
    return;
  }
  if (outcome.recovered && providerReceiptPending) {
    // The failed request still belongs to the provider's retry receipt.
    context.logger.info(
      "[Route failover] Recovered a provider failure with a pending receipt",
      metadata,
    );
    return;
  }
  if (
    (outcome.kind === "insufficient-balance" ||
      outcome.kind === "model-unavailable" ||
      outcome.kind === "request-rejected" ||
      outcome.kind === "upstream-overloaded" ||
      outcome.kind === "provider-unreachable" ||
      outcome.kind === "answer-interrupted" ||
      outcome.kind === "upstream-empty-response") &&
    outcome.ending === "next-route-failed" &&
    (refusedFailureLogged || providerReceiptPending) &&
    isProviderFailureLogged(outcome.nextError)
  ) {
    // Both provider adapters own their respective failures. Keep the
    // relationship even when NanoGPT still has to flush its retry receipt.
    context.logger.info(
      providerReceiptPending
        ? "[Route failover] Both providers own the failure receipts"
        : "[Route failover] Both provider failures already recorded",
      metadata,
    );
    return;
  }
  if (
    (outcome.ending === "no-other-route" || outcome.recovered) &&
    refusedFailureLogged
  ) {
    // The failed request already has a provider error row. A successful
    // replacement or lack of an alternate is the routing outcome for that
    // same request. A failing replacement still needs its own failure record.
    context.logger.info(
      outcome.recovered
        ? "[Route failover] Recovered the recorded provider failure"
        : "[Route failover] No other route for the recorded provider failure",
      metadata,
    );
    return;
  }
  // One event, one row: with no other route the AI SDK retries the same
  // route, and the provider's own retry receipt ("[NanoGPT] API Error" with
  // retryEvidence, or the turn's "Failed after N attempts") reports whether
  // it recovered. Logging "not recovered" here before that retry ran gave the
  // same request a second, contradicting error row (prod 2026-12-18 04:19,
  // UZctLj2k3qGcI-em next to wewZA15oJ9m8jY0n: NanoGPT 503
  // all_fallbacks_failed, recovered by the SDK retry 2.4 s later).
  // OpenRouter and the other routes outside `hasRouteRefusalFailover` report
  // a request that stays unanswered through the turn's own error row.
  // Elsewhere this row is the failure's only record and stays an error.
  if (
    outcome.ending === "no-other-route" &&
    outcome.sdkRetries === true &&
    (PROVIDERS_WITH_RETRY_RECEIPTS.has(refused.apiProvider) ||
      !hasRouteRefusalFailover(refused))
  ) {
    context.logger.info(
      "[Route failover] No other route: the same route is retried",
      metadata,
    );
    return;
  }
  if (outcome.kind === "answer-interrupted") {
    context.logger.error(
      outcome.ending === "next-route-failed"
        ? "[Route failover] Provider broke off an answer and the next route failed"
        : "[Route failover] Provider broke off an answer",
      metadata,
    );
    if (outcome.ending === "no-other-route") {
      // The same failed part reaches the chat loop, which must not open a
      // second group for it.
      markProviderRequestFailureLogged(outcome.refusedStream?.responseId);
    }
    return;
  }
  if (outcome.kind === "model-family-restricted") {
    context.logger.error(
      "[Route failover] Provider paused the model family",
      metadata,
    );
    return;
  }
  if (outcome.kind === "model-unavailable") {
    context.logger.error(
      "[Route failover] Provider does not serve the model on this route",
      metadata,
    );
    return;
  }
  if (outcome.kind === "upstream-overloaded") {
    context.logger.error(
      "[Route failover] Provider overloaded on route",
      metadata,
    );
    return;
  }
  if (outcome.kind === "upstream-empty-response") {
    if (outcome.ending === "no-other-route") {
      context.logger.error(
        "[Route failover] Provider returned an empty response with no eligible replacement",
        metadata,
      );
      // The stream passes the same failed part to the chat loop. Let it
      // correlate the receipt before it classifies the terminal error.
      markProviderRequestFailureLogged(outcome.refusedStream?.requestId);
      markProviderRequestFailureLogged(outcome.refusedStream?.responseId);
      return;
    }
    if (outcome.ending === "next-route-failed") {
      // The first provider returned an empty response. The replacement can
      // fail differently, such as a 403 after a NanoGPT 502, and may not
      // have written its own receipt.
      context.logger.error(
        "[Route failover] Replacement route failed after an empty response",
        {
          ...metadata,
          apiProvider: next?.apiProvider ?? refused.apiProvider,
          providerModel: next?.providerModel ?? refused.providerModel,
        },
      );
      return;
    }
    // Prod 2026-12-18 11:02 XWzs9e8mACe9ARgP: GPT-6.1 Terra had written the
    // answer and renamed the thread; NanoGPT answered the empty close with
    // 502 empty_response and AI/ML API closed empty too. Nothing was owed,
    // so both routes answered correctly (promptOwesNoAnswer).
    if (
      promptOwedNoAnswer &&
      outcome.ending === "next-route-empty" &&
      (outcome.replacementStream?.textChars ?? 0) === 0
    ) {
      context.logger.info(
        "[Route failover] Empty close after the written answer: nothing was owed",
        metadata,
      );
      return;
    }
    context.logger.error(
      "[Route failover] Provider returned repeated empty responses",
      metadata,
    );
    return;
  }
  if (outcome.kind === "insufficient-balance") {
    context.logger.error(
      "[Route failover] Provider account balance too low",
      metadata,
    );
    return;
  }
  if (outcome.kind === "request-rejected") {
    context.logger.error(
      "[Route failover] Provider rejected the request on route",
      metadata,
    );
    return;
  }
  if (outcome.kind === "region-restricted") {
    context.logger.error(
      "[Route failover] Provider refused our region on route",
      metadata,
    );
    return;
  }
  if (outcome.kind === "provider-unreachable") {
    context.logger.error(
      "[Route failover] Provider unavailable on route",
      metadata,
    );
    return;
  }
  // The next route threw before any provider answered (request conversion,
  // a local hold, no connection): our failover failed, not the provider's
  // refusal. Logged as such, so the refusal is not the only trace of it.
  if (
    outcome.ending === "next-route-failed" &&
    outcome.nextError !== null &&
    outcome.replacementStream === undefined &&
    !APICallError.isInstance(outcome.nextError) &&
    // A stop or closed client while the next route started is no failure.
    !isAbortError(outcome.nextError) &&
    !isStreamAbort(outcome.nextError)
  ) {
    context.logger.error(
      "[Route failover] Next route failed before its provider answered",
      metadata,
    );
    return;
  }
  if (refused.content === ContentLevel.UNCENSORED) {
    const { refusedAttempt, nextAttempt } = metadata.providerStepEvidence;
    context.logger.error(
      "[Route failover] Provider filtered an uncensored route",
      {
        ...metadata,
        // A later sample must never overwrite which providers refused a request.
        occurrenceEvidence: {
          providerRequestId:
            refusedAttempt?.providerRequestId ??
            outcome.refusedStream?.requestId?.match(
              /^[a-z0-9_.:-]{1,128}$/i,
            )?.[0] ??
            null,
          upstreamStatus: refusedAttempt?.status ?? null,
          upstreamCode: refusedAttempt?.code ?? null,
          replacementProvider: next?.apiProvider ?? null,
          replacementProviderModel: next?.providerModel ?? null,
          replacementRequestId:
            nextAttempt?.providerRequestId ??
            replacement?.requestId?.match(/^[a-z0-9_.:-]{1,128}$/i)?.[0] ??
            null,
          replacementStatus: nextAttempt?.status ?? null,
          replacementCode: nextAttempt?.code ?? null,
          replacementFinish: replacement?.finishReason ?? null,
          recovered: outcome.recovered,
          ending: outcome.ending,
        },
      },
    );
    return;
  }
  context.logger.info(
    "[Route failover] Content-policy refusal outcome",
    metadata,
  );
}

/** Runs that work through whole turns: asking again would repeat their work. */
const RUNS_WHOLE_TURNS: ReadonlySet<ApiProvider> = new Set([
  ApiProvider.CLAUDE_CODE,
  ApiProvider.NATIVE_AGENT,
  ApiProvider.UNBOTTLED,
]);

/** Whether a broken answer of this route may be asked for again. */
export function continuesBrokenAnswers(
  route: Pick<ChatModelOption, "apiProvider">,
): boolean {
  return !RUNS_WHOLE_TURNS.has(route.apiProvider);
}

/** Providers whose wire layer has already asked the same host again. */
const RESENDS_ITSELF: ReadonlySet<ApiProvider> = new Set([
  ApiProvider.OPENROUTER,
  ApiProvider.NANO_GPT,
  ApiProvider.OPENUNCENSORED,
  ApiProvider.GAB_AI,
  ApiProvider.UNCENSORED_AI,
]);

/** Routes whose content refusals go to the model's next route as well. */
export function hasRouteRefusalFailover(
  route: Pick<ChatModelOption, "apiProvider">,
): boolean {
  return (
    route.apiProvider === ApiProvider.NANO_GPT ||
    route.apiProvider === ApiProvider.GAB_AI ||
    route.apiProvider === ApiProvider.VENICE_AI ||
    route.apiProvider === ApiProvider.AIMLAPI ||
    route.apiProvider === ApiProvider.COMPUTE_CHEAP
  );
}

/**
 * A content refusal on an uncensored model's route that the refusal failover
 * already logged as an ERROR ("Provider filtered an uncensored route"): the
 * chat turn's own error-part line is evidence next to it, not a second row.
 */
export function isLoggedUncensoredRouteFilter(
  route: Pick<ChatModelOption, "apiProvider" | "content">,
): boolean {
  return (
    route.content === ContentLevel.UNCENSORED && hasRouteRefusalFailover(route)
  );
}

/**
 * Wrap a route's model so that a host that fails before the first word hands
 * the request to the model's next host, and that one to the host after it.
 * Every provider's failures count (`classifyRouteRefusal`). A content refusal
 * moves once, and only from the routes of `hasRouteRefusalFailover`.
 */
export function withRouteRefusalFailover(
  routeModel: LanguageModelV4,
  refused: ChatModelOption,
  context: RouteRefusalContext,
  onServing: (next: ChatModelOption, provider: RouteProvider) => void,
): LanguageModelV4 {
  const firstHost = !context.tried?.length;
  const movesContentRefusals = firstHost && hasRouteRefusalFailover(refused);
  const continuesOnItsOwn =
    nanoGptHasRouteFailover(routeModel) ||
    openUncensoredHasRouteFailover(routeModel);
  let nextRoute: ChatModelOption | undefined;
  let promptOwedNoAnswer = false;
  return withContentRefusalFailover(
    routeModel,
    async (kind, options, error, hostTriedAgain) => {
      if (APICallError.isInstance(error) && !isProviderFailureLogged(error)) {
        const code = endedRouteCode(error.statusCode, error.responseBody);
        if (code) {
          const { recordEndedRoute } =
            await import("../../providers/routing/ended-route-state");
          if (
            await recordEndedRoute(
              refused.apiProvider,
              refused.providerModel,
              code,
              context.logger,
            )
          ) {
            markProviderFailureLogged(error);
          }
        }
      }
      promptOwedNoAnswer = promptOwesNoAnswer(options.prompt);
      const target = await resolveRouteRefusalFailover(
        refused,
        kind,
        context,
        (route, provider) => {
          nextRoute = route;
          onServing(route, provider);
        },
        error,
        options,
        hostTriedAgain,
      );
      // The outcome names the route it asked, also one that never served.
      nextRoute = target?.route ?? nextRoute;
      return target;
    },
    (outcome) => {
      logRouteRefusalOutcome(
        refused,
        outcome,
        context,
        nextRoute,
        promptOwedNoAnswer,
      );
      recordReplacedAnswerCost(refused, outcome, context);
    },
    (error) => {
      if (
        APICallError.isInstance(error) &&
        endedRouteCode(error.statusCode, error.responseBody)
      ) {
        return "model-unavailable";
      }
      if (!continuesBrokenAnswers(refused)) {
        return null;
      }
      const kind =
        refused.apiProvider === ApiProvider.AIMLAPI
          ? classifyAimlApiRouteRefusal(error)
          : refused.apiProvider === ApiProvider.COMPUTE_CHEAP
            ? classifyComputeCheapRouteRefusal(error)
            : classifyRouteRefusal(error);
      return kind === "content-policy" && !movesContentRefusals ? null : kind;
    },
    // NanoGPT also sends refusals as the first event of an HTTP 200 stream;
    // both answer a model's `refusal` field as a content-filter finish
    // (shared/refusal-field.ts), which fails over before any output.
    refused.apiProvider === ApiProvider.NANO_GPT ||
      refused.apiProvider === ApiProvider.AIMLAPI ||
      refused.apiProvider === ApiProvider.COMPUTE_CHEAP
      ? (part): RouteRefusalKind | null => {
          const kind = classifyRouteRefusalPart(part);
          return kind === "content-policy" && !movesContentRefusals
            ? null
            : kind;
        }
      : refused.apiProvider === ApiProvider.GAB_AI
        ? classifyGabRouteRefusalPart
        : undefined,
    continuesBrokenAnswers(refused) && !continuesOnItsOwn
      ? {
          sameHostAgain: !RESENDS_ITSELF.has(refused.apiProvider),
          beforeOutputOnly: !firstHost,
        }
      : undefined,
  );
}

/**
 * The next route's answer is what the turn bills. The provider that broke off
 * may charge for what it had sent, so that attempt is stored as absorbed cost.
 */
function recordReplacedAnswerCost(
  refused: ChatModelOption,
  outcome: RouteRefusalOutcome,
  context: RouteRefusalContext,
): void {
  if (
    outcome.brokenAnswer === undefined ||
    outcome.replacementStream === undefined ||
    // OpenUncensored books its attempts when it is charged, and the turn is
    // charged by the next route now.
    (recordsOwnAttempts(refused.apiProvider) &&
      refused.apiProvider !== ApiProvider.OPENUNCENSORED)
  ) {
    return;
  }
  createUnreportedChatAttemptRecorder(refused, context.logger, {
    threadId: context.threadId ?? undefined,
    messageId: context.toolExecutionContext.aiMessageId,
  })?.({
    endedBy: "body-error",
    finishReason: null,
    requestChars: outcome.brokenAnswer.promptChars,
    outputChars: outcome.brokenAnswer.outputChars,
    startedAt: outcome.brokenAnswer.startedAt,
  });
}

/**
 * What the user reads when a paused model family has no other route: the
 * family, until when, and to pick another model. Without an end from the
 * provider no time is named: ours is only when we ask again.
 */
export function modelFamilyPausedMessage(
  t: AiStreamT,
  hold: ProviderFamilyHold,
  model: ChatModelId,
): ReturnType<AiStreamT> {
  if (hold.endUnknown) {
    return t("errors.providerAccountHeld", {
      model: getChatModelById(model).name,
    });
  }
  return t("errors.providerModelFamilyPaused", {
    family: familyHoldDisplayName(hold, getChatModelById(model).name),
    until: formatFamilyHoldEnd(hold.until),
  });
}

/**
 * The active family hold on any route of `model`. A refused turn may end on
 * the model's NEXT route (it failed too, e.g. OpenRouter's Terms of Service
 * refusal of Anthropic models): the user still reads that the model's
 * family is paused, not a content-filter or generic bubble.
 */
export function activeFamilyHoldForModel(
  model: ChatModelId,
  now: number = Date.now(),
): ProviderFamilyHold | undefined {
  const holds = chatModelOptionsPool.flatMap((option) =>
    option.id === model
      ? (activeProviderFamilyHold(
          option.apiProvider,
          option.providerModel,
          now,
        ) ?? [])
      : [],
  );
  // The first end a provider stated is when the model works again.
  return holds.find((hold) => !hold.endUnknown) ?? holds[0];
}

/**
 * The active model hold on any route of `model` (the provider reported it
 * down). Set only when every route that took the request is held, the chat
 * error names the model and when to try again.
 */
export function activeModelHoldForModel(
  model: ChatModelId,
  now: number = Date.now(),
): ProviderModelHold | undefined {
  for (const option of chatModelOptionsPool) {
    if (option.id !== model) {
      continue;
    }
    const hold = activeProviderModelHold(
      option.apiProvider,
      option.providerModel,
      now,
    );
    if (hold) {
      return hold;
    }
  }
  return undefined;
}

/**
 * Report the refusal and a confirmed zero debit. The serving provider is named
 * to an admin in their own thread only: others read a public or shared one.
 */
export function hostContentRefusalMessage(
  t: AiStreamT,
  refused: { id: ChatModelId; apiProvider: ApiProvider },
  uncharged: boolean,
  viewer: {
    user: JwtPayloadType;
    rootFolderId: DefaultFolderId;
    locale: CountryLanguage;
  },
): ReturnType<AiStreamT> {
  const { user, rootFolderId, locale } = viewer;
  if (
    user.isPublic ||
    !user.roles.includes(UserPermissionRole.ADMIN) ||
    messagesUseResourceChannel(rootFolderId)
  ) {
    return scopedTranslation
      .scopedT(locale)
      .t(uncharged ? "contentRefusedFree" : "contentRefused", {
        model: getChatModelById(refused.id).name,
      });
  }
  return t(
    uncharged
      ? "errors.contentFilteredByHostFree"
      : "errors.contentFilteredByHost",
    {
      host: apiProviderDisplayNames[refused.apiProvider],
      model: getChatModelById(refused.id).name,
    },
  );
}

/** What the user reads when the provider reported the model down. */
export function modelDownMessage(
  t: AiStreamT,
  hold: ProviderModelHold,
  model: ChatModelId,
): ReturnType<AiStreamT> {
  return t("errors.providerModelDown", {
    model: getChatModelById(model).name,
    until: formatFamilyHoldEnd(hold.until),
  });
}
