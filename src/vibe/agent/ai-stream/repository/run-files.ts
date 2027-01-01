import "server-only";

/**
 * The files one run left behind, read from its stored tool calls and looked up
 * where they lie. A model's report can name a file it never wrote or mistype
 * the link of one it did, so whoever gets the report gets this list beside it.
 */
import { and, asc, desc, eq, gt, inArray, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { splitToolTarget } from "next-vibe/execute-tool/tool-target";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { readResourceRecord } from "next-vibe/unified-ui/templates/collection/projection";

import { getEndpoint } from "@/generated/endpoints/endpoint";

import { chatMessages, type ToolCall } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import {
  normalizeStoredMediaCall,
  readStoredChatMediaResult,
} from "../../chat/storage/tool-media-result";
import { hasToolAnswer } from "../../chat/threads/[threadId]/messages/widget/tool-call-result";
import { cortexDownloadUrl } from "../../cortex/_shared/document-download";
import { cortexNodes } from "../../cortex/db";
import { CortexNodeType } from "../../cortex/enum";
import { DOCUMENTS_PREFIX, MEMORIES_PREFIX } from "../../cortex/repository";
import type { AiStreamRunPostResponseOutput } from "../run/definition";

type WrittenFile = NonNullable<
  AiStreamRunPostResponseOutput["writtenFiles"]
>[number];

/** Where a run starts in a chat that already has messages. */
export async function newestMessage(threadId: string): Promise<string | null> {
  const [newest] = await db
    .select({ id: chatMessages.id })
    .from(chatMessages)
    .where(eq(chatMessages.threadId, threadId))
    .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id))
    .limit(1);
  return newest?.id ?? null;
}

/** The files of one call, and whether they lie in the Cortex of this instance. */
async function filesOfCall(
  call: ToolCall,
): Promise<{ files: readonly WrittenFile[]; isHere: boolean }> {
  const media = readStoredChatMediaResult(call)?.url;
  if (media) {
    const name = media.split(/[?#]/u)[0]?.split("/").at(-1);
    return {
      files: [{ path: name || media, downloadUrl: media }],
      isHere: false,
    };
  }
  const ran = normalizeStoredMediaCall(call);
  const target = splitToolTarget(ran.toolName);
  const definition = await getEndpoint(target.toolName);
  const response = readResourceRecord(ran.result);
  return {
    files:
      (response && definition?.resultFiles?.({ response }))?.flatMap((file) =>
        file ? [{ path: file.path, downloadUrl: file.downloadUrl }] : [],
      ) ?? [],
    isHere: !(target.instanceId ?? call.remoteInstanceId),
  };
}

const isStored = (path: string): boolean =>
  [DOCUMENTS_PREFIX, MEMORIES_PREFIX].some((root) =>
    path.startsWith(`${root}/`),
  );

export async function writtenFilesOf({
  threadId,
  after,
  user,
  locale,
}: {
  threadId: string;
  /** The newest message from before the run, null in a new chat. */
  after: string | null;
  user: JwtPayloadType;
  locale: CountryLanguage;
}): Promise<WrittenFile[]> {
  const rows = await db
    .select({ metadata: chatMessages.metadata })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        eq(chatMessages.role, ChatMessageRole.TOOL),
        after
          ? gt(
              chatMessages.createdAt,
              sql`(SELECT m.created_at FROM ${chatMessages} m WHERE m.id = ${after})`,
            )
          : undefined,
      ),
    )
    .orderBy(asc(chatMessages.createdAt));

  // One entry per file, however many calls touched it.
  const written = new Map<string, WrittenFile>();
  const here = new Set<string>();
  for (const { metadata } of rows) {
    const call = metadata?.toolCall;
    if (!call || !hasToolAnswer(call)) {
      continue;
    }
    const { files, isHere } = await filesOfCall(call);
    for (const file of files) {
      written.set(file.path, file);
      if (isHere && isStored(file.path)) {
        here.add(file.path);
      }
    }
  }

  const live =
    here.size === 0 || user.isPublic
      ? []
      : await db
          .select({ path: cortexNodes.path })
          .from(cortexNodes)
          .where(
            and(
              eq(cortexNodes.userId, user.id),
              inArray(cortexNodes.path, [...here]),
              eq(cortexNodes.nodeType, CortexNodeType.FILE),
              eq(cortexNodes.isDeleted, false),
            ),
          );
  const livePaths = new Set(live.map(({ path }) => path));
  return [...written.values()].map(({ path, downloadUrl }) => {
    if (!here.has(path)) {
      return { path, downloadUrl };
    }
    // Written, but since moved or deleted: a link would lead nowhere.
    return livePaths.has(path)
      ? {
          path,
          downloadUrl: cortexDownloadUrl(
            coreEnv.NEXT_PUBLIC_APP_URL,
            locale,
            path,
          ),
        }
      : { path };
  });
}
