import "server-only";

import { coreEnv } from "next-vibe/core/env";
import {
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { RemoteEventHandlerProps } from "next-vibe/core/route/handler-realtime";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
/**
 * Cortex Write Repository
 * Handles creating and overwriting files in the document workspace
 */
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { createEndpointEmitter } from "next-vibe/realtime/core/emitter";

import type { CortexDiff } from "../_shared/content-diff";
import { cortexDownloadUrl } from "../_shared/document-download";
import { withOwnMedia } from "../_shared/own-media";
import {
  describePin,
  type PinStatus,
  resolvePinFlags,
  withUnpinnedHeader,
} from "../_shared/pinned-rules";
import { recordOwnChange } from "../_shared/read-ledger";
import { CortexCreditFeature } from "../enum";
import type {
  VirtualSkillWriteFailure,
  VirtualSshWriteFailure,
} from "../mounts/resolver";
import {
  getLocaleRootsSync,
  getMountPrefix,
  getPathValidationError,
  isVirtualWritable,
  isWritablePath,
  NATIVE_WRITABLE_PREFIXES,
  normalizePath,
  normalizeToCanonicalPath,
  parseFrontmatter,
} from "../repository";
import { buildCortexDiff } from "../revert/revisions";
import {
  CortexRevisionOperation,
  type CortexRevisionOperationValue,
  CortexRevisionSource,
} from "../revisions/enum";
import {
  commitCortex,
  cortexCaller,
  isProtectionRefusal,
  keepMountVersion,
  refuseProtectedPath,
  refuseUnnamed,
} from "../store/store";
import writeDefinitions from "./definition";
import { type CortexWriteT, scopedTranslation } from "./i18n";

export class CortexWriteRepository {
  static async writeFile({
    userId,
    user,
    locale,
    path: rawPath,
    content: requestedContent,
    createParents = true,
    logger,
    t,
    relayed = false,
    toolExecutionContext,
    platform,
    revisionOperation = CortexRevisionOperation.WRITE,
    fileId,
    changeId,
  }: {
    /** Calls made together share it. */
    changeId?: string | undefined;
    userId: string;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    path: string;
    content: string;
    createParents?: boolean;
    /** Where the call came from: decides who made the change. */
    platform: Platform;
    /** Tool recorded on the revision: cortex-revert / cortex-restore pass theirs. */
    revisionOperation?: CortexRevisionOperationValue;
    /** The file a stored version belongs to, when one is put back. */
    fileId?: string;
    logger: EndpointLogger;
    t: CortexWriteT;
    /** Fixture chain of the calling execution — the embedding call binds it. */
    toolExecutionContext: ToolExecutionContext;
    /**
     * True when invoked from a cross-instance applier (the write was already
     * performed on the origin and relayed here). Suppresses the `node-written`
     * emit so the event is not relayed back, preventing an infinite ping-pong.
     */
    relayed?: boolean;
  }): Promise<
    ResponseType<
      {
        responsePath: string;
        size: number;
        created: boolean;
        updatedAt: Date;
        responseContent: string;
        /** Pass to cortex-revert to undo this overwrite. Null when not stored. */
        revisionId: string | null;
        diff: CortexDiff | null;
      } & PinStatus
    >
  > {
    const rawNormalized = normalizePath(rawPath);
    // Normalize locale-aware path to canonical English path for DB storage
    const path = normalizeToCanonicalPath(rawNormalized, locale);
    const pathDetail = {
      pathLength: path.length,
      canonicalizationChangedPath: rawNormalized !== path,
      hadLeadingSlash: rawPath.startsWith("/"),
      hasParentToolCall: toolExecutionContext.callerToolCallId !== undefined,
    };

    let content = requestedContent;
    const pathError = getPathValidationError(path);
    if (pathError !== null) {
      logger.warn("Cortex write rejected invalid file path", {
        endpoint: "cortex-write",
        pathError,
        relayed,
        refusalDetail: pathDetail,
      });
      return fail({
        message:
          pathError === "sql-like-wildcard"
            ? t("post.errors.pathWildcards")
            : t("post.errors.invalidFilePath"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const caller = await cortexCaller({
      changeId,
      userId,
      user,
      locale,
      toolExecutionContext,
      platform,
      relayed,
    });

    // Virtual writable mount - delegate to mount handler
    if (isVirtualWritable(path)) {
      const mountPrefix = getMountPrefix(path, locale);
      const pathDepth = path.split("/").length - 1;
      if (!mountPrefix) {
        logger.warn("Cortex write denied", {
          endpoint: "cortex-write",
          reason: "unrecognized-virtual-mount",
          relayed,
          pathDepth,
          refusalDetail: pathDetail,
        });
        const refusal = withRouteFailureSource(
          fail({
            message: t("post.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "handler-result",
          "cortex-write-unrecognized-virtual-mount",
          { pathDepth },
        );
        markHttpRefusalReported(refusal);
        return refusal;
      }
      try {
        const {
          refuseVirtualMountWrite,
          resolveVirtualRead,
          resolveVirtualWrite,
        } = await import("../mounts/resolver");
        const denied = refuseVirtualMountWrite(
          user,
          mountPrefix,
          t("post.errors.forbidden.title"),
        );
        if (denied) {
          return denied;
        }
        const protectedBy = await refuseProtectedPath(caller, [
          { path, subtree: false },
        ]);
        if (protectedBy) {
          return protectedBy;
        }
        // Snapshot the version being overwritten so the widget can diff and
        // revert. For /ssh, a second remote round-trip, only to tell a new
        // file from one the user may have to be asked about.
        const previous =
          relayed || (mountPrefix === "/ssh" && !caller.changeScope)
            ? null
            : await resolveVirtualRead(
                userId,
                path,
                mountPrefix,
                !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN),
                locale,
                toolExecutionContext.projectFolder,
              );
        if (!previous) {
          caller.changeScope?.made(path);
        } else if (previous.partial || previous.content !== content) {
          const unnamed = await refuseUnnamed(caller, [path], "change");
          if (unnamed) {
            return unnamed;
          }
        }
        let sshFailure: VirtualSshWriteFailure | undefined;
        let skillFailure: VirtualSkillWriteFailure | undefined;
        const result = await resolveVirtualWrite(
          {
            userId,
            user,
            locale,
            logger,
            toolExecutionContext,
            actor: caller.actor,
          },
          path,
          content,
          mountPrefix,
          (failure) => {
            sshFailure = failure;
          },
          (failure) => {
            skillFailure = failure;
          },
        );
        if (result && "success" in result) {
          return result;
        }
        if (!result && skillFailure === "skill-not-found") {
          // The caller wrote a skill file for a skill it does not have (prod
          // 2026-12-11 05:58: a model wrote /skills/<slug>.md three times and
          // read "Server Error" each time). The answer names the tool that
          // creates a skill; the refusal is the whole outcome.
          logger.info(OperationalOutcome.CORTEX_SKILL_FILE_WITHOUT_SKILL, {
            endpoint: "cortex-write",
            pathDepth,
            relayed,
          });
          const refusal = withRouteFailureSource(
            fail({
              message: t("post.errors.skillNotFound"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            }),
            "handler-result",
            "cortex-write-skill-not-found",
            { pathDepth },
          );
          markHttpRefusalReported(refusal);
          return refusal;
        }
        if (!result) {
          logger.error("Cortex virtual write returned no result", {
            endpoint: "cortex-write",
            mount: mountPrefix,
            pathDepth,
            relayed,
            ...(sshFailure ? { sshFailure } : {}),
          });
          return fail({
            message: t("post.errors.server.title"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        // A machine keeps its own files.
        const revisionId =
          previous && mountPrefix !== "/ssh"
            ? await keepMountVersion(caller, {
                path: result.path,
                before: previous.content,
                after: content,
                operation: revisionOperation,
              })
            : null;
        return success({
          responsePath: result.path,
          size: Buffer.byteLength(content, "utf8"),
          created: result.created,
          updatedAt: new Date(),
          responseContent: content,
          revisionId,
          diff:
            previous && !previous.partial
              ? buildCortexDiff(previous.content, content)
              : null,
        });
      } catch (error) {
        logger.error("Cortex virtual write failed", parseError(error), {
          path,
        });
        return fail({
          message: t("post.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
    }

    if (!isWritablePath(path, locale)) {
      const mountPrefix = getMountPrefix(path, locale);
      const reason =
        mountPrefix || path === "/" ? "read-only-mount" : "outside-mounts";
      const roots = getLocaleRootsSync(locale);
      const message =
        reason === "read-only-mount"
          ? t("post.errors.readOnlyMount", {
              documentsRoot: `${roots.documents}/`,
              memoriesRoot: `${roots.memories}/`,
            })
          : t("post.errors.outsideWritableRoots", {
              documentsRoot: `${roots.documents}/`,
              memoriesRoot: `${roots.memories}/`,
            });
      const denialCode =
        reason === "read-only-mount"
          ? "cortex-write-read-only-mount"
          : "cortex-write-outside-mounts";
      const pathDepth = path.split("/").length - 1;
      const logContext = {
        endpoint: "cortex-write",
        mount: mountPrefix ?? undefined,
        relayed,
        pathDepth,
        refusalDetail: pathDetail,
        reason,
      };
      // An AI model writing outside writable roots or into a read-only mount
      // (prod 2026-12-14 Tfv8-tAVBHi_MMeo: model read bare "Read-Only" and
      // retried 29ms later) now receives the locale's writable roots; the
      // refusal is the whole outcome. Non-AI and relayed callers stay warnings.
      if (platform === Platform.AI && !relayed) {
        logger.info(
          OperationalOutcome.CORTEX_WRITE_UNWRITABLE_PATH_REFUSED,
          logContext,
        );
        const refusal = withRouteFailureSource(
          fail({
            message,
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "handler-result",
          denialCode,
          { pathDepth },
        );
        markHttpRefusalReported(refusal);
        return refusal;
      }
      logger.warn("Cortex write denied", logContext);
      const refusal = withRouteFailureSource(
        fail({
          message,
          errorType: ErrorResponseTypes.FORBIDDEN,
        }),
        "handler-result",
        denialCode,
        { pathDepth },
      );
      markHttpRefusalReported(refusal);
      return refusal;
    }

    // Don't allow writing to root prefixes directly
    if (NATIVE_WRITABLE_PREFIXES.some((root) => root === path)) {
      return fail({
        message: t("post.errors.pathNeedsFileName"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    try {
      // A relayed write names a file of the other instance.
      const media = relayed
        ? null
        : await withOwnMedia({
            text: content,
            user,
            locale,
            logger,
            toolExecutionContext,
          });
      content = media?.text ?? content;
      const committed = await commitCortex(caller, (store) =>
        store.put(
          path,
          revisionOperation,
          (existing) => {
            const previousHeader = parseFrontmatter(
              existing?.content ?? "",
            ).frontmatter;

            // Someone who deletes the pin line in the web editor unpins the
            // file. The text says so from then on, here and on connected
            // instances.
            if (
              revisionOperation === CortexRevisionOperation.WRITE &&
              (platform === Platform.NEXT_API ||
                platform === Platform.ELECTRON) &&
              caller.actor === CortexRevisionSource.USER &&
              previousHeader["pinned"] === true &&
              !("pinned" in parseFrontmatter(content).frontmatter)
            ) {
              content = withUnpinnedHeader(content);
            }
            return success({
              content,
              frontmatter: resolvePinFlags({
                header: parseFrontmatter(content).frontmatter,
                previous: existing
                  ? { stored: existing.frontmatter, header: previousHeader }
                  : null,
                change:
                  revisionOperation === CortexRevisionOperation.WRITE
                    ? "rewrite"
                    : "restore",
              }),
            });
          },
          { createParents, fileId },
        ),
      );
      if (!committed.success) {
        await media?.discard?.();
        return committed;
      }
      const {
        id,
        created: isNew,
        size,
        frontmatter,
        updatedAt,
        revisionId,
      } = committed.data;
      recordOwnChange(toolExecutionContext, {
        path,
        content,
        updatedAt,
        previousUpdatedAt: committed.data.previousUpdatedAt,
        whole: true,
      });
      // A relayed write has no widget to show a diff in.
      const before = relayed ? null : committed.data.before;

      logger.info(
        `Cortex write: ${path} (${size} bytes, ${isNew ? "created" : "overwritten"})`,
      );

      // Queue background embedding for semantic search
      const { queueEmbedding } = await import("../embeddings/auto-embed");
      queueEmbedding(id, path, content, {
        billCredits: true,
        user,
        locale,
        logger,
        feature: CortexCreditFeature.WRITE,
        toolExecutionContext,
      });

      // This op owns its `node-written` event: the write the user submitted
      // (requestFields). The peer's onRemoteEvent re-runs writeFile. Server-only.
      // Suppressed when applying a relayed write (avoids re-relay ping-pong).
      if (!relayed) {
        createEndpointEmitter(
          writeDefinitions.POST,
          logger,
          user,
        )("node-written", {
          requestData: { path, content, createParents },
        });
      }

      return success({
        responsePath: path,
        size,
        created: isNew,
        updatedAt,
        responseContent: content,
        revisionId,
        diff: before === null ? null : buildCortexDiff(before, content),
        ...(!relayed &&
          (await describePin({
            userId,
            path,
            stored: frontmatter,
            locale,
            logger,
          }))),
        downloadUrl: cortexDownloadUrl(
          coreEnv.NEXT_PUBLIC_APP_URL,
          locale,
          path,
        ),
      });
    } catch (error) {
      logger.error("Cortex write failed", parseError(error), { path });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Cross-instance applier for `node-written`: re-run the write on this instance
   * with the relayed inputs. Reuses writeFile so there is one code path.
   */
  static async applyRemoteWrite({
    requestData,
    user,
    logger,
  }: RemoteEventHandlerProps<
    typeof writeDefinitions.POST,
    "node-written"
  >): Promise<void> {
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const result = await this.writeFile({
      userId: user.id,
      user,
      locale: defaultLocale,
      path: requestData.path,
      content: requestData.content,
      createParents: requestData.createParents,
      logger,
      t,
      relayed: true,
      // Relayed applier — no fixture chain crosses instances; an explicit
      // thread-less context routes embeddings live.
      // no user context — UTC (dates not user-facing here)
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      platform: Platform.NEXT_API,
    });
    if (!result.success) {
      if (isProtectionRefusal(result)) {
        logger.info("Remote cortex write kept out by the protection here");
        return;
      }
      logger.error("Failed to apply remote cortex write", {
        message: result.message,
      });
      return;
    }
    createEndpointEmitter(writeDefinitions.POST, logger, user, {
      fanOut: false,
    })("node-written", {
      requestData: {
        path: requestData.path,
        content: requestData.content,
        createParents: requestData.createParents,
      },
    });
  }
}
