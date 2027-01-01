import "server-only";

import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";

import { type AgentVerbParams, asAgentOwner, noSuchAgent } from "../owner";
import { readAgentSessions, readAgentTail } from "../session";
import type { AgentListRequest, AgentListResponse } from "./definition";

const DEFAULT_LINES = 20;

export class AgentListRepository {
  static list(
    params: AgentVerbParams<AgentListRequest>,
  ): Promise<ResponseType<AgentListResponse>> {
    const { data, logger, t } = params;
    return asAgentOwner(params, async ({ user }, reach) => {
      try {
        const sessions = await readAgentSessions(user.id, data.name, reach);
        const agents = sessions.map((session) => ({
          name: session.name,
          title: session.title,
          model: session.model,
          status: session.status,
          threadId: session.threadId,
          cwd: session.options?.cwd,
          startedAt: session.startedAt,
          finishedAt: session.finishedAt,
        }));
        if (data.name === undefined) {
          return success({ agents });
        }
        const [session] = sessions;
        if (!session) {
          return await noSuchAgent(t, user.id, data.name, reach);
        }
        return success({
          agents,
          tail: await readAgentTail(
            session.threadId,
            data.lines ?? DEFAULT_LINES,
          ),
          lastMessage: session.lastMessage,
          lastError: session.lastError,
        });
      } catch (error) {
        logger.error("The agents could not be read", parseError(error));
        return fail({
          message: t("follow.readFailed"),
          errorType: ErrorResponseTypes.DATABASE_ERROR,
        });
      }
    });
  }
}
