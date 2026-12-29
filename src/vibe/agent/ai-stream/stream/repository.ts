import "server-only";

import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { scopedTranslation as sharedTranslation } from "next-vibe/core/i18n/shared";
import {
  IdempotentRequestRepository,
  replayIdempotentAnswer,
  serializeIdempotentAnswer,
} from "next-vibe/core/route/idempotency/repository";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import {
  CREDIT_USAGE_NATIVE_HEADER,
  Platform,
} from "next-vibe/platforms/platforms";

import { AiStreamRepository } from "../repository";
import { checkStreamRootAccess } from "../repository/request-access";
import { resolveStreamTransport } from "../repository/request-transport";
import type { CreateAiStreamParams } from "../repository/turn/turn-params";
import { hasAnswerAsAiSendKey, hasMessageSendKey } from "./constants";
import definitions, { type AiStreamPostResponseOutput } from "./definition";
import { rememberSendRefusal } from "./send-answer";
import { messageClaim, withdrawMessage } from "./withdraw-message";

/** No setup of a stored message takes this long: its server is gone. */
const DEAD_SEND_AFTER_MS = 5 * 60_000;

export class ChatStreamRepository {
  static async start({
    data,
    t,
    locale,
    logger,
    user,
    request,
    toolExecutionContext,
  }: Pick<CreateAiStreamParams, "data" | "t" | "locale" | "logger" | "user"> & {
    request?: CreateAiStreamParams["request"];
    toolExecutionContext: ToolExecutionContext;
  }): Promise<ResponseType<AiStreamPostResponseOutput>> {
    // Before the claim: whoever may not send must not get the answer that an
    // earlier copy of the message received.
    const denial = checkStreamRootAccess(
      user.isPublic,
      data.rootFolderId,
      data.operation,
      logger,
      t,
    );
    const transport =
      denial ??
      (await resolveStreamTransport(
        toolExecutionContext,
        request?.headers,
        user,
        logger,
        t,
      ));
    if (!transport.success) {
      await rememberSendRefusal(user, data, transport);
      return transport;
    }
    if (data.threadId) {
      for (const messageId of data.replacesMessageIds ?? []) {
        await withdrawMessage(
          user,
          { threadId: data.threadId, messageId },
          logger,
        );
      }
    }
    const start = (): Promise<ResponseType<AiStreamPostResponseOutput>> =>
      ChatStreamRepository.startStream({
        transport: transport.data,
        data,
        t,
        locale,
        logger,
        user,
        request,
        toolExecutionContext,
      });
    let result: ResponseType<AiStreamPostResponseOutput>;
    const answersAsAi = hasAnswerAsAiSendKey(data);
    if (answersAsAi || hasMessageSendKey(data)) {
      // Two copies of one message can arrive at the same moment, on different
      // nodes: before its row exists only this claim tells them apart. It also
      // covers what never gets a row (Answer as AI, incognito).
      const { endpoint, key } = answersAsAi
        ? {
            endpoint: `${definitions.POST.path.join("/")}/POST/answer-as-ai`,
            key: `${data.threadId}:${data.userMessageId}`,
          }
        : messageClaim({
            threadId: data.threadId,
            messageId: data.userMessageId,
          });
      const claim = await IdempotentRequestRepository.claim({
        user,
        endpoint,
        key,
        logger,
        // A stored message is recognised by its row as well, so a copy may
        // take over from a server that died before it wrote that row.
        ...(answersAsAi || data.rootFolderId === DefaultFolderId.INCOGNITO
          ? { runBoundMs: null, takeover: false as const }
          : { runBoundMs: DEAD_SEND_AFTER_MS }),
        signal: request?.signal,
      });
      const sharedT = sharedTranslation.scopedT(locale).t;
      switch (claim.kind) {
        case "claimed": {
          result = await start();
          if (!result.success && !answersAsAi) {
            // Refused, so nothing runs: the same message may be sent again
            // (after a top-up), and a waiting copy gets its own decision.
            await IdempotentRequestRepository.release(claim.id, logger);
            break;
          }
          const answer = serializeIdempotentAnswer(result);
          if (answer !== null) {
            await IdempotentRequestRepository.settle(claim.id, answer, logger);
          } else {
            await IdempotentRequestRepository.settleWithoutAnswer(
              claim.id,
              logger,
            );
          }
          break;
        }
        case "replay":
          return replayIdempotentAnswer({
            raw: claim.response,
            responseSchema: definitions.POST.responseSchema,
            logger,
            locale,
            platform: Platform.NEXT_API,
            endpoint,
          });
        case "unavailable":
          logger.error("Chat send could not be claimed", {
            error: claim.error,
          });
          return fail({
            message: sharedT("errors.idempotentClaimUnavailable"),
            errorType: ErrorResponseTypes.DATABASE_ERROR,
          });
        case "already-ran":
        case "caller-left":
          return fail({
            message: sharedT(
              claim.kind === "already-ran"
                ? "errors.idempotentRequestAlreadyRan"
                : "errors.idempotentRequestStillRunning",
            ),
            errorType: ErrorResponseTypes.CONFLICT,
          });
      }
    } else {
      result = await start();
    }
    // A refusal the browser may never receive (mobile network lost the
    // answer): kept so its lost-send check can show it (send-answer.ts).
    await rememberSendRefusal(user, data, result);
    return result;
  }

  private static startStream({
    transport,
    data,
    t,
    locale,
    logger,
    user,
    request,
    toolExecutionContext,
  }: Pick<CreateAiStreamParams, "data" | "t" | "locale" | "logger" | "user"> & {
    transport: ToolExecutionContext;
    request?: CreateAiStreamParams["request"];
    toolExecutionContext: ToolExecutionContext;
  }): Promise<ResponseType<AiStreamPostResponseOutput>> {
    return AiStreamRepository.createAiStream({
      data,
      t,
      locale,
      logger,
      user,
      request,
      inboundRemoteLoad: Boolean(
        transport.remoteHttpDispatch ||
        transport.remoteOriginInstanceId ||
        transport.relayReceiver,
      ),
      interactiveChat:
        request?.headers.get("sec-fetch-site") === "same-origin" ||
        request?.headers.get(CREDIT_USAGE_NATIVE_HEADER) === "react-native",
      // Another instance runs its turn here and tells this call when to stop.
      // A browser that left is not a stop: its answer is still written.
      ...(data.executionContext.mode !== "local" &&
        !toolExecutionContext.detachFromClient && {
          parentAbortSignal: toolExecutionContext.abortSignal,
        }),
      subAgentDepth: toolExecutionContext.subAgentDepth,
      fixtureScopeId: toolExecutionContext.fixtureScopeId,
      httpReceivedAt: toolExecutionContext.httpReceivedAt,
    });
  }
}
