import "server-only";

import { and, eq } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { v1MediaJobs } from "@/v1/db";

import { chatMessages, chatThreads } from "../../../chat/db";
import { getStorageAdapter } from "../../../chat/storage";
import {
  type DeletedFileRef,
  purgeDeletedFiles,
  recordFileDeletion,
} from "../../../chat/storage/storage-purge/file-deletion";
import { parseStorageFileRef } from "../../../chat/storage/storage-url";
import { isStorageFileOwner } from "../../../chat/storage/url-utils";
import { removeVirtualRows } from "../../../cortex/embeddings/sync-virtual";
import { studioGenerations } from "../db";
import {
  apiFilter,
  chatFilter,
  readStudioChatResult,
  studioFilter,
} from "../history";
import type {
  MediaDeleteRequestOutput,
  MediaDeleteResponseOutput,
} from "./definition";
import type { MediaHistoryT } from "./i18n";

/**
 * The stored file of a result, to delete with it; "none" when there is no file
 * here, "foreign" when the caller may not delete it.
 * Read the metadata within the exact namespace from the stored result.
 * Thread ownership alone does not grant deletion of a referenced file.
 */
async function findOwnedFile(
  url: string | null,
  user: JwtPayloadType,
): Promise<DeletedFileRef | "none" | "foreign"> {
  const ref = url && parseStorageFileRef(url);
  if (!ref) {
    // Transcripts and results hosted by a provider have no file here.
    return "none";
  }
  const fileId = ref.filename.split(".")[0];
  if (!fileId) {
    return "foreign";
  }
  const storage = getStorageAdapter();
  const file = await storage.getFileMetadata(fileId, ref.threadId, {
    strict: true,
  });
  if (!file) {
    // An earlier attempt or storage cleanup may already have removed the file.
    // Queue it all the same: that also drops a leftover owner row.
    return (await storage.getFileSize(ref.threadId, ref.filename)) === null
      ? ref
      : "foreign";
  }
  if (
    file.threadId !== ref.threadId ||
    file.id !== fileId ||
    file.filename !== ref.filename ||
    !isStorageFileOwner(file, user)
  ) {
    return "foreign";
  }
  return ref;
}

export class MediaDeleteRepository {
  static async delete(
    { id, source }: MediaDeleteRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: MediaHistoryT,
  ): Promise<ResponseType<MediaDeleteResponseOutput>> {
    const notFound = fail({
      message: t("delete.notFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    const deleted = success({ deletedId: id, deletedSource: source });
    if (source !== "api" && !z.uuid().safeParse(id).success) {
      return notFound;
    }
    // Written with the row, worked after the commit.
    let purgeJobId: string | null = null;
    try {
      const outcome = await db.transaction(async (tx) => {
        if (source === "studio") {
          const [row] = await tx
            .select({
              url: studioGenerations.url,
              status: studioGenerations.status,
            })
            .from(studioGenerations)
            .where(
              and(eq(studioGenerations.id, id), studioFilter(user, undefined)),
            )
            .for("update");
          if (!row) {
            return notFound;
          }
          if (row.status !== "completed" && row.status !== "failed") {
            return fail({
              message: t("delete.inProgress"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          const file = await findOwnedFile(row.url, user);
          if (file === "foreign") {
            return notFound;
          }
          if (file !== "none") {
            purgeJobId = await recordFileDeletion(tx, [file]);
          }
          await tx
            .delete(studioGenerations)
            .where(eq(studioGenerations.id, id));
          return deleted;
        }

        if (source === "api") {
          const owner = apiFilter(user, undefined);
          if (!owner) {
            return notFound;
          }
          const [job] = await tx
            .select({ url: v1MediaJobs.resultUrl })
            .from(v1MediaJobs)
            .where(and(eq(v1MediaJobs.id, id), owner))
            .for("update");
          const file = job ? await findOwnedFile(job.url, user) : "foreign";
          if (file === "foreign") {
            return notFound;
          }
          if (file !== "none") {
            purgeJobId = await recordFileDeletion(tx, [file]);
          }
          // Keep the job and its billing record available to API clients.
          await tx
            .update(v1MediaJobs)
            .set({ resultUrl: null })
            .where(eq(v1MediaJobs.id, id));
          return deleted;
        }

        const [message] = await tx
          .select({ metadata: chatMessages.metadata })
          .from(chatMessages)
          .innerJoin(chatThreads, eq(chatMessages.threadId, chatThreads.id))
          .where(and(eq(chatMessages.id, id), chatFilter(user, undefined)))
          .for("no key update");
        const toolCall = message?.metadata?.toolCall;
        const result = readStudioChatResult(toolCall);
        if (!toolCall || !result) {
          return notFound;
        }
        const file = await findOwnedFile(result.url, user);
        if (file === "foreign") {
          return notFound;
        }
        if (file !== "none") {
          purgeJobId = await recordFileDeletion(tx, [file]);
        }
        await tx
          .update(chatMessages)
          .set({
            metadata: {
              ...message.metadata,
              toolCall: { ...toolCall, result: { mediaDeleted: true } },
            },
          })
          .where(eq(chatMessages.id, id));
        return deleted;
      });
      if (outcome.success) {
        purgeDeletedFiles(purgeJobId, logger);
        if (!user.isPublic) {
          // The message stays, its file is gone: search must not find it.
          await removeVirtualRows(user.id, "/gens", id);
        }
      }
      return outcome;
    } catch (error) {
      logger.error("Could not delete Studio media", {
        id,
        source,
        error: parseError(error),
      });
      return fail({
        message: t("delete.failed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
