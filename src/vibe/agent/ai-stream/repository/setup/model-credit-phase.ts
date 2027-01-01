/**
 * Model + credit phase — resolves the active model and validates credit
 * balance. Extracted verbatim from setup.ts (behavior-preserving).
 */
import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  type AgentEnvAvailability,
  buildMissingKeyMessage,
} from "../../../availability/env-availability";
import { chatMessages } from "../../../chat/db";
import {
  agentEnv,
  resolveUncensoredAiApiKey,
  resolveWalletProviderApiKey,
} from "../../../env";
import { isModelApproved } from "../../../models/access/rules";
import {
  ApiProvider,
  PRICE_REFERENCE_INPUT_TOKENS,
} from "../../../models/models";
import {
  endedChatModelRoute,
  freeOfferEndedMessage,
} from "../../../models/selection/model-retirement";
import { unavailableModelMessage } from "../../../models/selection/unavailable-model-message";
import {
  chatModelDefinitions,
  type ChatModelOption,
  chatModelRoutesForUser,
  findChatModelRouteForUser,
  getChatModelById,
  getChatModelForUser,
  isChatModelServable,
  isRetiredChatModel,
  routeLacksImageInput,
} from "../../models";
import {
  estimateQuotaTurn,
  isProviderQuotaOpen,
  isQuotaRouteOpen,
  isQuotaRouteShort,
} from "../../providers/routing/quota-routes";
import { fasterHost } from "../../providers/routing/route-speed";
import {
  activeProviderModelHold,
  isHeldOnlyByRecoveredFailures,
  isRouteStalled,
} from "../../providers/routing/route-stall-breaker";
import {
  compareRouteMargin,
  compareRouteRequestCost,
  keepsMarginAtShownPrice,
  type NextRoute,
  routingTokens,
} from "../../providers/routing/shown-price";
import { isNanoGptReasoningClaude } from "../../providers/wire/claude-reasoning";
import { type AiStreamPostRequestOutput } from "../../stream/definition";
import type { AiStreamT } from "../../stream/i18n";
import { hasActiveFixtureReplay } from "../../testing/fetch-cache";
import {
  CreditValidatorHandler,
  type DailyLimit,
  type SetupCreditRefusal,
} from "../billing/credit-validator-handler";
import { estimateTextTokens } from "../billing/token-estimator";
import {
  activeFamilyHoldForModel,
  modelDownMessage,
} from "../model-choice/route-refusal-failover";
import { suggestChatModels } from "../model-choice/suggest-models";
import type { ModelCreditStage } from "../timing/turn-evidence";
import { historyHoldsPicture } from "./history-picture";

/**
 * Prompt tokens of the thread's latest answer: the context the next turn
 * starts from. Null for a new or incognito thread, or when the read fails.
 */
async function lastThreadPromptTokens(
  threadId: string | null | undefined,
  logger: EndpointLogger,
): Promise<number | null> {
  if (!threadId) {
    return null;
  }
  try {
    const [row] = await db
      .select({
        tokens: sql<
          number | null
        >`(${chatMessages.metadata}->>'promptTokens')::numeric`,
      })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.threadId, threadId),
          sql`${chatMessages.metadata}->>'promptTokens' is not null`,
        ),
      )
      .orderBy(desc(chatMessages.createdAt))
      .limit(1);
    const tokens = Number(row?.tokens);
    return Number.isFinite(tokens) && tokens > 0 ? tokens : null;
  } catch (error) {
    logger.warn(
      "[Setup] Thread context size read failed; using the reference prompt size",
      {
        threadId,
        error: error instanceof Error ? error.message : String(error),
      },
    );
    return null;
  }
}

/** Normalize DB tool config items - ensures requiresConfirmation is always boolean */
interface ModelCreditPhaseResult {
  modelConfig: ChatModelOption;
  shownPrice: ChatModelOption;
  /**
   * The model's next route a dropped stream continues on mid-request
   * (OpenUncensored -> NanoGPT, NanoGPT -> OpenUncensored or AI/ML API after
   * a malformed tool call or a busy answer on both attempts;
   * route-failover.ts). Absent = no failover.
   */
  midStreamFailoverRoute?: NextRoute;
  effectiveLeadId: string;
  modelCost: number;
  /** Spendable credits at validation time, in listed credits */
  balance: number;
  /** The credits the wallet shows, for messages to the user */
  walletBalance: number;
  dailyLimit?: DailyLimit;
  freeTierReservationId?: string;
}

/**
 * Missing-key message for the model's provider, or null when the key is
 * configured (or the provider needs none).
 */
export function getMissingProviderKeyMessage(
  modelConfig: ChatModelOption,
): string | null {
  switch (modelConfig.apiProvider) {
    case ApiProvider.OPENROUTER:
      return agentEnv.OPENROUTER_API_KEY
        ? null
        : buildMissingKeyMessage("openRouter");
    case ApiProvider.UNCENSORED_AI:
      return resolveUncensoredAiApiKey()
        ? null
        : buildMissingKeyMessage("uncensoredAI");
    case ApiProvider.FREEDOMGPT:
      return agentEnv.FREEDOMGPT_API_KEY
        ? null
        : buildMissingKeyMessage("freedomGPT");
    case ApiProvider.GAB_AI:
      return agentEnv.GAB_AI_API_KEY ? null : buildMissingKeyMessage("gabAI");
    case ApiProvider.VENICE_AI:
      return resolveWalletProviderApiKey("veniceAI")
        ? null
        : buildMissingKeyMessage("veniceAI");
    case ApiProvider.NANO_GPT:
      return resolveWalletProviderApiKey("nanoGPT")
        ? null
        : buildMissingKeyMessage("nanoGPT");
    case ApiProvider.OPENUNCENSORED:
      return agentEnv.OPENUNCENSORED_API_KEY
        ? null
        : buildMissingKeyMessage("openUncensored");
    case ApiProvider.COMPUTE_CHEAP:
      return agentEnv.COMPUTE_CHEAP_API_KEY
        ? null
        : buildMissingKeyMessage("computeCheap");
    case ApiProvider.AIMLAPI:
      return agentEnv.AIMLAPI_API_KEY
        ? null
        : buildMissingKeyMessage("aimlApi");
    case ApiProvider.OPENAI_IMAGES:
      return agentEnv.OPENAI_API_KEY
        ? null
        : buildMissingKeyMessage("openAiImages");
    case ApiProvider.REPLICATE:
      return agentEnv.REPLICATE_API_TOKEN
        ? null
        : buildMissingKeyMessage("replicate");
    case ApiProvider.FAL_AI:
      return agentEnv.FAL_AI_API_KEY ? null : buildMissingKeyMessage("falAi");
    case ApiProvider.CLAUDE_CODE:
    case ApiProvider.NATIVE_AGENT:
      // Both providers use the instance owner's CLI login.
      return null;
    default:
      return null;
  }
}

/**
 * Run the model + credit validation guards. Resolves to the validated outputs,
 * or a fail() response (auth / bad-request / forbidden / credits) the caller
 * must return directly.
 */
export async function runModelCreditPhase(params: {
  data: AiStreamPostRequestOutput;
  user: JwtPayloadType;
  userId: string | undefined;
  leadId: string;
  ipAddress: string | undefined;
  isIncognito: boolean;
  /** The loop runs here for a remote caller (ws relay receiver). */
  relayReceiver: boolean;
  /** From authenticated transport, including non-relay HTTP dispatch. */
  inboundRemoteLoad?: boolean;
  locale: CountryLanguage;
  logger: EndpointLogger;
  aiStreamT: AiStreamT;
  availability: AgentEnvAvailability;
  onCreditRefusal: (evidence: SetupCreditRefusal) => void;
  reportStage?: (stage: ModelCreditStage, elapsedMs: number) => void;
  toolExecutionContext?: Pick<
    ToolExecutionContext,
    "fixtureScopeId" | "threadId" | "parentThreadId"
  >;
}): Promise<ResponseType<ModelCreditPhaseResult>> {
  const {
    data,
    user,
    userId,
    leadId,
    ipAddress,
    isIncognito,
    relayReceiver,
    locale,
    logger,
    aiStreamT,
    availability,
    onCreditRefusal,
    toolExecutionContext,
  } = params;
  async function measure<T>(
    stage: ModelCreditStage,
    work: () => Promise<T>,
  ): Promise<T> {
    const startedAt = performance.now();
    try {
      return await work();
    } finally {
      params.reportStage?.(stage, performance.now() - startedAt);
    }
  }
  const checkFixtureReplay = (): Promise<boolean> =>
    measure("fixtureReplay", () =>
      hasActiveFixtureReplay(toolExecutionContext),
    );

  if (!userId && !leadId && !isIncognito) {
    logger.error("User has neither userId nor leadId", {
      rootFolderId: data.rootFolderId,
    });
    return fail({
      message: aiStreamT("route.errors.authenticationRequired"),
      errorType: ErrorResponseTypes.AUTH_ERROR,
    });
  }
  const ended = endedChatModelRoute(data.model, availability, user);
  if (isRetiredChatModel(data.model) || ended) {
    return fail({
      message:
        freeOfferEndedMessage(data.model, locale, ended) ??
        aiStreamT("errors.modelRetired", {
          model: getChatModelById(data.model).name,
        }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  // Per-user provider: admins may get an admin-only provider (Claude Code)
  // when it is enabled here; everyone else gets the cheapest public one.
  // A route whose upstream stalled recently is passed over for the model's
  // next route (route-stall-breaker.ts). Fixture replay keeps the recorded
  // route so ordinals stay deterministic.
  // A flat-rate plan route (Gab Plus, catalog `quotaFirst`) leads while its
  // plan quota is above the reserve (providers/routing/quota-routes.ts; never waits
  // on the provider).
  // Routes only THIS thread saw fail are skipped for it, not for others.
  const stallRequester =
    toolExecutionContext?.threadId ?? toolExecutionContext?.parentThreadId;
  // An image attachment needs a route that takes images: a text-only route
  // of the same model (compute.cheap drops image parts) is passed over for
  // this turn, never the model itself.
  // A picture earlier in the conversation counts the same: the model the
  // person picked keeps its abilities on every turn. Looked up only for a
  // model that has both kinds of route. A model without any picture route gets
  // a description instead, on whichever of its routes works.
  const hasRoute = (skip: (option: ChatModelOption) => boolean): boolean =>
    !skip(getChatModelForUser(data.model, user, availability, skip));
  const needsImageInput =
    hasRoute(routeLacksImageInput) &&
    hasRoute((option) => !routeLacksImageInput(option)) &&
    (data.attachments?.some((file) => file.type.startsWith("image/")) ||
      (await historyHoldsPicture({
        messageHistory: data.messageHistory,
        threadId: data.threadId,
        parentMessageId: data.parentMessageId,
        logger,
      })));
  const skipsImageRoute = (option: ChatModelOption): boolean =>
    needsImageInput && routeLacksImageInput(option);
  const primaryRoute = getChatModelForUser(
    data.model,
    user,
    availability,
    skipsImageRoute,
  );
  // The composer quotes the first route that can see the conversation's pictures.
  const shownPrice = primaryRoute;
  const fixtureReplay = await checkFixtureReplay();
  const liveRouting = !fixtureReplay && coreEnv.NODE_ENV !== Environment.TEST;
  const hasAlternative = hasRoute(
    (option) => option === primaryRoute || skipsImageRoute(option),
  );
  const quotaOpen = liveRouting && isProviderQuotaOpen(ApiProvider.GAB_AI);
  const recentInputTokens =
    liveRouting && (hasAlternative || quotaOpen)
      ? await measure("quotaPromptHistory", () =>
          lastThreadPromptTokens(data.threadId, logger),
        )
      : null;
  const requestTokens = routingTokens(
    (recentInputTokens ?? PRICE_REFERENCE_INPUT_TOKENS) +
      estimateTextTokens(data.content, 3.5),
  );
  const compareCost =
    liveRouting && hasAlternative
      ? compareRouteRequestCost(requestTokens)
      : undefined;
  const compareMargin =
    liveRouting && hasAlternative
      ? compareRouteMargin(shownPrice, requestTokens)
      : undefined;
  // A plan route whose balance cannot cover its authorization is a certain
  // refusal: passed over like a stalled route (quota-routes.ts).
  const keepsMargin = (option: ChatModelOption): boolean =>
    keepsMarginAtShownPrice(option, shownPrice, requestTokens);
  // Prod 2026-12-31: two malformed tool calls moved one thread's later turns
  // to a host at 3 times the quoted price. Such a route is asked again while
  // every other one would serve below our margin.
  const isAskedAgain = (option: ChatModelOption): boolean =>
    liveRouting &&
    isHeldOnlyByRecoveredFailures(option, undefined, stallRequester) &&
    keepsMargin(option) &&
    !findChatModelRouteForUser(
      data.model,
      user,
      availability,
      (other) =>
        skipsImageRoute(other) ||
        isRouteStalled(other, undefined, stallRequester) ||
        !keepsMargin(other),
    );
  const isRouteSkipped = (option: ChatModelOption): boolean =>
    skipsImageRoute(option) ||
    (isRouteStalled(option, undefined, stallRequester) &&
      !isAskedAgain(option)) ||
    isQuotaRouteShort(option, recentInputTokens);
  // With every picture route on hold the turn stays on the best of them: the
  // person gets its answer or its real error, never an answer from a text-only
  // route that cannot see the picture.
  const keepPicture = (route: ChatModelOption): ChatModelOption =>
    skipsImageRoute(route) ? primaryRoute : route;
  const failoverRoute = keepPicture(
    getChatModelForUser(
      data.model,
      user,
      availability,
      isRouteSkipped,
      undefined,
      compareCost,
      compareMargin,
    ),
  );
  // Tests keep the price order: a live plan balance must not change which
  // route a recorded fixture or an assertion sees.
  const servingRoute = fixtureReplay
    ? primaryRoute
    : coreEnv.NODE_ENV === Environment.TEST
      ? failoverRoute
      : keepPicture(
          getChatModelForUser(
            data.model,
            user,
            availability,
            isRouteSkipped,
            (option) =>
              isQuotaRouteOpen(option, logger, Date.now(), (route) =>
                estimateQuotaTurn(route, recentInputTokens),
              ),
            compareCost,
            compareMargin,
          ),
        );
  const failover =
    isRouteSkipped(primaryRoute) &&
    failoverRoute !== primaryRoute &&
    !fixtureReplay;
  // A route in a slow spell hands this request to a host of the same model
  // that is fast right now (route-speed.ts). Never a plan route: its requests
  // are paid for already.
  const faster =
    fixtureReplay ||
    coreEnv.NODE_ENV === Environment.TEST ||
    servingRoute !== failoverRoute
      ? undefined
      : fasterHost(servingRoute, (isFaster) =>
          findChatModelRouteForUser(
            data.model,
            user,
            availability,
            (option) =>
              option === servingRoute ||
              isRouteSkipped(option) ||
              !isFaster(option) ||
              !keepsMargin(option),
            compareCost,
          ),
        );
  const modelConfig = faster?.host ?? servingRoute;
  if (faster) {
    logger.info("[Setup] Slow route passed over for a faster host", {
      model: data.model,
      slowProvider: servingRoute.apiProvider,
      slowProviderModel: servingRoute.providerModel,
      recentWaitMs: faster.slowness.recentMs,
      usualWaitMs: faster.slowness.usualMs,
      servingProvider: faster.host.apiProvider,
      servingProviderModel: faster.host.providerModel,
    });
  }
  if (servingRoute !== failoverRoute) {
    logger.debug("[Setup] Plan quota route serves the turn", {
      model: data.model,
      servingProvider: servingRoute.apiProvider,
      servingProviderModel: servingRoute.providerModel,
    });
  } else if (failover) {
    logger.info("[Setup] Route failover after an upstream stall", {
      model: data.model,
      stalledProvider: primaryRoute.apiProvider,
      stalledProviderModel: primaryRoute.providerModel,
      servingProvider: failoverRoute.apiProvider,
      servingProviderModel: failoverRoute.providerModel,
    });
  }

  // Guard: TTS/STT models are dispatched via their own handlers, not the LLM stream pipeline.
  if (
    modelConfig.apiProvider === ApiProvider.OPENAI_TTS ||
    modelConfig.apiProvider === ApiProvider.OPENAI_STT ||
    modelConfig.apiProvider === ApiProvider.ELEVENLABS ||
    modelConfig.apiProvider === ApiProvider.DEEPGRAM ||
    modelConfig.apiProvider === ApiProvider.EDEN_AI_TTS ||
    modelConfig.apiProvider === ApiProvider.EDEN_AI_STT
  ) {
    logger.warn("[Setup] TTS/STT model routed to LLM stream - invalid", {
      model: data.model,
      provider: modelConfig.apiProvider,
    });
    return fail({
      message: aiStreamT("route.errors.invalidRequestData", {
        issue: data.model,
      }),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }

  // Guard: check that the required API key for this model's provider is configured.
  const providerKeyMissing = getMissingProviderKeyMessage(modelConfig);

  // Guard: Agent SDK and native agent models are admin-only.
  if (
    (modelConfig.apiProvider === ApiProvider.CLAUDE_CODE ||
      modelConfig.apiProvider === ApiProvider.NATIVE_AGENT) &&
    (user.isPublic || !user.roles.includes(UserPermissionRole.ADMIN))
  ) {
    logger.warn("[Setup] Non-admin user attempted to use Agent SDK model", {
      model: data.model,
      providerModel: modelConfig.providerModel,
    });
    return fail({
      message: aiStreamT("route.errors.modelAdminOnly", {
        model: modelConfig.name,
      }),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }

  // Guard: a native agent runs tools on THIS machine. Never for a remote
  // caller's loop, and not in incognito (session files and the scratch folder
  // would outlive the chat).
  if (
    (modelConfig.apiProvider === ApiProvider.NATIVE_AGENT ||
      modelConfig.apiProvider === ApiProvider.CLAUDE_CODE) &&
    (isIncognito || relayReceiver)
  ) {
    logger.warn("[Setup] Native agent refused outside a local private chat", {
      model: data.model,
      isIncognito,
      relayReceiver,
    });
    return fail({
      message: aiStreamT("route.errors.nativeAgentLocalOnly", {
        model: modelConfig.name,
      }),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }

  if (providerKeyMissing && !(await checkFixtureReplay())) {
    logger.warn("AI provider API key not configured", { model: data.model });
    return fail({
      message: aiStreamT("route.errors.invalidRequestData", {
        issue: providerKeyMissing,
      }),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }

  // Guard: no route of this model can serve here (e.g. an UNBOTTLED-only
  // model on an instance without an unbottled inference connection). Without
  // it getChatModelForUser hands back the static primary route and the turn
  // goes to a provider that cannot run the picked model.
  if (!fixtureReplay && !isChatModelServable(data.model, user, availability)) {
    const approved = isModelApproved(
      data.model,
      availability.installationModels,
      user,
    );
    if (!approved || activeFamilyHoldForModel(data.model)) {
      return fail({
        message: unavailableModelMessage({
          locale,
          user,
          modelId: data.model,
          model: chatModelDefinitions[data.model],
          offered: suggestChatModels({
            current: modelConfig,
            user,
            availability,
            qualifies: (option) => !skipsImageRoute(option),
          }),
          availability,
        }),
        errorType: approved
          ? ErrorResponseTypes.EXTERNAL_SERVICE_ERROR
          : ErrorResponseTypes.FORBIDDEN,
      });
    }
    const hold = activeProviderModelHold(
      modelConfig.apiProvider,
      modelConfig.providerModel,
    );
    if (hold) {
      return withRouteFailureSource(
        fail({
          message: modelDownMessage(aiStreamT, hold, data.model),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
        "handler-result",
        "chat-provider-model-held",
        { provider: hold.apiProvider, code: hold.code, until: hold.until },
      );
    }
    logger.info(OperationalOutcome.CHAT_MODEL_UNSERVABLE_REFUSED, {
      model: data.model,
      apiProvider: modelConfig.apiProvider,
    });
    return fail({
      message: aiStreamT("route.errors.modelUnavailableHere", {
        model: modelConfig.name,
      }),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }

  const creditValidation = await measure("creditValidation", () =>
    CreditValidatorHandler.validateCredits({
      user,
      ipAddress,
      modelInfo: modelConfig,
      locale,
      logger,
      t: aiStreamT,
      onCreditRefusal,
      executionLoad:
        relayReceiver || params.inboundRemoteLoad ? "inbound-remote" : "local",
    }),
  );
  if (!creditValidation.success) {
    return creditValidation;
  }

  // Wire recovery can replay only on providers that accept the same native
  // tool-call request. A route held for this thread is already unavailable.
  const failoverProviders: readonly ApiProvider[] =
    modelConfig.apiProvider === ApiProvider.OPENUNCENSORED
      ? [ApiProvider.COMPUTE_CHEAP, ApiProvider.NANO_GPT]
      : modelConfig.apiProvider === ApiProvider.NANO_GPT
        ? [
            ApiProvider.COMPUTE_CHEAP,
            ApiProvider.OPENUNCENSORED,
            ApiProvider.AIMLAPI,
            ...(isNanoGptReasoningClaude(modelConfig.providerModel)
              ? [ApiProvider.VENICE_AI]
              : []),
          ]
        : [];
  const failoverRoutes =
    failoverProviders.length > 0
      ? chatModelRoutesForUser(
          data.model,
          user,
          availability,
          undefined,
          compareCost,
          compareMargin,
        ).filter(
          (option) =>
            failoverProviders.includes(option.apiProvider) &&
            !isRouteSkipped(option),
        )
      : [];
  const fixtureMayUseMissingKey =
    failoverRoutes.some(
      (option) => getMissingProviderKeyMessage(option) !== null,
    ) && (await checkFixtureReplay());
  const [nextRoute, ...fallbackRoutes] = failoverRoutes
    .filter(
      (option) =>
        getMissingProviderKeyMessage(option) === null ||
        fixtureMayUseMissingKey,
    )
    .map((option) => ({
      ...option,
      sameHostFirst: !keepsMargin(option),
    }));
  const midStreamFailoverRoute: NextRoute | undefined = nextRoute && {
    ...nextRoute,
    fallbackRoutes,
  };

  return {
    success: true,
    data: {
      modelConfig,
      shownPrice,
      midStreamFailoverRoute,
      ...creditValidation.data,
    },
  };
}
/**
 * Headless Intake Phase
 *
 * Runs at the very top of createAiStream — before the ws-provider/relay/
 * auto-queue branches — but ONLY when the caller passes `headlessIntake`
 * (i.e. the runHeadlessAiStream adapter). Interactive clients and the
 * ws-provider/relay receivers send fully-formed request data and never
 * enter this phase.
 *
 * Responsibilities (moved verbatim from the old headless wrapper):
 * 1. preCall injection — write pre-fetched tool results as real thread
 *    messages (user + synthetic assistant + TOOL chain) so the AI sees them
 *    in context and the UI renders them like regular tool calls. Persistent
 *    threads only — incognito preCalls are skipped (nothing to persist).
 * 2. Append-mode parent resolution — data.parentMessageId (the adapter's
 *    explicitParentMessageId) wins; otherwise the thread's newest message.
 *    The explicit parent is critical for WAIT-mode resume where the tool
 *    message with the backfilled result must be the history root, not
 *    whatever message was created last by timestamp.
 * 3. Operation derivation — operationOverride ?? (revival+parent →
 *    "wakeup-resume" | parent → "answer-as-ai" | none → "send"). When
 *    preCalls were written, the user message already exists, so the
 *    operation is forced to "answer-as-ai" and userMessageId to null so
 *    setup's processOperation/createUserMessageWithAttachments never double-insert it.
 *
 * Ordering matters: this phase must run BEFORE the relay branch so that a
 * relayed headless turn (e.g. a REMOTE-folder revival) forwards the DERIVED
 * operation + parent to the remote instance — exactly like the old wrapper,
 * which derived everything before calling createAiStream.
 */

/** A pre-fetched tool call result to inject into the thread before the AI runs */
