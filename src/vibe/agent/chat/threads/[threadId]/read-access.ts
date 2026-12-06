import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatFolders, type ChatThread } from "../../db";
import { canViewThread } from "../../permissions/permissions";

export async function canReadThread(
  thread: ChatThread,
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
  operation?: "list-messages",
): Promise<boolean> {
  const [folder] = thread.folderId
    ? await db
        .select()
        .from(chatFolders)
        .where(eq(chatFolders.id, thread.folderId))
        .limit(1)
    : [];
  return canViewThread(
    user,
    thread,
    folder ?? null,
    logger,
    locale,
    undefined,
    operation,
  );
}
