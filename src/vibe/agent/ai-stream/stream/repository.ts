import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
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

import { AiStreamRepository, type CreateAiStreamParams } from "../repository";
import { checkStreamRootAccess } from "../repository/request-access";
import { resolveStreamTransport } from "../repository/request-transport";
import { hasAnswerAsAiSendKey } from "./constants";
import definitions, { type AiStreamPostResponseOutput } from "./definition";
import { rememberSendRefusal } from "./send-answer";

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
    const start = (): Promise<ResponseType<AiStreamPostResponseOutput>> =>
      ChatStreamRepository.startStream({
        data,
        t,
        locale,
        logger,
        user,
        request,
        toolExecutionContext,
      });
    let result: ResponseType<AiStreamPostResponseOutput>;
    if (hasAnswerAsAiSendKey(data)) {
      // The action creates no user row to deduplicate against. Claim its
      // client ID before dispatch, including remote runs and incognito.
      const endpoint = `${definitions.POST.path.join("/")}/POST/answer-as-ai`;
      const claim = await IdempotentRequestRepository.claim({
        user,
        endpoint,
        key: `${data.threadId}:${data.userMessageId}`,
        logger,
        runBoundMs: null,
        takeover: false,
        signal: request?.signal,
      });
      const sharedT = sharedTranslation.scopedT(locale).t;
      switch (claim.kind) {
        case "claimed": {
          result = await start();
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
          logger.error("Answer as AI admission could not be claimed", {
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

  private static async startStream({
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
    const denial = checkStreamRootAccess(
      user.isPublic,
      data.rootFolderId,
      data.operation,
      logger,
      t,
    );
    if (denial) {
      return denial;
    }
    const transport = await resolveStreamTransport(
      toolExecutionContext,
      request?.headers,
      user,
      logger,
      t,
    );
    if (!transport.success) {
      return transport;
    }

    return AiStreamRepository.createAiStream({
      data,
      t,
      locale,
      logger,
      user,
      request,
      inboundRemoteLoad: Boolean(
        transport.data.remoteHttpDispatch ||
        transport.data.remoteOriginInstanceId ||
        transport.data.relayReceiver,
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
