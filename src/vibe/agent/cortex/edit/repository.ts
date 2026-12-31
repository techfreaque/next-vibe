import "server-only";

/**
 * Cortex Edit Repository
 * Edits one place in a file, found by its text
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

import { withStoredLinks } from "../../chat/storage/chat-media-names";
import type { CortexDiff } from "../_shared/content-diff";
import {
  diagnoseFindMiss,
  findReplace,
  textToCopy,
} from "../_shared/edit-operations";
import { listNearbyFilePaths } from "../_shared/nearby-file-paths";
import { withOwnMedia } from "../_shared/own-media";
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
  findEditTarget,
  getMountPrefix,
  getNode,
  getVirtualTemplateEntries,
  isValidPath,
  isVirtualWritable,
  isWritablePath,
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
} from "../store/store";
import editDefinitions from "./definition";
import { type CortexEditT, scopedTranslation } from "./i18n";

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
    quotedTexts?: readonly string[],
  ): ErrorResponseType {
    return withRouteFailureSource(
      fail({ message, errorType: ErrorResponseTypes.NOT_FOUND }),
      "handler-result",
      reason,
      evidence,
      quotedTexts,
    );
  }

  /**
   * The find text is not in the file: answer with what stands there now, so
   * the next call copies real text. A model told only to read again edited from
   * memory once more (prod 2026-12-26/27: 73 of 121 failed edits followed an
   * earlier failure on the same file).
   */
  private static findMissed(
    t: CortexEditT,
    content: string,
    find: string,
    path: string,
    previousVersionMatched = false,
  ): ErrorResponseType {
    const snippet = `${find.slice(0, 120)}${find.length > 120 ? "…" : ""}`;
    const now = textToCopy(content, find);
    const message = !now
      ? t("patch.errors.findNotFound", { snippet, path })
      : now.whole
        ? t("patch.errors.findNotFoundFile", { snippet, path, text: now.text })
        : t("patch.errors.findNotFoundClosest", {
            snippet,
            path,
            closest: now.text,
          });
    return CortexEditRepository.notFound(
      message,
      "cortex-edit-text-not-found",
      {
        ...diagnoseFindMiss(content, find),
        hasClosestMatch: now !== null,
        ...(previousVersionMatched && { previousVersionMatched }),
      },
      [snippet, path, ...(now ? [now.text] : [])],
    );
  }

  /** One edit on `current`. Pure, no writes. */
  private static applyEdit({
    current,
    find,
    replace,
    replaceAll,
    path,
    logger,
    t,
  }: {
    current: string;
    find: string;
    replace: string;
    replaceAll: boolean;
    path: string;
    logger: EndpointLogger;
    t: CortexEditT;
  }): CortexEditApplied {
    const asWritten = findReplace(current, find, replace, replaceAll);
    const result =
      asWritten.kind === "missing"
        ? findReplace(
            current,
            withStoredLinks(find, current),
            replace,
            replaceAll,
          )
        : asWritten;
    if (result.kind === "missing") {
      return {
        ok: false,
        failure: CortexEditRepository.findMissed(t, current, find, path),
      };
    }
    if (result.kind === "many") {
      const places = result.places.join("\n---\n");
      return {
        ok: false,
        failure: withRouteFailureSource(
          fail({
            message: t("patch.errors.findMany", {
              path,
              count: result.count,
              places,
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          }),
          "handler-result",
          "cortex-edit-text-not-unique",
          { count: result.count, findChars: find.length },
          [places, path],
        ),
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

  static async editFile({
    userId,
    user,
    locale,
    path: rawPath,
    find,
    replace,
    replaceAll = false,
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
    find: string;
    replace: string;
    /** Change every place the text is in, not only a single one. */
    replaceAll?: boolean;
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
    const retryByName = (): Promise<ResponseType<CortexEditResult>> =>
      CortexEditRepository.editByFileName({
        path,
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
            replace,
            replaceAll,
            logger,
            t,
            relayed,
            toolExecutionContext,
            platform,
            resolveByName: false,
          }),
      });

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
        replaceAll,
        logger,
        t,
        toolExecutionContext,
      });
    }

    if (!isWritablePath(path, locale)) {
      // A bare filename ("projects.md" -> "/projects.md") is a call by name.
      if (resolveByName && parentPath(path) === "/") {
        return retryByName();
      }
      return fail({
        message: t("patch.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    // A platform template the user never wrote (e.g. /memories/context/
    // projects.md) is shown by read and list: it can be edited like a file.
    const storedNode = await getNode(userId, path);
    const node =
      storedNode ??
      (await getVirtualTemplateEntries(userId, locale, path)).find(
        (entry) => entry.path === path,
      );
    if (!node) {
      if (resolveByName) {
        return retryByName();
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
    let before = "";
    let unmatchedText: string | undefined;
    // A text file kept in file storage: the edit goes to its text, which then
    // becomes the file's content. Loaded before the commit, which must not
    // wait for storage while it holds the user's files.
    const { loadWorkspaceStoredText, workspaceBinaryPointer } =
      await import("../_shared/workspace-files");
    const pointer = storedNode && workspaceBinaryPointer(storedNode);
    const storedText =
      storedNode && pointer
        ? await loadWorkspaceStoredText({
            node: storedNode,
            user,
            locale,
            logger,
          })
        : null;
    // A relayed edit names a file of the other instance.
    const media = relayed
      ? null
      : await withOwnMedia({
          text: replace,
          user,
          locale,
          logger,
          toolExecutionContext,
        });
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
        const isLoadedFile =
          storedText !== null &&
          existing.frontmatter["mediaUrl"] === pointer?.mediaUrl;
        const current = isLoadedFile ? storedText : (existing.content ?? "");
        const applied = CortexEditRepository.applyEdit({
          current,
          find,
          replace: media?.text ?? replace,
          replaceAll,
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
        before = current;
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
      await media?.discard?.();
      if (
        unmatchedText !== undefined &&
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
        requestData: {
          path,
          find,
          replace: media?.text ?? replace,
          replaceAll,
        },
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
    logger: EndpointLogger;
    t: CortexEditT;
    user: JwtPrivatePayloadType;
    toolExecutionContext: ToolExecutionContext;
    platform: Platform;
    retry: (resolvedPath: string) => Promise<ResponseType<CortexEditResult>>;
  }): Promise<ResponseType<CortexEditResult>> {
    const found = await findEditTarget(userId, locale, path).catch(
      (error: Error) => {
        logger.error("Cortex edit filename lookup failed", {
          endpoint: "cortex-edit",
          ...databaseFailureDiagnostics(error),
        });
        return null;
      },
    );
    if (found === null) {
      return withRouteFailureSource(
        fail({
          message: t("patch.errors.server.title"),
          errorType: ErrorResponseTypes.DATABASE_ERROR,
        }),
        "handler-result",
        "cortex-edit-filename-lookup-failed",
      );
    }
    const { candidates, byName, mountPrefix, name, roots } = found;
    logger.info("Cortex edit missed, looked up by filename", {
      endpoint: "cortex-edit",
      refusalDetail: {
        byName,
        mountPrefix,
        candidateCount: candidates.length,
      },
    });
    if (found.target !== null) {
      return retry(found.target);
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
            existingFiles = await listNearbyFilePaths(userId, locale, path);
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
    replaceAll,
    logger,
    t,
    toolExecutionContext,
  }: {
    caller: CortexCaller;
    user: JwtPrivatePayloadType;
    path: string;
    find: string;
    replace: string;
    replaceAll: boolean;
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

    const { refuseVirtualMountWrite, resolveVirtualRead, resolveVirtualWrite } =
      await import("../mounts/resolver");
    const denied = refuseVirtualMountWrite(
      user,
      mountPrefix,
      t("patch.errors.forbidden.title"),
    );
    if (denied) {
      return denied;
    }

    const refusal = await refuseProtectedPath(caller, [
      { path, subtree: false },
    ]);
    if (refusal) {
      return refusal;
    }

    // Read, edit and write back via the mount, one edit of this file at a
    // time (parallel edits in one step lost each other's changes).
    const outcome = await serializeCortexPath(userId, path, async () => {
      const current = await resolveVirtualRead(
        userId,
        path,
        mountPrefix,
        !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN),
        locale,
        toolExecutionContext.projectFolder,
      );
      if (!current) {
        return { kind: "missing" as const };
      }
      if (current.partial) {
        const { reason } = current.partial;
        return {
          kind: "refused" as const,
          failure: withRouteFailureSource(
            fail({
              message: t(
                reason === "too-large"
                  ? "patch.errors.tooLarge"
                  : "patch.errors.notText",
                { path },
              ),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            }),
            "handler-result",
            `cortex-edit-target-${reason}`,
            { size: current.partial.size },
          ),
        };
      }
      const applied = CortexEditRepository.applyEdit({
        current: current.content,
        find,
        replace,
        replaceAll,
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
      if (written && "success" in written) {
        return { kind: "refused" as const, failure: written };
      }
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
      // An instance on an older release changed every place and says nothing.
      replaceAll: requestData.replaceAll ?? true,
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
        replaceAll: requestData.replaceAll,
      },
    });
  }
}
