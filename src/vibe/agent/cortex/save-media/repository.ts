import "server-only";

/**
 * Cortex Save Media Repository
 *
 * /gens/ and /uploads/ are automatic, read-only collections tied to chats:
 * deleting a chat deletes its media. Saving copies one file into its own
 * storage object (a fresh namespace owned by the user, never a thread's) and
 * writes a Cortex file under /documents (or /memories) that points to it.
 * Thread deletes and their purges only touch the thread's namespace, and the
 * orphan sweep keeps every namespace a live Cortex file references
 * (storage/thread-orphan-sweep/references.ts). The trash keeps the copy
 * until the saved file is erased for good.
 *
 * Incognito and guest media stay out of account storage: a lead-owned file
 * and any call from an incognito chat are refused.
 */
import { and, eq, sql } from "drizzle-orm";
import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { getStorageAdapter } from "../../chat/storage/index";
import { parseStorageFileRef } from "../../chat/storage/storage-url";
import { collectMediaFailure } from "../../media/shared/media-generation";
import { loadOwnMediaFile } from "../../media/shared/own-media-file";
import { linkedFileId } from "../_shared/file-link";
import { linkedFilePath, linkToFile } from "../_shared/file-links";
import { cortexNodes } from "../db";
import { CortexNodeType } from "../enum";
import { resolveGenMedia } from "../mounts/gens";
import { resolveUploadAttachment } from "../mounts/uploads";
import {
  DOCUMENTS_PREFIX,
  getCanonicalWritablePrefix,
  getNode,
  getPathValidationError,
  normalizePath,
  normalizeToCanonicalPath,
} from "../repository";
import { scopedTranslation as writeScopedTranslation } from "../write/i18n";
import { CortexWriteRepository } from "../write/repository";
import type { CortexSaveMediaResponseOutput } from "./definition";
import type { CortexSaveMediaT } from "./i18n";

/** Largest file one save copies. */
export const CORTEX_SAVE_MEDIA_MAX_BYTES = 250 * 1024 * 1024;

/** Folder a save lands in when no destination is given. */
export const CORTEX_SAVE_MEDIA_DEFAULT_DIR = `${DOCUMENTS_PREFIX}/media`;

const LOG_TAG = "[CortexSaveMedia]";

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/ogg": "ogg",
  "audio/webm": "webm",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "application/pdf": "pdf",
};

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replaceAll(/\.[a-z0-9]{2,5}$/g, "")
      .replaceAll(/[^a-z0-9]+/g, "-")
      .replaceAll(/^-|-$/g, "")
      .slice(0, 50) || "media"
  );
}

function yamlString(value: string): string {
  return `"${value.replaceAll("\\", "\\\\").replaceAll('"', '\\"').replaceAll("\n", " ")}"`;
}

/** Markdown for the Cortex file: frontmatter + the media inline. */
export function buildSavedMediaNode(params: {
  title: string;
  /** What it shows, in the words it was made or uploaded with. */
  description: string;
  mediaUrl: string;
  mimeType: string;
  size: number;
  savedFrom: string;
  savedAt: Date;
}): string {
  const { title, description, mediaUrl, mimeType, size, savedFrom, savedAt } =
    params;
  const label = title.replaceAll(/[[\]]/g, "").slice(0, 120);
  // Images and MP4/WebM videos render inline from image syntax (the markdown
  // renderer plays videos); everything else is a link.
  const inline = mimeType.startsWith("image/") || mimeType.startsWith("video/");
  return [
    "---",
    `mediaUrl: ${yamlString(mediaUrl)}`,
    `mimeType: ${yamlString(mimeType)}`,
    `size: ${String(size)}`,
    `savedFrom: ${yamlString(savedFrom)}`,
    `savedAt: ${yamlString(savedAt.toISOString())}`,
    "---",
    "",
    `# ${label}`,
    "",
    ...(description && description !== title ? [description, ""] : []),
    inline ? `![${label}](${mediaUrl})` : `[${label}](${mediaUrl})`,
    "",
  ].join("\n");
}

interface ResolvedSource {
  url: string;
  title: string;
}

async function resolveSource(
  userId: string,
  source: string,
): Promise<ResolvedSource | null> {
  const trimmed = source.trim();
  if (trimmed.startsWith("/gens/")) {
    const gen = await resolveGenMedia(userId, trimmed);
    return gen ? { url: gen.mediaUrl, title: gen.prompt } : null;
  }
  if (trimmed.startsWith("/uploads/")) {
    const upload = await resolveUploadAttachment(userId, trimmed);
    return upload ? { url: upload.url, title: upload.filename } : null;
  }
  // A file kept before, by its link or path.
  const kept = await getNode(userId, await linkedFilePath(userId, trimmed));
  if (kept) {
    const url = kept.frontmatter["mediaUrl"];
    return typeof url === "string"
      ? { url, title: kept.path.slice(kept.path.lastIndexOf("/") + 1) }
      : null;
  }
  const ref = parseStorageFileRef(trimmed);
  return ref ? { url: trimmed, title: ref.filename } : null;
}

export class CortexSaveMediaRepository {
  /** Resolve references to live workspace entries without opening the media. */
  static async resolveSavedReference(
    userId: string,
    value: string,
  ): Promise<{ path: string | null; ambiguous?: true } | null> {
    const id = linkedFileId(value);
    const ref = parseStorageFileRef(value);
    if (!id && !ref) {
      return null;
    }
    const mediaUrl = sql<
      string | null
    >`${cortexNodes.frontmatter}->>'mediaUrl'`;
    const suffix = ref ? `/${ref.threadId}/${ref.filename}` : "";
    const rows = await db
      .select({ path: cortexNodes.path, url: mediaUrl })
      .from(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, userId),
          eq(cortexNodes.isDeleted, false),
          id
            ? eq(cortexNodes.id, id)
            : and(
                eq(cortexNodes.nodeType, CortexNodeType.FILE),
                sql`right(split_part(split_part(${mediaUrl}, '?', 1), '#', 1), ${suffix.length}) = ${suffix}`,
              ),
        ),
      );
    const matches = ref
      ? rows.filter(({ url }) => {
          const candidate = url ? parseStorageFileRef(url) : null;
          return (
            candidate?.threadId === ref.threadId &&
            candidate.filename === ref.filename
          );
        })
      : rows;
    return matches.length > 1
      ? { path: null, ambiguous: true }
      : { path: matches[0]?.path ?? null };
  }

  static async saveMedia({
    user,
    locale,
    source,
    path: rawPath,
    title: requestedTitle,
    logger,
    t,
    toolExecutionContext,
    platform,
    changeId,
  }: {
    /** Calls made together share it. */
    changeId?: string | undefined;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    source: string;
    path: string | undefined;
    title: string | undefined;
    logger: EndpointLogger;
    t: CortexSaveMediaT;
    toolExecutionContext: ToolExecutionContext;
    platform: Platform;
  }): Promise<ResponseType<CortexSaveMediaResponseOutput>> {
    if (toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO) {
      return fail({
        message: t("post.errors.incognito"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    const resolved = await resolveSource(user.id, source);
    if (!resolved) {
      const trimmed = source.trim();
      const sourceKind = trimmed.startsWith("/gens/")
        ? "gens"
        : trimmed.startsWith("/uploads/")
          ? "uploads"
          : "other";
      logger.info(`${LOG_TAG} Source not resolvable`, { sourceKind });
      return withRouteFailureSource(
        fail({
          message: t("post.errors.sourceNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "handler-result",
        "cortex-save-media-source-unresolved",
        { sourceKind },
      );
    }

    const fileMissing = collectMediaFailure();
    const file = await loadOwnMediaFile({
      url: resolved.url,
      position: 1,
      user,
      locale,
      logger,
      logTag: LOG_TAG,
      onFailure: fileMissing.onFailure,
    });
    if (!file) {
      return fileMissing.refusal(
        fail({
          message: fileMissing.withHint(
            t("post.errors.sourceNotFound"),
            locale,
          ),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "cortex-save-media-file-unavailable",
      );
    }
    if (file.leadId) {
      return fail({
        message: t("post.errors.incognito"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    if (file.bytes.length > CORTEX_SAVE_MEDIA_MAX_BYTES) {
      return fail({
        message: t("post.errors.tooLarge", {
          limit: Math.round(CORTEX_SAVE_MEDIA_MAX_BYTES / (1024 * 1024)),
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const mimeType = file.mimeType || "application/octet-stream";
    const title = requestedTitle?.trim() || resolved.title;
    const extension =
      file.filename?.split(".").pop() ?? EXTENSION_BY_MIME[mimeType] ?? "bin";
    const destination = normalizeToCanonicalPath(
      normalizePath(
        rawPath?.trim() ||
          `${CORTEX_SAVE_MEDIA_DEFAULT_DIR}/${new Date().toISOString().slice(0, 7)}/${slugify(title)}-${crypto.randomUUID().slice(0, 8)}.md`,
      ),
      locale,
    );
    if (
      getPathValidationError(destination) !== null ||
      !getCanonicalWritablePrefix(destination, locale)
    ) {
      return fail({
        message: t("post.errors.destinationNotWritable"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    if (await getNode(user.id, destination)) {
      return fail({
        message: t("post.errors.destinationExists", { path: destination }),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }

    // The copy: its own namespace, owned by the account (never a lead).
    const namespace = crypto.randomUUID();
    let stored: { url: string; fileId: string };
    try {
      const uploaded = await getStorageAdapter().uploadFile(file.bytes, {
        filename: `${slugify(title)}.${extension}`,
        mimeType,
        threadId: namespace,
        userId: user.id,
      });
      stored = { url: uploaded.url, fileId: uploaded.fileId };
    } catch (error) {
      logger.error(`${LOG_TAG} Failed to store the copy`, {
        error: parseError(error).message,
        bytes: file.bytes.length,
        mimeType,
      });
      return fail({
        message: t("post.errors.storeFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    if (!stored.url) {
      logger.error(`${LOG_TAG} Storage returned no URL for the copy`, {
        bytes: file.bytes.length,
        mimeType,
      });
      return fail({
        message: t("post.errors.storeFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    const { t: writeT } = writeScopedTranslation.scopedT(locale);
    const written = await CortexWriteRepository.writeFile({
      changeId,
      userId: user.id,
      user,
      locale,
      path: destination,
      content: buildSavedMediaNode({
        title,
        description: resolved.title.replaceAll(/\s+/g, " ").slice(0, 300),
        mediaUrl: stored.url,
        mimeType,
        size: file.bytes.length,
        savedFrom: source.trim(),
        savedAt: new Date(),
      }),
      createParents: true,
      logger,
      t: writeT,
      toolExecutionContext,
      platform,
    });
    if (!written.success) {
      // No Cortex file points to the copy: remove it right away.
      await getStorageAdapter()
        .deleteFile(stored.fileId, namespace)
        .catch((error: Error) => {
          logger.warn(`${LOG_TAG} Unused copy not removed`, {
            error: parseError(error).message,
          });
        });
      return written;
    }

    logger.info(`${LOG_TAG} Media saved to Cortex`, {
      mimeType,
      bytes: file.bytes.length,
      sourceKind: source.startsWith("/gens/")
        ? "gens"
        : source.startsWith("/uploads/")
          ? "uploads"
          : "storage-url",
    });
    const node = await getNode(user.id, written.data.responsePath);
    return success({
      responsePath: written.data.responsePath,
      ...(node && { link: linkToFile(node) }),
      mediaUrl: stored.url,
      mimeType,
      size: file.bytes.length,
    });
  }
}
