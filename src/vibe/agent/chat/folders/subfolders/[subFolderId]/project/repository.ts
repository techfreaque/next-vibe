import "server-only";

import { and, asc, eq, inArray, like } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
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

import {
  fetchAncestorBranch,
  findLatestThreadMessage,
} from "../../../../../ai-stream/repository/core/tree-walk";
import { cortexNodes } from "../../../../../cortex/db";
import { buildMessageEmbedText } from "../../../../../cortex/embeddings/message-embed";
import { computeEmbeddingHash } from "../../../../../cortex/embeddings/service";
import { CortexNodeType } from "../../../../../cortex/enum";
import { scopedTranslation as cortexWriteTranslation } from "../../../../../cortex/write/i18n";
import { CortexWriteRepository } from "../../../../../cortex/write/repository";
import {
  type ChatFolder,
  chatFolders,
  chatMessages,
  chatThreads,
} from "../../../../db";
import {
  canManageFolder,
  canViewFolder,
  canViewThread,
} from "../../../../permissions/permissions";
import type {
  FolderProjectGetResponseOutput,
  FolderProjectUpdateResponseOutput,
} from "./definition";
import type { FolderProjectRemoveFileResponseOutput } from "./files/[fileId]/definition";
import { scopedTranslation as removeFileTranslation } from "./files/[fileId]/i18n";
import type { FolderProjectAddFileResponseOutput } from "./files/definition";
import { scopedTranslation as filesTranslation } from "./files/i18n";
import { scopedTranslation } from "./i18n";
import { KNOWLEDGE_ROOT, supportsFolderProjects } from "./project-roots";
import type { ProjectRecallQuery } from "./recall-ranking";

/** Max ancestors walked when resolving inherited instructions. */
const MAX_DEPTH = 12;

export function knowledgePath(folderId: string): string {
  return `${KNOWLEDGE_ROOT}/${folderId}`;
}

/** Turn a free-form file name into a safe single-segment cortex file name. */
export function toKnowledgeFileName(raw: string): string {
  const base = raw
    .trim()
    .replace(/[/\\]+/g, "-")
    .replace(/\.\.+/g, ".")
    .replace(/\s+/g, " ")
    .replace(/^\.+/, "");
  const name = base.length > 0 ? base : "untitled";
  return /\.[a-z0-9]{1,5}$/i.test(name) ? name : `${name}.md`;
}

export interface ProjectContextFile {
  name: string;
  path: string;
  content: string;
  embedding: number[] | null;
}

export interface ProjectContext {
  /** Instruction blocks, outermost ancestor first. */
  instructions: Array<{ folderName: string; text: string }>;
  /** Knowledge files of this folder and ancestors. */
  files: ProjectContextFile[];
  /** Owner of the knowledge cortex nodes (folder owner). */
  ownerUserId: string | null;
  /** Primary knowledge directory (the chat's own folder). */
  knowledgeDir: string;
  query: ProjectRecallQuery[];
}

/**
 * Resolve everything the system prompt needs for a chat running in `folderId`:
 * instructions of the folder and every ancestor (outermost first) + knowledge
 * files (owned by the folder owner) of the folder and ancestors.
 * Never throws; returns null for non-project contexts.
 */
export async function loadProjectContext(
  folderId: string,
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
  recall?: { threadId: string; messageEmbedReady?: Promise<void> },
): Promise<ProjectContext | null> {
  try {
    const self = await loadFolder(folderId);
    if (
      !self ||
      !supportsFolderProjects(self.rootFolderId) ||
      !(await canViewFolder(user, self, logger, locale))
    ) {
      return null;
    }

    const chain = [self];
    let currentId = self.parentId;
    while (currentId && chain.length < MAX_DEPTH) {
      const row = await loadFolder(currentId);
      if (!row || !(await canViewFolder(user, row, logger, locale))) {
        break;
      }
      chain.push(row);
      currentId = row.parentId;
    }

    const ordered = chain.toReversed();
    const instructions = ordered
      .filter((f) => (f.instructions ?? "").trim().length > 0)
      .map((f) => ({
        folderName: f.name,
        text: (f.instructions ?? "").trim(),
      }));

    const files: ProjectContextFile[] = [];
    if (self.userId) {
      for (const folder of ordered) {
        if (folder.userId !== self.userId) {
          continue;
        }
        const rows = await db
          .select({
            path: cortexNodes.path,
            content: cortexNodes.content,
            embedding: cortexNodes.embedding,
            contentHash: cortexNodes.contentHash,
          })
          .from(cortexNodes)
          .where(
            and(
              eq(cortexNodes.userId, self.userId),
              eq(cortexNodes.nodeType, CortexNodeType.FILE),
              like(cortexNodes.path, `${knowledgePath(folder.id)}/%`),
              eq(cortexNodes.isDeleted, false),
            ),
          )
          .orderBy(asc(cortexNodes.path))
          .limit(100);
        for (const r of rows) {
          const content = r.content ?? "";
          files.push({
            name: r.path.slice(r.path.lastIndexOf("/") + 1),
            path: r.path,
            content,
            embedding:
              r.embedding &&
              r.contentHash === computeEmbeddingHash(r.path, content)
                ? r.embedding
                : null,
          });
        }
      }
    }

    if (instructions.length === 0 && files.length === 0) {
      return null;
    }
    const query =
      recall && files.length > 0
        ? await loadProjectRecallQuery(recall, self, user, logger, locale)
        : [];
    if (!query) {
      return null;
    }
    return {
      instructions,
      files,
      ownerUserId: self.userId,
      knowledgeDir: knowledgePath(self.id),
      query,
    };
  } catch (error) {
    logger.error("Failed to load folder project context", parseError(error), {
      folderId,
    });
    return null;
  }
}

async function loadProjectRecallQuery(
  {
    threadId,
    messageEmbedReady,
  }: { threadId: string; messageEmbedReady?: Promise<void> },
  folder: ChatFolder,
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ProjectRecallQuery[] | null> {
  const [thread] = await db
    .select()
    .from(chatThreads)
    .where(
      and(eq(chatThreads.id, threadId), eq(chatThreads.folderId, folder.id)),
    )
    .limit(1);
  if (
    !thread ||
    thread.rootFolderId !== folder.rootFolderId ||
    !(await canViewThread(user, thread, folder, logger, locale))
  ) {
    return null;
  }

  const latest = await findLatestThreadMessage(threadId);
  const branch = await fetchAncestorBranch(threadId, latest?.id, logger);
  const recent = branch
    .toReversed()
    .filter((message) => !message.metadata?.compactingFailed)
    .flatMap((message) => {
      const text = buildMessageEmbedText(message);
      return text
        ? [
            {
              id: message.id,
              text,
              summary: message.metadata?.isCompacting === true,
            },
          ]
        : [];
    });
  const messages = recent.filter((message) => !message.summary).slice(0, 4);
  const summary = recent.find((message) => message.summary);
  if (messages.length === 0) {
    return summary ? [{ text: summary.text, embedding: null, weight: 1 }] : [];
  }

  await messageEmbedReady?.catch(() => undefined);
  const vectors = await db
    .select({ id: chatMessages.id, embedding: chatMessages.embedding })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        inArray(
          chatMessages.id,
          messages.map((message) => message.id),
        ),
      ),
    );
  const embeddings = new Map(vectors.map((row) => [row.id, row.embedding]));
  return [
    ...messages.map((message, index) => ({
      text: message.text,
      embedding: embeddings.get(message.id) ?? null,
      weight: index === 0 ? 1 : 0.5,
    })),
    ...(summary ? [{ text: summary.text, embedding: null, weight: 0.25 }] : []),
  ];
}

async function loadFolder(id: string): Promise<ChatFolder | null> {
  const [row] = await db
    .select()
    .from(chatFolders)
    .where(eq(chatFolders.id, id))
    .limit(1);
  return row ?? null;
}

export class FolderProjectRepository {
  static async getProject(
    user: JwtPayloadType,
    data: { id: string },
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<FolderProjectGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (user.isPublic) {
      return fail({
        message: t("get.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    try {
      const folder = await loadFolder(data.id);
      if (!folder) {
        return fail({
          message: t("get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (!supportsFolderProjects(folder.rootFolderId)) {
        logger.warn("Folder project read rejected for unsupported root", {
          rootFolderId: folder.rootFolderId,
        });
        return fail({
          message: t("get.errors.notSupported.title"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (!(await canViewFolder(user, folder, logger, locale))) {
        return fail({
          message: t("get.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const dir = knowledgePath(folder.id);
      const rows = folder.userId
        ? await db
            .select({
              id: cortexNodes.id,
              path: cortexNodes.path,
              size: cortexNodes.size,
              updatedAt: cortexNodes.updatedAt,
            })
            .from(cortexNodes)
            .where(
              and(
                eq(cortexNodes.userId, folder.userId),
                eq(cortexNodes.nodeType, CortexNodeType.FILE),
                like(cortexNodes.path, `${dir}/%`),
                eq(cortexNodes.isDeleted, false),
              ),
            )
            .orderBy(asc(cortexNodes.path))
            .limit(100)
        : [];
      return success({
        folderName: folder.name,
        instructions: folder.instructions,
        knowledgePath: dir,
        canManage: await canManageFolder(user, folder, logger, locale),
        files: rows.map((r) => ({
          fileId: r.id,
          name: r.path.slice(r.path.lastIndexOf("/") + 1),
          path: r.path,
          size: r.size,
          updatedAt: r.updatedAt,
        })),
      });
    } catch (error) {
      logger.error("Folder project read failed", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async updateInstructions(
    user: JwtPayloadType,
    data: { id: string; instructions: string | null },
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<FolderProjectUpdateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (user.isPublic) {
      return fail({
        message: t("patch.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    try {
      const folder = await loadFolder(data.id);
      if (!folder) {
        return fail({
          message: t("patch.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (!supportsFolderProjects(folder.rootFolderId)) {
        return fail({
          message: t("patch.errors.notSupported.title"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (!(await canManageFolder(user, folder, logger, locale))) {
        return fail({
          message: t("patch.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const trimmed = (data.instructions ?? "").trim();
      const next = trimmed.length > 0 ? trimmed : null;
      await db
        .update(chatFolders)
        .set({ instructions: next, updatedAt: new Date() })
        .where(eq(chatFolders.id, folder.id));
      logger.info("Folder project instructions updated", {
        folderId: folder.id,
        hasInstructions: next !== null,
      });
      return success({ folderId: folder.id, hasInstructions: next !== null });
    } catch (error) {
      logger.error("Folder project update failed", parseError(error));
      return fail({
        message: t("patch.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async addFile(
    user: JwtPayloadType,
    data: { id: string; name: string; content: string },
    logger: EndpointLogger,
    locale: CountryLanguage,
    toolExecutionContext: Parameters<
      typeof CortexWriteRepository.writeFile
    >[0]["toolExecutionContext"],
  ): Promise<ResponseType<FolderProjectAddFileResponseOutput>> {
    const { t } = filesTranslation.scopedT(locale);
    if (user.isPublic) {
      return fail({
        message: t("post.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    try {
      const folder = await loadFolder(data.id);
      if (!folder?.userId) {
        return fail({
          message: t("post.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (!supportsFolderProjects(folder.rootFolderId)) {
        return fail({
          message: t("post.errors.notSupported.title"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (!(await canManageFolder(user, folder, logger, locale))) {
        return fail({
          message: t("post.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const path = `${knowledgePath(folder.id)}/${toKnowledgeFileName(data.name)}`;
      const written = await CortexWriteRepository.writeFile({
        userId: folder.userId,
        user,
        locale,
        path,
        content: data.content,
        createParents: true,
        logger,
        t: cortexWriteTranslation.scopedT(locale).t,
        toolExecutionContext,
      });
      if (!written.success) {
        return fail({
          message: t("post.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      const [node] = await db
        .select({ id: cortexNodes.id })
        .from(cortexNodes)
        .where(
          and(
            eq(cortexNodes.userId, folder.userId),
            eq(cortexNodes.path, written.data.responsePath),
          ),
        )
        .limit(1);
      if (!node) {
        return fail({
          message: t("post.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      return success({ fileId: node.id, path: written.data.responsePath });
    } catch (error) {
      logger.error("Folder project add file failed", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async removeFile(
    user: JwtPayloadType,
    data: { id: string; fileId: string },
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<FolderProjectRemoveFileResponseOutput>> {
    const { t } = removeFileTranslation.scopedT(locale);
    if (user.isPublic) {
      return fail({
        message: t("delete.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    try {
      const folder = await loadFolder(data.id);
      if (!folder?.userId) {
        return fail({
          message: t("delete.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (!(await canManageFolder(user, folder, logger, locale))) {
        return fail({
          message: t("delete.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      // The node must live inside THIS folder's knowledge dir (scoping).
      const [node] = await db
        .select({ id: cortexNodes.id, path: cortexNodes.path })
        .from(cortexNodes)
        .where(
          and(
            eq(cortexNodes.id, data.fileId),
            eq(cortexNodes.userId, folder.userId),
            eq(cortexNodes.nodeType, CortexNodeType.FILE),
            like(cortexNodes.path, `${knowledgePath(folder.id)}/%`),
          ),
        )
        .limit(1);
      if (!node) {
        return fail({
          message: t("delete.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      await db.delete(cortexNodes).where(eq(cortexNodes.id, node.id));
      return success({ removedPath: node.path });
    } catch (error) {
      logger.error("Folder project remove file failed", parseError(error));
      return fail({
        message: t("delete.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
