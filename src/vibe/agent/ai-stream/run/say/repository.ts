import "server-only";

import { eq, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { chatMessages } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { MessagesRepository } from "../../../chat/threads/[threadId]/messages/repository";
import { stableImportUuid } from "../../../chat/threads/import/parser";
import { NO_SKILL_ID } from "../../../skills/constants";
import { runAutoQueueBranch } from "../../repository/intake/queue";
import {
  conversationTip,
  type TurnLease,
} from "../../repository/intake/turn-admission";
import { releaseThreadRun } from "../../repository/run-state/streaming-state";
import type { AiStreamPostRequestOutput } from "../../stream/definition";
import { scopedTranslation as streamTranslation } from "../../stream/i18n";
import {
  type AgentOwner,
  type AgentVerbParams,
  asAgentOwner,
  noSuchAgent,
} from "../owner";
import { findAgentThread } from "../session";
import { textFrom } from "../text-source";
import type { AgentSayRequest, AgentSayResponse } from "./definition";

const MAX_MESSAGE_LENGTH = 16_384;

type AgentThread = NonNullable<Awaited<ReturnType<typeof findAgentThread>>>;

export class AgentSayRepository {
  /**
   * A running agent gets the message like a person's send into its chat: at its
   * next step, or right after its answer. It never starts a turn on an idle
   * agent, because that turn would run inside the sender and end with it: there
   * the message joins the chat, and the next run reads it.
   */
  static say(
    params: AgentVerbParams<AgentSayRequest>,
  ): Promise<ResponseType<AgentSayResponse>> {
    const { data, t } = params;
    return asAgentOwner(params, async (owner, reach) => {
      const message = textFrom(
        data.message,
        // The field is hidden from others, a direct call could still send it.
        owner.user.roles.includes(UserPermissionRole.ADMIN)
          ? data.messageFile
          : undefined,
      );
      if (!message || message.length > MAX_MESSAGE_LENGTH) {
        return fail({
          message: t("agent.errors.message"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const thread = await findAgentThread(owner.user.id, data.name, reach);
      if (!thread) {
        return noSuchAgent(t, owner.user.id, data.name, reach);
      }
      return (
        (await AgentSayRepository.sayToRunning(
          params,
          owner,
          thread,
          message,
        )) ?? AgentSayRepository.leaveInChat(params, owner, thread, message)
      );
    });
  }

  /** Null when no run holds the chat. */
  private static async sayToRunning(
    params: AgentVerbParams<AgentSayRequest>,
    { user, toolExecutionContext }: AgentOwner,
    thread: AgentThread,
    message: string,
  ): Promise<ResponseType<AgentSayResponse> | null> {
    if (
      thread.streamingState === ThreadStreamingState.IDLE ||
      !thread.defaultModel
    ) {
      return null;
    }
    const { logger, locale } = params;
    const messageId = crypto.randomUUID();
    const send: AiStreamPostRequestOutput = {
      operation: "send",
      rootFolderId: thread.rootFolderId,
      subFolderId: thread.folderId,
      threadId: thread.id,
      userMessageId: messageId,
      parentMessageId: null,
      content: message,
      role: ChatMessageRole.USER,
      model: thread.defaultModel,
      skill: thread.defaultSkill ?? NO_SKILL_ID,
      favoriteConfig: null,
      toolConfirmations: null,
      messageHistory: [],
      voiceMode: { enabled: false },
      audioInput: { file: null },
      resumeToken: null,
      timezone: toolExecutionContext.timezone,
      attachments: null,
      executionContext: { mode: "local" },
    };
    const lease: TurnLease = {};
    const sent = await runAutoQueueBranch({
      data: send,
      user,
      userId: user.id,
      t: streamTranslation.scopedT(locale).t,
      logger,
      locale,
      allowNativeSteering: true,
      fixtureScopeId: toolExecutionContext.fixtureScopeId,
      headless: true,
      lease,
    });
    if (!sent) {
      // The run ended meanwhile and the send took the chat: give it back.
      if (lease.claim) {
        await releaseThreadRun(lease.claim, user, logger);
      }
      return null;
    }
    if (!sent.success) {
      return sent;
    }
    const [stored] = await db
      .select({
        waits: sql<boolean>`coalesce(${chatMessages.metadata}->>'isQueued' = 'true', false)`,
      })
      .from(chatMessages)
      .where(eq(chatMessages.id, messageId))
      .limit(1);
    return success(
      stored?.waits ? { delivered: false, queued: true } : { delivered: true },
    );
  }

  private static async leaveInChat(
    params: AgentVerbParams<AgentSayRequest>,
    { user }: AgentOwner,
    thread: AgentThread,
    message: string,
  ): Promise<ResponseType<AgentSayResponse>> {
    const parentId = await conversationTip(db, thread.id, null);
    const stored = await MessagesRepository.createUserMessage({
      // The same words said twice below one message are one message.
      messageId: stableImportUuid(
        "agent-say",
        thread.id,
        parentId ?? "",
        message,
      ),
      threadId: thread.id,
      rootFolderId: thread.rootFolderId,
      role: ChatMessageRole.USER,
      content: message,
      parentId,
      userId: user.id,
      user,
      authorName: null,
      logger: params.logger,
      toolExecutionContext: undefined,
    });
    return stored.landed
      ? success({
          delivered: false,
          queued: true,
          hint: params.t("say.notRunning", { name: params.data.name }),
        })
      : noSuchAgent(params.t, user.id, params.data.name, undefined);
  }
}
