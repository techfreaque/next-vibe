import "server-only";

/**
 * Cortex Edit Repository
 * Find-and-replace or line-range editing within document workspace files
 */
import { and, eq } from "drizzle-orm";
import {
  rootlessToolExecutionContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import type { RemoteEventHandlerProps } from "next-vibe/core/route/handler-realtime";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { withHttpFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { createEndpointEmitter } from "next-vibe/realtime/core/emitter";

import type { CortexDiff } from "../_shared/content-diff";
import {
  applyLineReplace,
  applyTolerantFindReplace,
  closestLines,
} from "../_shared/edit-operations";
import { CORTEX_LIST_ALIAS, CORTEX_WRITE_ALIAS } from "../constants";
import { cortexNodes } from "../db";
import { CortexCreditFeature, CortexNodeType } from "../enum";
import {
  basename,
  DOCUMENTS_PREFIX,
  findFilesByName,
  getMountPrefix,
  getNode,
  getVirtualTemplateEntries,
  isValidPath,
  isVirtualWritable,
  isWritablePath,
  materializeTemplateEntries,
  MEMORIES_PREFIX,
  normalizePath,
  normalizeToCanonicalPath,
  parentPath,
  parseFrontmatter,
} from "../repository";
import {
  buildCortexDiff,
  cortexRevisionSource,
  recordCortexRevision,
} from "../revert/revisions";
import { CortexRevisionOperation } from "../revisions/enum";
import editDefinitions from "./definition";
import { resolveEditReplacement } from "./edit-params";
import { type CortexEditT, scopedTranslation } from "./i18n";

/**
 * Names the edit params the caller actually supplied. The error then points at
 * what arrived instead of only restating the contract, which is what an agent
 * needs to correct its next call.
 */
function listProvidedEditParams(
  t: CortexEditT,
  provided: {
    find?: string;
    replace?: string;
    startLine?: number;
    endLine?: number;
    newContent?: string;
  },
): string {
  const names = Object.entries(provided)
    .filter(([, value]) => value !== undefined)
    .map(([name]) => name);
  return names.length > 0
    ? names.join(", ")
    : t("patch.errors.noParamsProvided");
}

interface CortexEditResult {
  responsePath: string;
  size: number;
  replacements: number;
  updatedAt: Date;
  /** Pass to cortex-revert to undo this edit. Null when not stored. */
  revisionId: string | null;
  diff: CortexDiff | null;
}

export class CortexEditRepository {
  private static notFound(
    logger: EndpointLogger,
    message: TranslatedKeyType,
    reason: "cortex-edit-target-not-found" | "cortex-edit-text-not-found",
  ): ErrorResponseType {
    return withHttpFailureSource(
      logger,
      fail({ message, errorType: ErrorResponseTypes.NOT_FOUND }),
      "handler-result",
      reason,
    );
  }

  /**
   * The find text is not in the file: answer with the closest lines and
   * their numbers, so the next call copies real text or edits by line range
   * (prod 2026-12-19: 22 of 27 misses had no whitespace-only fix; the model
   * kept guessing from memory).
   */
  private static findMissed(
    logger: EndpointLogger,
    t: CortexEditT,
    content: string,
    find: string,
    path: string,
  ): ErrorResponseType {
    const snippet = `${find.slice(0, 120)}${find.length > 120 ? "…" : ""}`;
    const closest = closestLines(content, find);
    return CortexEditRepository.notFound(
      logger,
      closest
        ? t("patch.errors.findNotFoundClosest", {
            snippet,
            path,
            closest: closest.text,
            startLine: closest.startLine,
            endLine: closest.endLine,
          })
        : t("patch.errors.findNotFound", { snippet, path }),
      "cortex-edit-text-not-found",
    );
  }

  static async editFile({
    userId,
    user,
    locale,
    path: rawPath,
    find,
    replace: replaceInput,
    startLine: startLineInput,
    endLine,
    newContent: newContentInput,
    logger,
    t,
    relayed = false,
    toolExecutionContext,
    platform,
    resolveByName = !relayed,
  }: {
    userId: string;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    path: string;
    find?: string;
    replace?: string;
    startLine?: number | null;
    endLine?: number;
    newContent?: string;
    logger: EndpointLogger;
    t: CortexEditT;
    /**
     * True when invoked from a cross-instance applier (the edit was already
     * performed on the origin and relayed here). Suppresses the `node-written`
     * emit so the event is not relayed back, preventing an infinite ping-pong.
     */
    relayed?: boolean;
    /** Fixture chain of the calling execution — the embedding call binds it. */
    toolExecutionContext: ToolExecutionContext;
    /** Where the call came from: decides the revision's source (AI or user). */
    platform?: Platform;
    /** Look a missing path up by its filename (off for the resolved retry and relays). */
    resolveByName?: boolean;
  }): Promise<ResponseType<CortexEditResult>> {
    const path = normalizeToCanonicalPath(normalizePath(rawPath), locale);
    const retryByName = (
      mountPrefix: string | null,
    ): Promise<ResponseType<CortexEditResult>> =>
      CortexEditRepository.editByFileName({
        path,
        mountPrefix,
        logger,
        t,
        locale,
        userId,
        retry: (resolvedPath) =>
          CortexEditRepository.editFile({
            userId,
            user,
            locale,
            path: resolvedPath,
            find,
            replace: replaceInput,
            startLine: startLineInput,
            endLine,
            newContent: newContentInput,
            logger,
            t,
            relayed,
            toolExecutionContext,
            platform,
            resolveByName: false,
          }),
      });
    const startLine = startLineInput ?? undefined;
    const aliased = resolveEditReplacement({
      find,
      replace: replaceInput,
      startLine,
      endLine,
      newContent: newContentInput,
    });
    const replace = aliased.replace;
    const newContent = aliased.newContent;

    if (!isValidPath(path)) {
      return fail({
        message: t("patch.errors.validation.title"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    // Virtual writable mount - read via mount, apply edit, write back via mount
    if (isVirtualWritable(path)) {
      return CortexEditRepository.editVirtualMount({
        userId,
        user,
        locale,
        path,
        find,
        replace,
        startLine,
        endLine,
        newContent,
        logger,
        t,
        toolExecutionContext,
        platform,
      });
    }

    if (!isWritablePath(path, locale)) {
      // A bare filename ("projects.md" -> "/projects.md") is a call by name.
      if (resolveByName && parentPath(path) === "/") {
        return retryByName(null);
      }
      return fail({
        message: t("patch.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    let node = await getNode(userId, path);
    if (!node) {
      // A platform template the user never wrote (e.g. /memories/context/
      // projects.md) is shown by read and list: give it its row, then edit it.
      const template = (
        await getVirtualTemplateEntries(userId, locale, path)
      ).find(
        (entry) =>
          entry.path === path && entry.nodeType === CortexNodeType.FILE,
      );
      if (template) {
        await materializeTemplateEntries(userId, [template]);
        node = await getNode(userId, path);
      }
    }
    if (!node) {
      if (resolveByName) {
        return retryByName(getMountPrefix(path, locale));
      }
      return CortexEditRepository.notFound(
        logger,
        t("patch.errors.notFound.findPath", { listTool: CORTEX_LIST_ALIAS }),
        "cortex-edit-target-not-found",
      );
    }

    if (node.nodeType === CortexNodeType.DIR) {
      return fail({
        message: t("patch.errors.validation.title"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const before = node.content ?? "";
    let content = before;
    let replacements = 0;

    // Strategy 1: Find and replace
    if (find !== undefined && replace !== undefined) {
      const result = applyTolerantFindReplace(content, find, replace);
      if (result.replacements === 0) {
        return CortexEditRepository.findMissed(logger, t, content, find, path);
      }
      if (result.tolerant) {
        logger.info(
          "[Cortex] Edit matched after whitespace/quote normalization",
          {
            findChars: find.length,
          },
        );
      }
      content = result.content;
      replacements = result.replacements;
    }
    // Strategy 2: Line range replace
    else if (
      startLine !== undefined &&
      endLine !== undefined &&
      newContent !== undefined
    ) {
      const lineCount = content.split("\n").length;
      if (startLine > lineCount || endLine > lineCount) {
        return fail({
          message: t("patch.errors.lineRangeOutOfBounds", {
            startLine,
            endLine,
            lineCount,
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      content = applyLineReplace(content, startLine, endLine, newContent);
      replacements = 1;
    } else {
      return fail({
        message: t("patch.errors.missingEditStrategy", {
          writeTool: CORTEX_WRITE_ALIAS,
          provided: listProvidedEditParams(t, {
            find,
            replace,
            startLine,
            endLine,
            newContent,
          }),
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const { frontmatter } = parseFrontmatter(content);
    const size = Buffer.byteLength(content, "utf8");
    const now = new Date();

    try {
      await db
        .update(cortexNodes)
        .set({ content, size, frontmatter, updatedAt: now })
        .where(and(eq(cortexNodes.userId, userId), eq(cortexNodes.path, path)));
    } catch (error) {
      logger.error(`Cortex edit failed: ${path}`, parseError(error));
      return fail({
        message: t("patch.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    logger.info(`Cortex edit: ${path} (${replacements} replacements)`);

    // Queue background re-embedding for semantic search
    if (node.id) {
      const { queueEmbedding } = await import("../embeddings/auto-embed");
      queueEmbedding(node.id, path, content, {
        billCredits: true,
        user,
        locale,
        logger,
        feature: CortexCreditFeature.EDIT,
        toolExecutionContext,
      });
    }

    // This op owns its `node-written` event: the edit the user submitted
    // (requestFields). The peer's onRemoteEvent re-runs editFile. Server-only.
    // Suppressed when applying a relayed edit (avoids re-relay ping-pong).
    if (!relayed) {
      createEndpointEmitter(
        editDefinitions.PATCH,
        logger,
        user,
      )("node-written", {
        requestData: { path, find, replace, startLine, endLine, newContent },
      });
    }

    // A relayed edit has no tool-call widget to show a diff in, and the
    // origin instance keeps its own revision.
    const revisionId = relayed
      ? null
      : await recordCortexRevision({
          userId,
          path,
          before,
          after: content,
          source: cortexRevisionSource({ toolExecutionContext, platform }),
          operation: CortexRevisionOperation.EDIT,
          logger,
        });

    return success({
      responsePath: path,
      size,
      replacements,
      updatedAt: now,
      revisionId,
      diff: relayed ? null : buildCortexDiff(before, content),
    });
  }

  /**
   * A path that names no file, looked up by its filename, like cortex-read.
   * A bare name or a name straight under the mount that matches exactly one
   * file is edited there (responsePath names the full path). Several matches
   * refuse with the list, never pick one. None: the plain not-found.
   */
  private static async editByFileName({
    userId,
    locale,
    path,
    mountPrefix,
    logger,
    t,
    retry,
  }: {
    userId: string;
    locale: CountryLanguage;
    path: string;
    mountPrefix: string | null;
    logger: EndpointLogger;
    t: CortexEditT;
    retry: (resolvedPath: string) => Promise<ResponseType<CortexEditResult>>;
  }): Promise<ResponseType<CortexEditResult>> {
    const roots =
      mountPrefix === null
        ? [MEMORIES_PREFIX, DOCUMENTS_PREFIX]
        : mountPrefix === MEMORIES_PREFIX || mountPrefix === DOCUMENTS_PREFIX
          ? [mountPrefix]
          : [];
    const name = basename(path);
    const candidates = await findFilesByName(userId, locale, name, roots).catch(
      (error: Error) => {
        logger.warn("Cortex edit filename lookup failed", parseError(error), {
          endpoint: "cortex-edit",
        });
        return [];
      },
    );
    // Only a bare name, or a name right under the mount root, is a call by
    // filename. A wrong folder deeper down gets the candidates, not a pick.
    const byName = parentPath(path) === (mountPrefix ?? "/");
    logger.info("Cortex edit missed, looked up by filename", {
      endpoint: "cortex-edit",
      refusalDetail: {
        byName,
        mountPrefix,
        candidateCount: candidates.length,
      },
    });
    const only = candidates.length === 1 ? candidates[0] : undefined;
    if (byName && only !== undefined) {
      return retry(only);
    }
    if (candidates.length === 0) {
      // No file of that name in the searched roots: the model edits a file it
      // never created (prod 2026-12-19 AYqnfXUT, glm-5.3: four edits on
      // missing paths, each answered "use cortex-list"). Name both ways on.
      return CortexEditRepository.notFound(
        logger,
        roots.length > 0
          ? t("patch.errors.notFound.noSuchName", {
              name,
              roots: roots.join(", "),
              path,
              writeTool: CORTEX_WRITE_ALIAS,
              listTool: CORTEX_LIST_ALIAS,
            })
          : t("patch.errors.notFound.findPath", {
              listTool: CORTEX_LIST_ALIAS,
            }),
        "cortex-edit-target-not-found",
      );
    }
    return CortexEditRepository.notFound(
      logger,
      t("patch.errors.notFound.candidates", {
        path,
        name,
        candidates: candidates.join(", "),
      }),
      "cortex-edit-target-not-found",
    );
  }

  /**
   * Edit a virtual mount file: read current content, apply edit, write back
   */
  private static async editVirtualMount({
    userId,
    user,
    locale,
    path,
    find,
    replace,
    startLine,
    endLine,
    newContent,
    logger,
    t,
    toolExecutionContext,
    platform,
  }: {
    userId: string;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    platform: Platform | undefined;
    path: string;
    find?: string;
    replace?: string;
    startLine?: number;
    endLine?: number;
    newContent?: string;
    logger: EndpointLogger;
    t: CortexEditT;
    toolExecutionContext: ToolExecutionContext;
  }): Promise<ResponseType<CortexEditResult>> {
    const mountPrefix = getMountPrefix(path, locale);
    if (!mountPrefix) {
      return fail({
        message: t("patch.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    // Read current content via virtual mount
    const { resolveVirtualRead, resolveVirtualWrite } =
      await import("../mounts/resolver");
    const current = await resolveVirtualRead(
      userId,
      path,
      mountPrefix,
      !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN),
      locale,
    );
    if (!current) {
      return CortexEditRepository.notFound(
        logger,
        t("patch.errors.notFound.findPath", { listTool: CORTEX_LIST_ALIAS }),
        "cortex-edit-target-not-found",
      );
    }

    let content = current.content;
    let replacements = 0;

    // Strategy 1: Find and replace
    if (find !== undefined && replace !== undefined) {
      const result = applyTolerantFindReplace(content, find, replace);
      if (result.replacements === 0) {
        return CortexEditRepository.findMissed(logger, t, content, find, path);
      }
      if (result.tolerant) {
        logger.info(
          "[Cortex] Edit matched after whitespace/quote normalization",
          {
            findChars: find.length,
          },
        );
      }
      content = result.content;
      replacements = result.replacements;
    }
    // Strategy 2: Line range replace
    else if (
      startLine !== undefined &&
      endLine !== undefined &&
      newContent !== undefined
    ) {
      const lineCount = content.split("\n").length;
      if (startLine > lineCount || endLine > lineCount) {
        return fail({
          message: t("patch.errors.lineRangeOutOfBounds", {
            startLine,
            endLine,
            lineCount,
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      content = applyLineReplace(content, startLine, endLine, newContent);
      replacements = 1;
    } else {
      return fail({
        message: t("patch.errors.missingEditStrategy", {
          writeTool: CORTEX_WRITE_ALIAS,
          provided: listProvidedEditParams(t, {
            find,
            replace,
            startLine,
            endLine,
            newContent,
          }),
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    // Write back via virtual mount
    const writeResult = await resolveVirtualWrite(
      { userId, user, locale, logger, toolExecutionContext },
      path,
      content,
      mountPrefix,
    );

    if (!writeResult) {
      return fail({
        message: t("patch.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    const size = Buffer.byteLength(content, "utf8");
    logger.info(`Cortex virtual edit: ${path} (${replacements} replacements)`);

    const revisionId = await recordCortexRevision({
      userId,
      path,
      before: current.content,
      after: content,
      source: cortexRevisionSource({ toolExecutionContext, platform }),
      operation: CortexRevisionOperation.EDIT,
      logger,
    });

    return success({
      responsePath: path,
      size,
      replacements,
      updatedAt: new Date(),
      revisionId,
      diff: buildCortexDiff(current.content, content),
    });
  }

  /**
   * Cross-instance applier for `node-written`: re-run the edit on this instance
   * with the relayed inputs. Reuses editFile so there is one code path.
   */
  static async applyRemoteEdit({
    requestData,
    user,
    logger,
  }: RemoteEventHandlerProps<
    typeof editDefinitions.PATCH,
    "node-written"
  >): Promise<void> {
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const result = await this.editFile({
      userId: user.id,
      user,
      locale: defaultLocale,
      path: requestData.path,
      find: requestData.find,
      replace: requestData.replace,
      startLine: requestData.startLine,
      endLine: requestData.endLine,
      newContent: requestData.newContent,
      logger,
      t,
      relayed: true,
      // Relayed applier — no fixture chain crosses instances; an explicit
      // thread-less context routes embeddings live.
      toolExecutionContext: rootlessToolExecutionContext(),
    });
    if (!result.success) {
      logger.error("Failed to apply remote cortex edit", {
        message: result.message,
      });
      return;
    }
    createEndpointEmitter(editDefinitions.PATCH, logger, user, {
      fanOut: false,
    })("node-written", {
      requestData: {
        path: requestData.path,
        find: requestData.find,
        replace: requestData.replace,
        startLine: requestData.startLine,
        endLine: requestData.endLine,
        newContent: requestData.newContent,
      },
    });
  }
}
