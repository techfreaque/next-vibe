import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatThreads } from "../../../chat/db";
import { ThreadStreamingState } from "../../../chat/enum";
import { ensureStandardFolder } from "../../../chat/folders/standard";
import { emitThreadCreated } from "../../../chat/threads/emitter";
import type { ChatModelId } from "../../models";
import { aiRunNames } from "./db";

const namedSelection = {
  id: chatThreads.id,
  title: chatThreads.title,
  folderId: chatThreads.folderId,
  rootFolderId: chatThreads.rootFolderId,
  defaultModel: chatThreads.defaultModel,
  defaultSkill: chatThreads.defaultSkill,
  streamingState: chatThreads.streamingState,
  nativeOptions: chatThreads.nativeOptions,
  createdAt: chatThreads.createdAt,
  updatedAt: chatThreads.updatedAt,
};

export type NamedThread = Pick<
  typeof chatThreads.$inferSelect,
  keyof typeof namedSelection
>;

export async function readNamedThread(
  ownerId: string,
  name: string,
): Promise<NamedThread | undefined> {
  const [thread] = await db
    .select(namedSelection)
    .from(aiRunNames)
    .innerJoin(
      chatThreads,
      and(
        eq(aiRunNames.threadId, chatThreads.id),
        eq(chatThreads.userId, ownerId),
      ),
    )
    .where(and(eq(aiRunNames.ownerId, ownerId), eq(aiRunNames.name, name)))
    .limit(1);
  return thread;
}

/** The names one account gave its agents here, the last used first. */
export async function readAgentNames(ownerId: string): Promise<string[]> {
  const rows = await db
    .select({ name: aiRunNames.name })
    .from(aiRunNames)
    .innerJoin(chatThreads, eq(aiRunNames.threadId, chatThreads.id))
    .where(eq(aiRunNames.ownerId, ownerId))
    .orderBy(desc(chatThreads.updatedAt));
  return rows.map(({ name }) => name);
}

/** Serializes first use and fresh replacement. Previous conversations remain accessible by UUID. */
export async function openNamedThread(params: {
  user: JwtPrivatePayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  name: string;
  fresh: boolean;
  title: string;
  model: ChatModelId;
  skill: string;
  parentThreadId?: string | undefined;
}): Promise<{
  thread: NamedThread;
  isNew: boolean;
}> {
  const { user, name, model, skill, title } = params;
  const folder = await ensureStandardFolder(user.id, "subagents", params);
  const result = await db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${`ai-run:${user.id}:${name}`}, 0))`,
    );
    const match = and(
      eq(aiRunNames.ownerId, user.id),
      eq(aiRunNames.name, name),
    );
    if (!params.fresh) {
      const [existing] = await tx
        .select(namedSelection)
        .from(aiRunNames)
        .innerJoin(
          chatThreads,
          and(
            eq(aiRunNames.threadId, chatThreads.id),
            eq(chatThreads.userId, user.id),
          ),
        )
        .where(match)
        .limit(1)
        .for("update", { of: chatThreads });
      if (existing) {
        if (
          existing.defaultModel !== model ||
          existing.defaultSkill !== skill
        ) {
          const [updated] = await tx
            .update(chatThreads)
            .set({ defaultModel: model, defaultSkill: skill })
            .where(eq(chatThreads.id, existing.id))
            .returning(namedSelection);
          return { thread: updated, isNew: false };
        }
        return { thread: existing, isNew: false };
      }
    }
    const [thread] = await tx
      .insert(chatThreads)
      .values({
        userId: user.id,
        leadId: user.leadId,
        rootFolderId: folder.rootFolderId,
        folderId: folder.id,
        title,
        defaultModel: model,
        defaultSkill: skill,
        parentThreadId: params.parentThreadId ?? null,
      })
      .returning(namedSelection);
    await tx
      .insert(aiRunNames)
      .values({ ownerId: user.id, name, threadId: thread.id })
      .onConflictDoUpdate({
        target: [aiRunNames.ownerId, aiRunNames.name],
        set: { threadId: thread.id },
      });
    return { thread, isNew: true };
  });
  if (result.isNew) {
    emitThreadCreated({
      ...result.thread,
      subFolderId: result.thread.folderId,
      user,
      logger: params.logger,
      streamingState: ThreadStreamingState.IDLE,
    });
  }
  return result;
}
