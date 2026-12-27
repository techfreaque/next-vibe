import "server-only";

import { and, eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatFolders, type ChatThread, chatThreads } from "../../db";
import { canRenameThread } from "../../permissions/permissions";

export async function readThreadForRenamePrompt(
  threadId: string | null | undefined,
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ChatThread | undefined> {
  if (!threadId) {
    return undefined;
  }
  const [row] = await db
    .select({ thread: chatThreads, folder: chatFolders })
    .from(chatThreads)
    .leftJoin(
      chatFolders,
      and(
        eq(chatFolders.id, chatThreads.folderId),
        eq(chatThreads.rootFolderId, DefaultFolderId.PUBLIC),
      ),
    )
    .where(eq(chatThreads.id, threadId))
    .limit(1);
  if (
    row?.thread.rootFolderId === DefaultFolderId.PUBLIC &&
    !(await canRenameThread(user, row.thread, row.folder, logger, locale))
  ) {
    return undefined;
  }
  return row?.thread;
}
