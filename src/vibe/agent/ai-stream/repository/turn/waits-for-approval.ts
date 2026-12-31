/** Tells the owner and the caller that a run nobody watches waits for a person. */

import "server-only";

import { eq } from "drizzle-orm";
import { hasSomeoneToAsk } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";

import { TaskCompletion } from "../../../../execute-tool/repository/completion";
import { chatThreads } from "../../../chat/db";
import type { Turn } from "./turn";

export async function announceWaitingForApproval(turn: Turn): Promise<void> {
  const { outcome, runId } = turn;
  const { logger, user, t } = turn.asked;
  const { isIncognito, threadId, toolExecutionContext } = turn.ready;
  if (hasSomeoneToAsk(toolExecutionContext)) {
    return;
  }
  outcome.errorText ??= t("info.waitsForApproval");
  if (user.isPublic || isIncognito) {
    return;
  }
  const [thread] = await db
    .select({
      title: chatThreads.title,
      rootFolderId: chatThreads.rootFolderId,
    })
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId))
    .limit(1);
  if (!thread) {
    return;
  }
  await TaskCompletion.notifyWaitsForApproval(
    {
      userId: user.id,
      runId,
      threadId,
      rootFolderId: thread.rootFolderId,
      name: thread.title,
    },
    logger,
  );
}
