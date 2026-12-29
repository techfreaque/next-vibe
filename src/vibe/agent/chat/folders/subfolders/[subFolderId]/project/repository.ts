import "server-only";

import type { ModelMessage } from "ai";
import { and, asc, eq, inArray, like } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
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
import type { Platform } from "next-vibe/platforms/platforms";

import {
  MID_STREAM_SUMMARY_NOTE,
  MID_STREAM_SUMMARY_PREFIX,
} from "../../../../../ai-stream/repository/compacting/mid-stream-partition";
import {
  fetchAncestorBranch,
  findLatestThreadMessage,
} from "../../../../../ai-stream/repository/context/tree-walk";
import { cortexNodes } from "../../../../../cortex/db";
import { buildMessageEmbedText } from "../../../../../cortex/embeddings/message-embed";
import { computeEmbeddingHash } from "../../../../../cortex/embeddings/service";
import { CortexNodeType } from "../../../../../cortex/enum";
import { commitCortex, cortexCaller } from "../../../../../cortex/store/store";
import { scopedTranslation as cortexWriteTranslation } from "../../../../../cortex/write/i18n";
import { CortexWriteRepository } from "../../../../../cortex/write/repository";
import {
  type ChatFolder,
  chatFolders,
  chatMessages,
  chatThreads,
} from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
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
import { projectStoryImports } from "./import/db";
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
  readableFolderIds: string[];
  query: ProjectRecallQuery[];
}

interface ProjectRecallRequest {
  threadId: string;
  messageEmbedReady?: Promise<void>;
  step?: { branchTip: string | null; messages: readonly ModelMessage[] };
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
  recall?: ProjectRecallRequest,
): Promise<ProjectContext | null> {
  try {
    if (recall?.step) {
      await recall.messageEmbedReady?.catch(() => undefined);
    }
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
          .orderBy(asc(cortexNodes.path));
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
    const query = recall
      ? await loadProjectRecallQuery(
          recall,
          self,
          user,
          logger,
          locale,
          files.length > 0,
        )
      : [];
    if (!query) {
      return null;
    }
    return {
      instructions,
      files,
      ownerUserId: self.userId,
      knowledgeDir: knowledgePath(self.id),
      readableFolderIds: ordered.map((folder) => folder.id),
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
  { threadId, messageEmbedReady, step }: ProjectRecallRequest,
  folder: ChatFolder,
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
  hasFiles: boolean,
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

  if (!hasFiles) {
    return [];
  }
  const tip = step
    ? step.branchTip
    : (await findLatestThreadMessage(threadId))?.id;
  if (!step) {
    await messageEmbedReady?.catch(() => undefined);
  }
  const branch = await fetchAncestorBranch(threadId, tip, logger);
  const recent = branch
    .toReversed()
    .filter((message) => !message.metadata?.compactingFailed)
    .flatMap((message) => {
      const text = buildMessageEmbedText(message);
      return text
        ? [
            {
              id: message.id,
              role: message.role,
              text,
              summary: message.metadata?.isCompacting === true,
            },
          ]
        : [];
    });
  const storedSummary = recent.find((message) => message.summary)?.text;
  const storedMessages = recent.filter((message) => !message.summary);
  let summary = storedSummary;
  let messages: Array<{ id?: string; text: string }> = storedMessages.slice(
    0,
    4,
  );
  if (step) {
    // Use the prepared prompt: a compacting row cuts the stored branch at the
    // summary, while the provider still receives retained turns and the user
    // request. Match stored vectors only to identical text on the active branch.
    messages = [];
    let cursor = 0;
    for (const message of step.messages.toReversed()) {
      if (
        message.role === "system" &&
        message.content.startsWith(MID_STREAM_SUMMARY_PREFIX) &&
        message.content.endsWith(MID_STREAM_SUMMARY_NOTE)
      ) {
        summary =
          buildMessageEmbedText({
            role: "assistant",
            content: message.content.slice(
              MID_STREAM_SUMMARY_PREFIX.length,
              -MID_STREAM_SUMMARY_NOTE.length,
            ),
            metadata: null,
          }) ?? undefined;
        continue;
      }
      if (
        messages.length === 4 ||
        (message.role !== "user" && message.role !== "assistant")
      ) {
        continue;
      }
      const content =
        typeof message.content === "string"
          ? message.content
          : (message.content.find((part) => part.type === "text")?.text ?? "");
      const text = buildMessageEmbedText({
        role: message.role,
        content,
        metadata: null,
      });
      if (!text || (message.role === "assistant" && text === storedSummary)) {
        continue;
      }
      const role =
        message.role === "user"
          ? ChatMessageRole.USER
          : ChatMessageRole.ASSISTANT;
      const index = storedMessages.findIndex(
        (row, position) =>
          position >= cursor && row.role === role && row.text === text,
      );
      const stored = storedMessages[index];
      if (stored) {
        cursor = index + 1;
      }
      messages.push({ id: stored?.id, text });
    }
  }

  const ids = messages.flatMap(({ id }) => (id ? [id] : []));
  const vectors =
    ids.length > 0
      ? await db
          .select({ id: chatMessages.id, embedding: chatMessages.embedding })
          .from(chatMessages)
          .where(
            and(
              eq(chatMessages.threadId, threadId),
              inArray(chatMessages.id, ids),
            ),
          )
      : [];
  const embeddings = new Map(vectors.map((row) => [row.id, row.embedding]));
  return [
    ...messages.map((message, index) => ({
      text: message.text,
      embedding: message.id ? (embeddings.get(message.id) ?? null) : null,
      weight: index === 0 ? 1 : 0.5,
    })),
    ...(summary
      ? [
          {
            text: summary,
            embedding: null,
            weight: messages.length > 0 ? 0.25 : 1,
          },
        ]
      : []),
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
    toolExecutionContext: ToolExecutionContext,
    platform: Platform,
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
        platform,
      });
      if (!written.success) {
        return written;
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
    toolExecutionContext: ToolExecutionContext,
    platform: Platform,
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
            eq(cortexNodes.isDeleted, false),
          ),
        )
        .limit(1);
      if (!node) {
        return fail({
          message: t("delete.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const caller = await cortexCaller({
        userId: folder.userId,
        user,
        locale,
        toolExecutionContext,
        platform,
      });
      const removed = await commitCortex(caller, (store) =>
        store.remove(node.path),
      );
      if (!removed.success) {
        return removed;
      }
      // The passages read from the file go with it.
      await db
        .delete(projectStoryImports)
        .where(eq(projectStoryImports.fileId, node.id));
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
