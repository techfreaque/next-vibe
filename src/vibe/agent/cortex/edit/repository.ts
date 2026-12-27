import "server-only";

/**
 * Cortex Edit Repository
 * Find-and-replace or line-range editing within document workspace files
 */
import {
  rootlessToolExecutionContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import {
  toTranslatedKey,
  type TranslatedKeyType,
} from "next-vibe/core/i18n/core/scoped-translation";
import type { RemoteEventHandlerProps } from "next-vibe/core/route/handler-realtime";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import {
  httpFailureSource,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { createEndpointEmitter } from "next-vibe/realtime/core/emitter";

import type { CortexDiff } from "../_shared/content-diff";
import {
  applyLineReplace,
  applyTolerantFindReplace,
  closestLines,
  diagnoseFindMiss,
} from "../_shared/edit-operations";
import { serializeCortexPath } from "../_shared/path-serializer";
import {
  describePin,
  type PinStatus,
  resolvePinFlags,
} from "../_shared/pinned-rules";
import { recordOwnChange } from "../_shared/read-ledger";
import { CORTEX_LIST_ALIAS, CORTEX_WRITE_ALIAS } from "../constants";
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
  listChildFilePaths,
  MEMORIES_PREFIX,
  normalizePath,
  normalizeToCanonicalPath,
  parentPath,
  parseFrontmatter,
} from "../repository";
import {
  buildCortexDiff,
  previousVersionContainedText,
} from "../revert/revisions";
import { CortexRevisionOperation } from "../revisions/enum";
import {
  commitCortex,
  type CortexCaller,
  cortexCaller,
  isProtectionRefusal,
  keepMountVersion,
  refuseProtectedPath,
  refuseUnnamed,
} from "../store";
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

interface CortexEditResult extends PinStatus {
  responsePath: string;
  size: number;
  replacements: number;
  updatedAt: Date;
  /** Pass to cortex-revert to undo this edit. Null when not stored. */
  revisionId: string | null;
  diff: CortexDiff | null;
}

type CortexEditApplied =
  | { ok: true; content: string; replacements: number }
  | { ok: false; failure: ErrorResponseType };

export class CortexEditRepository {
  private static notFound(
    message: TranslatedKeyType,
    reason: "cortex-edit-target-not-found" | "cortex-edit-text-not-found",
    evidence?: LoggerMetadata,
  ): ErrorResponseType {
    return withRouteFailureSource(
      fail({ message, errorType: ErrorResponseTypes.NOT_FOUND }),
      "handler-result",
      reason,
      evidence,
    );
  }

  /**
   * The find text is not in the file: answer with the closest lines and
   * their numbers, so the next call copies real text or edits by line range
   * (prod 2026-12-19: 22 of 27 misses had no whitespace-only fix; the model
   * kept guessing from memory).
   */
  private static findMissed(
    t: CortexEditT,
    content: string,
    find: string,
    path: string,
    previousVersionMatched = false,
  ): ErrorResponseType {
    const snippet = `${find.slice(0, 120)}${find.length > 120 ? "…" : ""}`;
    const closest = closestLines(content, find);
    return CortexEditRepository.notFound(
      closest && !previousVersionMatched
        ? t("patch.errors.findNotFoundClosest", {
            snippet,
            path,
            closest: closest.text,
            startLine: closest.startLine,
            endLine: closest.endLine,
          })
        : t("patch.errors.findNotFound", { snippet, path }),
      "cortex-edit-text-not-found",
      {
        ...diagnoseFindMiss(content, find),
        hasClosestMatch: closest !== null,
        ...(previousVersionMatched && { previousVersionMatched }),
      },
    );
  }

  /** One edit on `current`: find/replace or a line range. Pure, no writes. */
  private static applyEditStrategy({
    current,
    find,
    replace,
    startLine,
    endLine,
    newContent,
    path,
    logger,
    t,
  }: {
    current: string;
    find: string | undefined;
    replace: string | undefined;
    startLine: number | undefined;
    endLine: number | undefined;
    newContent: string | undefined;
    path: string;
    logger: EndpointLogger;
    t: CortexEditT;
  }): CortexEditApplied {
    // Strategy 1: Find and replace
    if (find !== undefined && replace !== undefined) {
      const result = applyTolerantFindReplace(current, find, replace);
      if (result.replacements === 0) {
        return {
          ok: false,
          failure: CortexEditRepository.findMissed(t, current, find, path),
        };
      }
      if (result.tolerant) {
        logger.info(
          "[Cortex] Edit matched after whitespace/quote normalization",
          {
            findChars: find.length,
          },
        );
      }
      return {
        ok: true,
        content: result.content,
        replacements: result.replacements,
      };
    }
    // Strategy 2: Line range replace
    if (
      startLine !== undefined &&
      endLine !== undefined &&
      newContent !== undefined
    ) {
      const lineCount = current.split("\n").length;
      if (startLine > lineCount + 1 || endLine < startLine) {
        return {
          ok: false,
          failure: withRouteFailureSource(
            fail({
              message: t("patch.errors.lineRangeOutOfBounds", {
                startLine,
                endLine,
                lineCount,
              }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            }),
            "handler-result",
            "cortex-edit-range-out-of-bounds",
            { startLine, endLine, lineCount },
          ),
        };
      }
      // Prod 2026-12-22 (52dx-64R6NEk4nt0, 9 occ): models replace to EOF with
      // endLine past lineCount (e.g. 8-15 on a 10-line file). Clamp endLine to
      // lineCount when startLine is in range (or lineCount + 1 to append).
      const effectiveEndLine = Math.min(endLine, lineCount);
      if (effectiveEndLine !== endLine) {
        logger.info("[Cortex] Edit clamped endLine to file length", {
          startLine,
          endLine,
          lineCount,
        });
      }
      return {
        ok: true,
        content: applyLineReplace(
          current,
          startLine,
          effectiveEndLine,
          newContent,
        ),
        replacements: 1,
      };
    }
    return {
      ok: false,
      failure: fail({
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
      }),
    };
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
    /** Where the call came from: decides who made the change. */
    platform: Platform;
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
        user,
        toolExecutionContext,
        platform,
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

    const caller = await cortexCaller({
      userId,
      user,
      locale,
      toolExecutionContext,
      platform,
      relayed,
    });

    // Virtual writable mount - read via mount, apply edit, write back via mount
    if (isVirtualWritable(path)) {
      return CortexEditRepository.editVirtualMount({
        caller,
        user,
        path,
        find,
        replace,
        startLine,
        endLine,
        newContent,
        logger,
        t,
        toolExecutionContext,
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

    // A platform template the user never wrote (e.g. /memories/context/
    // projects.md) is shown by read and list: it can be edited like a file.
    const node =
      (await getNode(userId, path)) ??
      (await getVirtualTemplateEntries(userId, locale, path)).find(
        (entry) => entry.path === path,
      );
    if (!node) {
      if (resolveByName) {
        return retryByName(getMountPrefix(path, locale));
      }
      return CortexEditRepository.notFound(
        t("patch.errors.notFound.findPath", { listTool: CORTEX_LIST_ALIAS }),
        "cortex-edit-target-not-found",
        { reason: relayed ? "relay-target-missing" : "resolved-file-missing" },
      );
    }

    if (node.nodeType === CortexNodeType.DIR) {
      return withRouteFailureSource(
        fail({
          message: t("patch.errors.validation.title"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "cortex-edit-target-is-directory",
      );
    }

    // Read, edit and write in one commit: parallel edits of one file in one
    // step (prod 2026-12-19 AYqn: 7 cortex-edits on one file within 200 ms)
    // each apply to the content their predecessor wrote.
    let replacements = 0;
    let unmatchedText: string | undefined;
    const committed = await commitCortex(caller, (store) =>
      store.put(path, CortexRevisionOperation.EDIT, (existing) => {
        if (existing === null) {
          // Deleted or moved since it was looked up.
          return CortexEditRepository.notFound(
            t("patch.errors.notFound.findPath", {
              listTool: CORTEX_LIST_ALIAS,
            }),
            "cortex-edit-target-not-found",
            { reason: "gone-before-commit" },
          );
        }
        const current = existing.content ?? "";
        const applied = CortexEditRepository.applyEditStrategy({
          current,
          find,
          replace,
          startLine,
          endLine,
          newContent,
          path,
          logger,
          t,
        });
        if (!applied.ok) {
          if (
            httpFailureSource(applied.failure)?.denialCode ===
            "cortex-edit-text-not-found"
          ) {
            unmatchedText = current;
          }
          return applied.failure;
        }
        replacements = applied.replacements;
        return success({
          content: applied.content,
          frontmatter: resolvePinFlags({
            header: parseFrontmatter(applied.content).frontmatter,
            previous: {
              stored: existing.frontmatter,
              header: parseFrontmatter(current).frontmatter,
            },
            change: "edit",
          }),
        });
      }),
    ).catch((error: Error) => {
      logger.error(`Cortex edit failed: ${path}`, parseError(error));
      return fail({
        message: t("patch.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    });
    if (!committed.success) {
      if (
        unmatchedText !== undefined &&
        find &&
        "id" in node &&
        typeof node.id === "string" &&
        unmatchedText === (node.content ?? "") &&
        (await previousVersionContainedText(
          userId,
          node.id,
          unmatchedText,
          find,
        ).catch((error: Error) => {
          logger.error(
            "Cortex edit previous revision lookup failed",
            databaseFailureDiagnostics(error),
          );
          return false;
        }))
      ) {
        return CortexEditRepository.findMissed(
          t,
          unmatchedText,
          find,
          path,
          true,
        );
      }
      return committed;
    }
    const { id, content, size, frontmatter, updatedAt, revisionId } =
      committed.data;
    const before = committed.data.before ?? "";
    recordOwnChange(toolExecutionContext, {
      path,
      content,
      updatedAt,
      previousUpdatedAt: committed.data.previousUpdatedAt,
      whole: false,
    });

    logger.info(`Cortex edit: ${path} (${replacements} replacements)`);

    // Queue background re-embedding for semantic search
    const { queueEmbedding } = await import("../embeddings/auto-embed");
    queueEmbedding(id, path, content, {
      billCredits: true,
      user,
      locale,
      logger,
      feature: CortexCreditFeature.EDIT,
      toolExecutionContext,
    });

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

    return success({
      responsePath: path,
      size,
      replacements,
      updatedAt,
      revisionId,
      // A relayed edit has no tool-call widget to show a diff in.
      diff: relayed ? null : buildCortexDiff(before, content),
      ...(!relayed &&
        (await describePin({
          userId,
          path,
          stored: frontmatter,
          locale,
          logger,
        }))),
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
    user,
    toolExecutionContext,
    platform,
    retry,
  }: {
    userId: string;
    locale: CountryLanguage;
    path: string;
    mountPrefix: string | null;
    logger: EndpointLogger;
    t: CortexEditT;
    user: JwtPrivatePayloadType;
    toolExecutionContext: ToolExecutionContext;
    platform: Platform;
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
        logger.error("Cortex edit filename lookup failed", {
          endpoint: "cortex-edit",
          ...databaseFailureDiagnostics(error),
        });
        return null;
      },
    );
    if (candidates === null) {
      return withRouteFailureSource(
        fail({
          message: t("patch.errors.server.title"),
          errorType: ErrorResponseTypes.DATABASE_ERROR,
        }),
        "handler-result",
        "cortex-edit-filename-lookup-failed",
      );
    }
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
    if (
      only !== undefined &&
      (byName || parentPath(only) === parentPath(path))
    ) {
      return retry(only);
    }
    if (candidates.length === 0) {
      // No file of that name in the searched roots: the model edits a file it
      // never created (prod 2026-12-19 AYqnfXUT, glm-5.3: four edits on
      // missing paths, each answered "use cortex-list"). Name both ways on.
      const message =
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
            });
      let existingFiles: string[] = [];
      if (
        platform === Platform.AI &&
        roots.length > 0 &&
        parentPath(path) !== "/"
      ) {
        try {
          const { ExecuteToolGuards } =
            await import("next-vibe/execute-tool/repository/guards");
          if (
            await ExecuteToolGuards.isToolCallable({
              toolName: CORTEX_LIST_ALIAS,
              toolExecutionContext,
              user,
              logger,
            })
          ) {
            existingFiles = await listChildFilePaths(
              userId,
              locale,
              parentPath(path),
              12,
            );
          }
        } catch (error) {
          logger.warn(
            "Cortex edit parent folder lookup failed",
            parseError(error),
            {
              endpoint: "cortex-edit",
            },
          );
        }
      }
      return CortexEditRepository.notFound(
        existingFiles.length > 0
          ? toTranslatedKey(
              `${message}\n\n${t("patch.errors.notFound.existingFiles", {
                files: existingFiles.join("\n"),
              })}`,
            )
          : message,
        "cortex-edit-target-not-found",
        {
          reason: "no-filename-match",
          byName,
          suggestedFileCount: existingFiles.length,
        },
      );
    }
    return CortexEditRepository.notFound(
      t("patch.errors.notFound.candidates", {
        path,
        name,
        candidates: candidates.join(", "),
      }),
      "cortex-edit-target-not-found",
      { reason: "candidate-paths", byName, candidateCount: candidates.length },
    );
  }

  /**
   * Edit a virtual mount file: read current content, apply edit, write back
   */
  private static async editVirtualMount({
    caller,
    user,
    path,
    find,
    replace,
    startLine,
    endLine,
    newContent,
    logger,
    t,
    toolExecutionContext,
  }: {
    caller: CortexCaller;
    user: JwtPrivatePayloadType;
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
    const { userId, locale } = caller;
    const mountPrefix = getMountPrefix(path, locale);
    if (!mountPrefix) {
      return fail({
        message: t("patch.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    const refusal = await refuseProtectedPath(caller, [
      { path, subtree: false },
    ]);
    if (refusal) {
      return refusal;
    }

    // Read, edit and write back via the mount, one edit of this file at a
    // time (parallel edits in one step lost each other's changes).
    const { resolveVirtualRead, resolveVirtualWrite } =
      await import("../mounts/resolver");
    const outcome = await serializeCortexPath(userId, path, async () => {
      const current = await resolveVirtualRead(
        userId,
        path,
        mountPrefix,
        !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN),
        locale,
      );
      if (!current) {
        return { kind: "missing" as const };
      }
      const applied = CortexEditRepository.applyEditStrategy({
        current: current.content,
        find,
        replace,
        startLine,
        endLine,
        newContent,
        path,
        logger,
        t,
      });
      if (!applied.ok) {
        return { kind: "refused" as const, failure: applied.failure };
      }
      const unnamed = await refuseUnnamed(caller, [path], "change");
      if (unnamed) {
        return { kind: "refused" as const, failure: unnamed };
      }
      const written = await resolveVirtualWrite(
        {
          userId,
          user,
          locale,
          logger,
          toolExecutionContext,
          actor: caller.actor,
        },
        path,
        applied.content,
        mountPrefix,
      );
      return {
        kind: "edited" as const,
        before: current.content,
        content: applied.content,
        replacements: applied.replacements,
        writeResult: written,
      };
    });
    if (outcome.kind === "missing") {
      return CortexEditRepository.notFound(
        t("patch.errors.notFound.findPath", { listTool: CORTEX_LIST_ALIAS }),
        "cortex-edit-target-not-found",
        { reason: "virtual-target-missing" },
      );
    }
    if (outcome.kind === "refused") {
      return outcome.failure;
    }
    const { before, content, replacements, writeResult } = outcome;

    if (!writeResult) {
      return fail({
        message: t("patch.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    const size = Buffer.byteLength(content, "utf8");
    logger.info(`Cortex virtual edit: ${path} (${replacements} replacements)`);

    const revisionId = await keepMountVersion(caller, {
      path,
      before,
      after: content,
      operation: CortexRevisionOperation.EDIT,
    });

    return success({
      responsePath: path,
      size,
      replacements,
      updatedAt: new Date(),
      revisionId,
      diff: buildCortexDiff(before, content),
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
      platform: Platform.NEXT_API,
    });
    if (!result.success) {
      if (isProtectionRefusal(result)) {
        logger.info("Remote cortex edit kept out by the protection here");
        return;
      }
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
