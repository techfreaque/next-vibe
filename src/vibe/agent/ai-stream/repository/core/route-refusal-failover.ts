/**
 * Shared route-refusal failover for chat turns AND compaction: where a
 * refused NanoGPT request continues (the model's next route that is not
 * held) and the one error row per refused request
 * (providers/content-refusal-failover.ts decides WHEN to fail over).
 *
 * Owner 2026-12-11: a provider failure stays an ERROR even when the failover
 * recovered the request; the row is grouped per provider, route and refusal
 * kind and says whether it recovered. Content-policy refusals keep their
 * existing info-level outcome (the provider refused this prompt, not the
 * route).
 */

import "server-only";

import {
  APICallError,
  type LanguageModelV4,
  type LanguageModelV4CallOptions,
} from "@ai-sdk/provider";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import { getEnvAvailability } from "../../../env-availability";
import { ApiProvider } from "../../../models/models";
import {
  type ChatModelId,
  type ChatModelOption,
  chatModelOptionsPool,
  getChatModelById,
  getChatModelForUser,
} from "../../models";
import { classifyAimlApiRouteRefusal } from "../../providers/aiml-api";
import {
  classifyGabRouteRefusalPart,
  classifyRouteRefusalPart,
  type ContentRefusalFailoverTarget,
  type RouteRefusalKind,
  type RouteRefusalOutcome,
  withContentRefusalFailover,
} from "../../providers/content-refusal-failover";
import { isQuotaRouteShort } from "../../providers/quota-routes";
import {
  activeProviderFamilyHold,
  familyHoldDisplayName,
  formatFamilyHoldEnd,
  isRouteStalled,
  type ProviderFamilyHold,
} from "../../providers/route-stall-breaker";
import type { AiStreamT } from "../../stream/i18n";
import { upstreamHttpAttempt } from "../errors/error-utils";
import { ProviderFactory } from "./infra";
import type { TurnTiming } from "./turn-timing";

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
}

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
  needsImageInput = false,
): Promise<ChatModelOption | undefined> {
  const isUnsuitable = (option: ChatModelOption): boolean =>
    (needsImageInput && !option.inputs.includes("image")) ||
    isRouteStalled(option, undefined, threadId ?? undefined) ||
    isQuotaRouteShort(option, null);
  const next = getChatModelForUser(
    failed.id,
    user,
    await getEnvAvailability(),
    (option) =>
      (option.apiProvider === failed.apiProvider &&
        option.providerModel === failed.providerModel) ||
      isUnsuitable(option),
  );
  // The availability filter already left out routes without a key here.
  return next.apiProvider === failed.apiProvider || isUnsuitable(next)
    ? undefined
    : next;
}

/**
 * The route a refusal of `refused` continues on: the model's next configured
 * route that is not held, for this user. `onServing` runs before the next
 * route's first request so the caller bills and records that route.
 */
export async function resolveRouteRefusalFailover(
  refused: ChatModelOption,
  kind: RouteRefusalKind,
  context: RouteRefusalContext,
  onServing: (next: ChatModelOption, provider: RouteProvider) => void,
  options?: LanguageModelV4CallOptions,
): Promise<ContentRefusalFailoverTarget | undefined> {
  const { user, logger, threadId, source } = context;
  const needsImageInput = options?.prompt.some(
    ({ content }) =>
      Array.isArray(content) &&
      content.some(
        (part) =>
          part.type === "file" && /^image(?:\/|$)/i.test(part.mediaType),
      ),
  );
  const next = await nextRouteAfter(refused, user, threadId, needsImageInput);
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
  return {
    model: nextModel,
    maxOutputTokens: next.maxOutputTokens,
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
      onServing(next, provider);
    },
  };
}

/**
 * One row per refused request. A paused model family is a provider failure:
 * ERROR, recovered or not. A content-policy refusal stays info (the provider
 * refused this prompt under its rules; the chat turn maps it to its
 * content-filter outcome when no route took it).
 */
export function logRouteRefusalOutcome(
  refused: ChatModelOption,
  outcome: RouteRefusalOutcome,
  context: Pick<RouteRefusalContext, "logger" | "threadId" | "source">,
  next: ChatModelOption | undefined,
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
    providerStepEvidence: {
      model: refused.id,
      threadId: context.threadId,
      heldUntil: hold ? new Date(hold.until).toISOString() : null,
      familyLabel: hold?.familyLabel ?? null,
      nextRouteError: outcome.replacementStream
        ? null
        : (outcome.nextError?.message.slice(0, 300) ?? null),
      refusedAttempt: APICallError.isInstance(outcome.error)
        ? upstreamHttpAttempt(outcome.error)
        : null,
      nextRoute: next
        ? { apiProvider: next.apiProvider, providerModel: next.providerModel }
        : null,
      replacementStream: outcome.replacementStream ?? null,
      nextAttempt: APICallError.isInstance(outcome.nextError)
        ? upstreamHttpAttempt(outcome.nextError)
        : null,
    },
  };
  if (outcome.kind === "model-family-restricted") {
    context.logger.error(
      "[Route failover] Provider paused the model family",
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
  if (outcome.kind === "provider-unreachable") {
    context.logger.error(
      "[Route failover] Provider unavailable on route",
      metadata,
    );
    return;
  }
  context.logger.info(
    "[Route failover] Content-policy refusal outcome",
    metadata,
  );
}

/**
 * Wrap NanoGPT, Gab AI, Venice and AI/ML API with the shared refusal
 * failover; any other route is returned unchanged. AI/ML API fails over by
 * HTTP status (402, 429, 5xx), a network failure or a model refusal before
 * any output (the `refusal` field, surfaced as a content-filter finish).
 */
export function withRouteRefusalFailover(
  routeModel: LanguageModelV4,
  refused: ChatModelOption,
  context: RouteRefusalContext,
  onServing: (next: ChatModelOption, provider: RouteProvider) => void,
): LanguageModelV4 {
  if (
    refused.apiProvider !== ApiProvider.NANO_GPT &&
    refused.apiProvider !== ApiProvider.GAB_AI &&
    refused.apiProvider !== ApiProvider.VENICE_AI &&
    refused.apiProvider !== ApiProvider.AIMLAPI
  ) {
    return routeModel;
  }
  let nextRoute: ChatModelOption | undefined;
  return withContentRefusalFailover(
    routeModel,
    (kind, options) =>
      resolveRouteRefusalFailover(
        refused,
        kind,
        context,
        (next, provider) => {
          nextRoute = next;
          onServing(next, provider);
        },
        options,
      ),
    (outcome) => logRouteRefusalOutcome(refused, outcome, context, nextRoute),
    refused.apiProvider === ApiProvider.AIMLAPI
      ? classifyAimlApiRouteRefusal
      : undefined,
    // NanoGPT also sends refusals as the first event of an HTTP 200 stream;
    // both answer a model's `refusal` field as a content-filter finish
    // (shared/refusal-field.ts), which fails over before any output.
    refused.apiProvider === ApiProvider.NANO_GPT ||
      refused.apiProvider === ApiProvider.AIMLAPI
      ? classifyRouteRefusalPart
      : refused.apiProvider === ApiProvider.GAB_AI
        ? classifyGabRouteRefusalPart
        : undefined,
  );
}

/**
 * What the user reads when a paused model family has no other route: the
 * family, until when, and to pick another model.
 */
export function modelFamilyPausedMessage(
  t: AiStreamT,
  hold: ProviderFamilyHold,
  model: ChatModelId,
): ReturnType<AiStreamT> {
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
  for (const option of chatModelOptionsPool) {
    if (option.id !== model) {
      continue;
    }
    const hold = activeProviderFamilyHold(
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
