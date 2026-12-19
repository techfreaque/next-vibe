import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { ResponseType } from "next-vibe/core/route/response.schema";

import { AiStreamRepository, type CreateAiStreamParams } from "../repository";
import { checkStreamRootAccess } from "../repository/request-access";
import { resolveStreamTransport } from "../repository/request-transport";
import type { AiStreamPostResponseOutput } from "./definition";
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
    const result = await ChatStreamRepository.startStream({
      data,
      t,
      locale,
      logger,
      user,
      request,
      toolExecutionContext,
    });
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
      subAgentDepth: toolExecutionContext.subAgentDepth,
      fixtureScopeId: toolExecutionContext.fixtureScopeId,
      httpReceivedAt: toolExecutionContext.httpReceivedAt,
    });
  }
}
