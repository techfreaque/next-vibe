import "server-only";

import { and, eq, sql } from "drizzle-orm";
import {
  rootlessToolExecutionContext,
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
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { createEndpointEmitter } from "next-vibe/realtime/core/emitter";

import { filesLinkingTo } from "../_shared/file-links";
import { CORTEX_LIST_ALIAS } from "../constants";
import { cortexNodes } from "../db";
import { CortexNodeType } from "../enum";
import {
  DOCUMENTS_PREFIX,
  getMountPrefix,
  getNode,
  getPathValidationError,
  getVirtualTemplateEntries,
  isVirtualWritable,
  isWritablePath,
  MEMORIES_PREFIX,
  normalizePath,
  normalizeToCanonicalPath,
} from "../repository";
import { CortexRevisionOperation } from "../revisions/enum";
import {
  commitCortex,
  cortexCaller,
  isProtectionRefusal,
  keepMountVersion,
  refuseProtectedPath,
  refuseUnnamed,
} from "../store/store";
import deleteDefinitions from "./definition";
import { type CortexDeleteT, scopedTranslation } from "./i18n";
import { isDeletePathInput } from "./target";
/**
 * What exists near a delete target that does not, without logging any path:
 * whether its folder exists, whether the same path exists with other letter
 * case, and whether a file of the same name lives in another folder. Tells a
 * path the caller invented (prod HpDqf4AYaPOhj0-b: a model's cortex-delete
 * inside a parallel tool batch) from one a listing showed differently.
 */
const MAX_SIMILAR_PATHS = 5;

async function describeNearMiss(
  userId: string,
  path: string,
  mountPrefix: string | null,
): Promise<{
  parentFound: boolean | null;
  caseVariantFound: boolean | null;
  sameNameElsewhereCount: number | null;
  /** For the caller's answer only, never for the log. */
  similarPaths: string[];
}> {
  const parent = path.slice(0, path.lastIndexOf("/")) || "/";
  const suffix = path.slice(path.lastIndexOf("/"));
  return db
    .select({ path: cortexNodes.path })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        eq(cortexNodes.isDeleted, false),
        sql`(${cortexNodes.path} = ${parent} OR lower(${cortexNodes.path}) = lower(${path}) OR right(${cortexNodes.path}, ${suffix.length}) = ${suffix})`,
      ),
    )
    .limit(50)
    .then(
      (rows) => ({
        similarPaths: rows
          .map((row) => row.path)
          .filter(
            (found) =>
              found !== path &&
              (found.endsWith(suffix) ||
                found.toLowerCase() === path.toLowerCase()),
          )
          .slice(0, MAX_SIMILAR_PATHS),
        parentFound:
          parent === mountPrefix || rows.some((row) => row.path === parent),
        caseVariantFound: rows.some(
          (row) =>
            row.path !== path && row.path.toLowerCase() === path.toLowerCase(),
        ),
        sameNameElsewhereCount: rows.filter(
          (row) => row.path !== path && row.path.endsWith(suffix),
        ).length,
      }),
      () => ({
        similarPaths: [],
        parentFound: null,
        caseVariantFound: null,
        sameNameElsewhereCount: null,
      }),
    );
}

export class CortexDeleteRepository {
  static async inspectNativeTarget(
    userId: string,
    locale: CountryLanguage,
    path: string,
  ): Promise<{
    exists: boolean;
    isFolder: boolean;
    templateFiles: string[];
  }> {
    const node = await getNode(userId, path);
    const templates = await getVirtualTemplateEntries(userId, locale, path);
    const nodeType =
      node?.nodeType ??
      templates.find((entry) => entry.path === path)?.nodeType;
    return {
      exists: node !== null || templates.length > 0,
      isFolder: nodeType !== CortexNodeType.FILE,
      templateFiles: templates
        .filter((entry) => entry.nodeType === CortexNodeType.FILE)
        .map((entry) => entry.path),
    };
  }

  static async wasDeleted(
    userId: string,
    path: string,
  ): Promise<boolean | null> {
    return db
      .select({ id: cortexNodes.id })
      .from(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, userId),
          eq(cortexNodes.path, path),
          eq(cortexNodes.isDeleted, true),
        ),
      )
      .limit(1)
      .then(
        (rows) => rows.length > 0,
        () => null,
      );
  }

  static isRoot(path: string): boolean {
    return (
      path === "/" || path === DOCUMENTS_PREFIX || path === MEMORIES_PREFIX
    );
  }

  static async deleteNode({
    userId,
    user,
    locale,
    path: rawPath,
    recursive = false,
    logger,
    t,
    relayed = false,
    toolExecutionContext,
    platform,
    changeId,
  }: {
    /** Calls made together share it. */
    changeId?: string | undefined;
    userId: string;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    path: string;
    recursive?: boolean;
    logger: EndpointLogger;
    t: CortexDeleteT;
    /**
     * True when invoked from a cross-instance applier (the delete was already
     * performed on the origin and relayed here). Suppresses the `node-deleted`
     * emit so the event is not relayed back, preventing an infinite ping-pong.
     */
    relayed?: boolean;
    /** Where the call came from: decides who made the change. */
    toolExecutionContext: ToolExecutionContext;
    platform: Platform;
  }): Promise<
    ResponseType<{
      responsePath: string;
      nodesDeleted: number;
      /** Files that still point at what was deleted. */
      usedIn?: string[];
    }>
  > {
    const path = normalizeToCanonicalPath(normalizePath(rawPath), locale);
    const pathError = isDeletePathInput(rawPath)
      ? getPathValidationError(path)
      : "reference-instead-of-path";
    if (pathError !== null) {
      logger.warn("Cortex delete rejected invalid path", {
        pathError,
        recursive,
        relayed,
      });
      return withRouteFailureSource(
        fail({
          message: t("delete.errors.invalidPath", {
            listTool: CORTEX_LIST_ALIAS,
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "cortex-delete-invalid-path",
      );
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
      if (!mountPrefix) {
        return fail({
          message: t("delete.errors.rootFolder", {
            path,
            listTool: CORTEX_LIST_ALIAS,
          }),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      try {
        const refusal =
          (await refuseProtectedPath(caller, [{ path, subtree: true }])) ??
          (await refuseUnnamed(caller, [path], "delete"));
        if (refusal) {
          return refusal;
        }
        const { resolveVirtualDelete, resolveVirtualRead } =
          await import("../mounts/resolver");
        // Keep what is deleted. Not for /ssh: a machine keeps its own files.
        const previous =
          mountPrefix === "/ssh"
            ? null
            : await resolveVirtualRead(
                userId,
                path,
                mountPrefix,
                false,
                locale,
              );
        const result = await resolveVirtualDelete(
          {
            userId,
            user,
            locale,
            logger,
            toolExecutionContext,
            actor: caller.actor,
          },
          path,
          mountPrefix,
        );
        if (!result) {
          logger.warn("Cortex delete target not found", {
            lookup: "virtual-mount",
            mountPrefix,
            refusalDetail: { recursive, relayed },
          });
          return withRouteFailureSource(
            fail({
              message: t("delete.errors.notFoundAt", { path }),
              errorType: ErrorResponseTypes.NOT_FOUND,
            }),
            "handler-result",
            "cortex-delete-virtual-target-missing",
          );
        }
        if ("success" in result) {
          return result;
        }
        if (previous) {
          await keepMountVersion(caller, {
            path: result.path,
            before: previous.content,
            after: "",
            operation: CortexRevisionOperation.DELETE,
          });
        }
        return success({ responsePath: result.path, nodesDeleted: 1 });
      } catch (error) {
        logger.error("Cortex virtual delete failed", parseError(error), {
          path,
        });
        return fail({
          message: t("delete.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
    }

    // Each refusal names its reason and the call that works: a bare "No
    // Access" left qwen4 retrying the root delete (prod 2026-12-19 E-8z7vEg)
    // before it deleted the memory files one by one.
    if (this.isRoot(path)) {
      return fail({
        message: t("delete.errors.rootFolder", {
          path,
          listTool: CORTEX_LIST_ALIAS,
        }),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    if (!isWritablePath(path, locale)) {
      return fail({
        message: t("delete.errors.readOnly", { path }),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    const target = await this.inspectNativeTarget(userId, locale, path);
    if (!target.exists) {
      const tombstoneFound = await this.wasDeleted(userId, path);
      const mountPrefix = getMountPrefix(path, locale);
      if (tombstoneFound === true) {
        // The path existed and is already deleted: the state the caller asked
        // for holds, so delete answers as done (idempotent, like HTTP DELETE).
        // Prod 2026-12-08 11:15: a model deleted a file it had deleted before
        // and got a 404 it could not act on.
        logger.info(OperationalOutcome.CORTEX_DELETE_ALREADY_DELETED, {
          mountPrefix,
          refusalDetail: {
            recursive,
            relayed,
            pathDepth: path.split("/").length - 1,
          },
        });
        return success({ responsePath: path, nodesDeleted: 0 });
      }
      const { similarPaths, ...nearMiss } = await describeNearMiss(
        userId,
        path,
        mountPrefix,
      );
      logger.warn("Cortex delete target not found", {
        lookup: "native-node",
        mountPrefix,
        refusalDetail: {
          recursive,
          relayed,
          tombstoneFound,
          pathDepth: path.split("/").length - 1,
          pathNormalized: path !== rawPath,
          ...nearMiss,
        },
      });
      return withRouteFailureSource(
        fail({
          message:
            similarPaths.length > 0
              ? t("delete.errors.notFoundSimilar", {
                  path,
                  paths: similarPaths.join(", "),
                })
              : t("delete.errors.notFoundAt", { path }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "handler-result",
        "cortex-delete-native-target-missing",
      );
    }

    // Directories require recursive=true
    if (target.isFolder && !recursive) {
      return withRouteFailureSource(
        fail({
          message: t("delete.errors.recursiveRequired"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "cortex-delete-recursive-required",
      );
    }

    try {
      const removed = await commitCortex(caller, (store) => store.remove(path));
      if (!removed.success) {
        return removed;
      }
      const { nodesDeleted } = removed.data;
      logger.info(`Cortex delete: ${path} (${nodesDeleted} nodes)`);

      // This op owns its `node-deleted` event: the delete the user submitted
      // (requestFields). The peer's onRemoteEvent re-runs deleteNode. Server-only.
      // Suppressed when applying a relayed delete (avoids re-relay ping-pong).
      if (!relayed) {
        createEndpointEmitter(
          deleteDefinitions.DELETE,
          logger,
          user,
        )("node-deleted", {
          requestData: { path, recursive },
        });
      }

      const usedIn = await filesLinkingTo(userId, path);
      return success({
        responsePath: path,
        nodesDeleted,
        ...(usedIn.length > 0 && { usedIn }),
      });
    } catch (error) {
      logger.error("Cortex delete failed", parseError(error), { path });
      return fail({
        message: t("delete.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Cross-instance applier for `node-deleted`: re-run the delete on this instance
   * with the relayed inputs. Reuses deleteNode so there is one code path.
   */
  static async applyRemoteDelete({
    requestData,
    user,
    logger,
  }: RemoteEventHandlerProps<
    typeof deleteDefinitions.DELETE,
    "node-deleted"
  >): Promise<void> {
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const result = await this.deleteNode({
      userId: user.id,
      user,
      locale: defaultLocale,
      path: requestData.path,
      recursive: requestData.recursive,
      logger,
      t,
      relayed: true,
      toolExecutionContext: rootlessToolExecutionContext(),
      platform: Platform.NEXT_API,
    });
    if (!result.success) {
      if (isProtectionRefusal(result)) {
        logger.info("Remote cortex delete kept out by the protection here");
        return;
      }
      logger.error("Failed to apply remote cortex delete", {
        message: result.message,
      });
      return;
    }
    createEndpointEmitter(deleteDefinitions.DELETE, logger, user, {
      fanOut: false,
    })("node-deleted", {
      requestData: { path: requestData.path, recursive: requestData.recursive },
    });
  }
}
