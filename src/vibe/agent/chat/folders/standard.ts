import "server-only";

import { and, eq, type SQL, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";

import { chatFolders, chatThreads } from "../db";
import { isUuid } from "../slugify";
import type { StandardKind } from "./standard-name";

type Folder = typeof chatFolders.$inferSelect;

const defaults: Record<
  StandardKind,
  { name: string; icon: IconKey; color?: string }
> = {
  dreams: { name: "Dreams", icon: "moon", color: "#6366f1" },
  autopilot: { name: "Autopilot", icon: "zap", color: "#f59e0b" },
  mama: { name: "Mama", icon: "heart", color: "#ec4899" },
  subagents: { name: "Subagents", icon: "bot" },
};

function identity(userId: string, kind: StandardKind): SQL | undefined {
  return and(
    eq(chatFolders.userId, userId),
    eq(chatFolders.standardKind, kind),
    eq(chatFolders.rootFolderId, DefaultFolderId.BACKGROUND),
  );
}

export async function findStandardFolder(
  userId: string,
  kind: StandardKind,
): Promise<Folder | undefined> {
  const [folder] = await db
    .select()
    .from(chatFolders)
    .where(identity(userId, kind))
    .limit(1);
  return folder;
}

export async function ensureStandardFolder(
  userId: string,
  kind: StandardKind,
  delivery?: {
    user: JwtPrivatePayloadType;
    logger: EndpointLogger;
    locale: CountryLanguage;
  },
): Promise<Folder> {
  const { folder, created } = await db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${`standard-folder:${userId}:${kind}`}, 0))`,
    );
    const [existing] = await tx
      .select()
      .from(chatFolders)
      .where(identity(userId, kind))
      .limit(1);
    if (existing) {
      return { folder: existing, created: false };
    }

    const [inserted] = await tx
      .insert(chatFolders)
      .values({
        userId,
        rootFolderId: DefaultFolderId.BACKGROUND,
        standardKind: kind,
        useStandardName: true,
        pinned: true,
        ...defaults[kind],
      })
      .returning();
    return { folder: inserted, created: true };
  });
  if (created && delivery) {
    const { ChatFoldersRepository } =
      await import("./[rootFolderId]/repository");
    await ChatFoldersRepository.emitCreated(
      folder,
      delivery.user,
      delivery.logger,
      delivery.locale,
    );
  }
  return folder;
}

export async function resolveLegacyRunFolder(
  userId: string,
  folderId: string,
): Promise<
  | Pick<typeof chatThreads.$inferSelect, "id" | "rootFolderId" | "folderId">
  | undefined
> {
  if (!isUuid(folderId)) {
    return undefined;
  }
  const [thread] = await db
    .select({
      id: chatThreads.id,
      rootFolderId: chatThreads.rootFolderId,
      folderId: chatThreads.folderId,
    })
    .from(chatThreads)
    .where(
      and(
        eq(chatThreads.userId, userId),
        eq(chatThreads.legacyRunFolderId, folderId),
      ),
    )
    .limit(1);
  return thread;
}
