import "server-only";

import { setTimeout } from "node:timers/promises";

import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import { ThreadStreamingState } from "../../../chat/enum";
import { scopedTranslation as cancelTranslation } from "../../cancel/i18n";
import { cancelRepository } from "../../cancel/repository";
import { type AgentVerbParams, asAgentOwner, noSuchAgent } from "../owner";
import { findAgentThread } from "../session";
import type { AgentStopRequest, AgentStopResponse } from "./definition";

/** Below the 30 seconds a caller waits for an answer. */
const STOP_WAIT_MS = 25_000;
const STOP_POLL_MS = 200;

export class AgentStopRepository {
  /** The Stop of the chat, answered once the turn and its commands have ended. */
  static stop(
    params: AgentVerbParams<AgentStopRequest>,
  ): Promise<ResponseType<AgentStopResponse>> {
    const { data, logger, locale, t } = params;
    return asAgentOwner<AgentStopResponse>(params, async ({ user }, reach) => {
      const thread = await findAgentThread(user.id, data.name, reach);
      if (!thread) {
        return await noSuchAgent(t, user.id, data.name, reach);
      }
      if (thread.streamingState === ThreadStreamingState.IDLE) {
        return success({ interrupted: false });
      }
      const runId = thread.streamingRunId ?? undefined;
      const deadline = Date.now() + STOP_WAIT_MS;
      const cancelled = await cancelRepository.cancelStream(
        { threadId: thread.id, runId },
        user,
        cancelTranslation.scopedT(locale).t,
        logger,
        locale,
        true,
      );
      if (!cancelled.success) {
        return cancelled;
      }
      if (!cancelled.data.cancelled) {
        return success({ interrupted: false });
      }
      while (Date.now() < deadline) {
        const current = await findAgentThread(user.id, thread.id, reach);
        if (
          current?.id !== thread.id ||
          current.streamingState === ThreadStreamingState.IDLE ||
          (runId && current.streamingRunId !== runId)
        ) {
          return success({ interrupted: true });
        }
        await setTimeout(STOP_POLL_MS);
      }
      return fail({
        message: t("agent.errors.stopPending", { name: data.name }),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    });
  }
}
