/**
 * A turn that cannot start: one log line for us, and a message in the chat for
 * the person, unless the place they sent it from already shows the reason.
 */

import "server-only";

import {
  type ErrorResponseType,
  ErrorResponseTypes,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { foreignScriptRejectionOutcome } from "next-vibe/logger/http-refusal";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  httpCallerForLogger,
  httpFailureSource,
  reportRefusal,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { ResolvedRelayContext } from "next-vibe/realtime/core/relay-context";
import type { NextRequest } from "next-vibe/ui/lib/request";

import type { AiStreamPostRequestOutput } from "../../stream/definition";
import type { SetupCreditRefusal } from "../billing/credit-validator-handler";
import { emitSetupError } from "../errors/errors";
import type { TurnTiming } from "../timing/turn-timing";
import type { CreateAiStreamParams } from "../turn/turn-params";

export async function settleSetupRefusal({
  refusal,
  creditRefusal,
  timing,
  data,
  user,
  leadId,
  request,
  resolvedRelayContext,
  threadUncreated,
  answeredBeforeSetup,
  isPersonTurn,
  params: {
    awaitResult,
    cronTaskId,
    drainRevivalRunId,
    isRevival,
    parentThreadId,
    queuedStart,
    relayReceiver,
    subAgentDepth,
  },
  logger,
}: {
  refusal: ErrorResponseType;
  creditRefusal: SetupCreditRefusal | undefined;
  timing: TurnTiming;
  data: AiStreamPostRequestOutput;
  user: JwtPayloadType;
  leadId: string;
  request: NextRequest | undefined;
  resolvedRelayContext: ResolvedRelayContext | undefined;
  /** No thread was stored yet: the message has nowhere else to go. */
  threadUncreated: boolean;
  /** The request was already accepted when setup refused. */
  answeredBeforeSetup: boolean;
  isPersonTurn: boolean;
  params: Pick<
    CreateAiStreamParams,
    | "cronTaskId"
    | "drainRevivalRunId"
    | "isRevival"
    | "parentThreadId"
    | "queuedStart"
    | "relayReceiver"
    | "subAgentDepth"
  > & { awaitResult: boolean };
  logger: EndpointLogger;
}): Promise<ErrorResponseType> {
  timing.log(logger, data.model, "setup", undefined);
  // Auth/billing failures (4xx) are expected user-facing outcomes - the
  // client gets the error event; warn keeps them visible. A scheduled
  // task on an empty wallet is reported once by the pulse scheduler
  // (recorded as SKIPPED), so it stays at debug here.
  const errorCode = refusal.errorType?.errorCode ?? 500;
  const isCronCreditSkip =
    Boolean(cronTaskId) &&
    refusal.errorType?.errorKey ===
      ErrorResponseTypes.PAYMENT_REQUIRED.errorKey;
  const isCreditRefusal =
    errorCode === ErrorResponseTypes.PAYMENT_REQUIRED.errorCode;
  // Direct ai-run renders HTTP 402 in its alert UI, sub-agent runs return
  // the 402 error as the parent tool result, and wakeup-resume (revival)
  // broadcasts the 402 credit message into the thread via emitSetupError
  // with zero provider calls and zero credits debited (prod -tkYBevjvUdm37jN).
  // Keep relay-receiver, non-402 failures and 5xx errors at warn/error.
  const isHeadlessCreditRefusal =
    isCreditRefusal && awaitResult && !cronTaskId && !relayReceiver;
  // Foreign scripts hitting ai-stream with rejected 4xx input (prod
  // LapEGHC_TmY62AUD 2026-12-23: 23 scripted POSTs with messageHistory on
  // a private thread) are counted under their script outcome, matching
  // next-response.ts and request-access.ts. Real clients, API-key callers,
  // cron, relay receivers, and 5xx failures keep warn/error.
  const scriptedOutcome =
    errorCode < 500 && !cronTaskId && !relayReceiver
      ? foreignScriptRejectionOutcome(httpCallerForLogger(logger))
      : null;
  const logLevel =
    errorCode >= 500
      ? "error"
      : isCronCreditSkip
        ? "debug"
        : (isCreditRefusal && isPersonTurn && !cronTaskId) ||
            isHeadlessCreditRefusal ||
            scriptedOutcome !== null
          ? "info"
          : "warn";
  const failureSource = httpFailureSource(refusal);
  const hold =
    failureSource?.denialCode === "chat-provider-model-held"
      ? failureSource.evidence
      : undefined;
  const occurrence = {
    message: refusal.message,
    actorContext: {
      isPersonTurn,
      headless: awaitResult,
      relayReceiver: Boolean(relayReceiver),
      revival: Boolean(isRevival),
      subAgentDepth: subAgentDepth ?? 0,
    },
    threadId: data.threadId,
    model: data.model,
    rootFolderId: data.rootFolderId,
    userId: user.isPublic ? null : user.id,
    leadId: leadId ?? null,
    creditRefusal: creditRefusal && { ...creditRefusal },
    setupFailureDetail: {
      causeErrorKey: refusal.cause?.errorType.errorKey ?? null,
      hasRequest: request !== undefined,
      hasParentThread: parentThreadId !== undefined,
      hasResolvedRelay: resolvedRelayContext !== undefined,
    },
  };
  // A credit refusal is one class per error key + actor: the model,
  // thread and translated amounts go under refusalDetail (outside the
  // fingerprint). 2026-11-27: 47 rows for one refusal class. The gate's
  // own row ("[PublicCap] <kind>", same requestId) carries the pool math.
  const setupLogMessage = isHeadlessCreditRefusal
    ? OperationalOutcome.AI_STREAM_HEADLESS_CREDIT_REFUSED
    : scriptedOutcome !== null && !isCronCreditSkip
      ? scriptedOutcome
      : "[AiStream] Setup failed";
  const setupLogMetadata = {
    ...(scriptedOutcome !== null &&
    !isHeadlessCreditRefusal &&
    !isCronCreditSkip
      ? { reason: "[AiStream] Setup failed" }
      : {}),
    errorType: errorCode,
    errorKey: refusal.errorType.errorKey,
    operation: data.operation,
    userKind: user.isPublic ? "public" : "user",
    isCron: Boolean(cronTaskId),
    occurrenceEvidence: {
      errorKey: refusal.errorType.errorKey,
      causeErrorKey: occurrence.setupFailureDetail.causeErrorKey,
      stage: failureSource?.stage ?? null,
      denialCode: failureSource?.denialCode ?? null,
      creditGate: creditRefusal?.gate ?? null,
      // Shows whether repeated refusals hit one person or many.
      userId: occurrence.userId,
      leadId: occurrence.leadId,
    },
    refusalDetail: {
      ...(isCreditRefusal ? occurrence : {}),
      setupPhases: timing.snapshot().phases,
      ...(failureSource?.denialCode && {
        setupDenialCode: failureSource.denialCode,
      }),
      ...(hold && { providerHold: hold }),
    },
    ...(isCreditRefusal ? {} : occurrence),
  };
  if (logLevel === "debug") {
    logger.debug(setupLogMessage, setupLogMetadata);
  } else {
    reportRefusal(logger, logLevel, setupLogMessage, setupLogMetadata, refusal);
  }
  // Conversion wall (admin funnel): a person was refused for credits.
  // The client's own guard reports the refusals it catches before
  // sending; this is the rest (stale balance). Fire-and-forget.
  if (
    isPersonTurn &&
    !cronTaskId &&
    refusal.errorType.errorKey === ErrorResponseTypes.PAYMENT_REQUIRED.errorKey
  ) {
    void (async (): Promise<void> => {
      const { recordServerCreditWall } =
        await import("@/leads/tracking/wall-events");
      await recordServerCreditWall(
        {
          leadId,
          isPublic: user.isPublic,
          model: data.model,
          refusal: creditRefusal && {
            gate: creditRefusal.allowanceScope
              ? `${creditRefusal.gate}:${creditRefusal.allowanceScope}`
              : creditRefusal.gate,
            required: creditRefusal.requiredCredits,
            spendable: creditRefusal.spendableCredits,
          },
        },
        logger,
      );
    })();
  }
  // The initiating composer renders the synchronous 402 with its
  // recovery actions. Broadcasting it as a message creates a second
  // credit card in this thread and in every other open tab.
  // A refused continuation of a parked turn ends a reply the person is
  // reading: revival stores its card (storeRefusedContinuation).
  // A queued start stores its own card, whatever refused it (queued-start).
  if (
    !refusal.expected &&
    !queuedStart &&
    !(drainRevivalRunId && isCreditRefusal) &&
    (!isPersonTurn ||
      !request ||
      answeredBeforeSetup ||
      cronTaskId ||
      errorCode !== ErrorResponseTypes.PAYMENT_REQUIRED.errorCode)
  ) {
    await emitSetupError({
      setupResult: refusal,
      data,
      user,
      logger,
      cronTaskId,
      threadUncreated,
      requestHeaders: request?.headers,
      acceptedTip: answeredBeforeSetup
        ? data.toolConfirmations?.at(-1)?.messageId
        : undefined,
    });
  }
  if (!isCreditRefusal || !creditRefusal) {
    return refusal;
  }
  return withRouteFailureSource(
    refusal,
    "handler-result",
    `ai-stream-credit-${creditRefusal.gate}`,
    { ...creditRefusal },
  );
}
