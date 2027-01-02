import "server-only";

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
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { createEndpointEmitter } from "next-vibe/realtime/core/emitter";

import { CortexCreditFeature, CortexNodeType } from "../enum";
import {
  getMountPrefix,
  getNode,
  getVirtualTemplateEntries,
  isValidPath,
  isVirtualWritable,
  isWritablePath,
  normalizePath,
  normalizeToCanonicalPath,
  pathExists,
} from "../repository";
import {
  commitCortex,
  cortexCaller,
  isProtectionRefusal,
  refuseProtectedPath,
  refuseUnnamed,
} from "../store/store";
import moveDefinitions from "./definition";
import { type CortexMoveT, scopedTranslation } from "./i18n";

export class CortexMoveRepository {
  static async moveNode({
    userId,
    user,
    locale,
    from: rawFrom,
    to: rawTo,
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
    from: string;
    to: string;
    logger: EndpointLogger;
    t: CortexMoveT;
    /**
     * True when invoked from a cross-instance applier (the move was already
     * performed on the origin and relayed here). Suppresses the `node-moved`
     * emit so the event is not relayed back, preventing an infinite ping-pong.
     */
    relayed?: boolean;
    /** Fixture chain of the calling execution — the embedding call binds it. */
    toolExecutionContext: ToolExecutionContext;
    /** Where the call came from: decides who made the change. */
    platform: Platform;
  }): Promise<
    ResponseType<{
      responseFrom: string;
      responseTo: string;
      nodesAffected: number;
    }>
  > {
    const from = normalizeToCanonicalPath(normalizePath(rawFrom), locale);
    const to = normalizeToCanonicalPath(normalizePath(rawTo), locale);

    if (!isValidPath(from) || !isValidPath(to)) {
      return withRouteFailureSource(
        fail({
          message: t("post.errors.invalidPath", { from, to }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "cortex-move-invalid-path",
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

    // Virtual writable mount - both paths must share the same mount
    const fromMount = getMountPrefix(from, locale);
    const toMount = getMountPrefix(to, locale);
    if (isVirtualWritable(from) || isVirtualWritable(to)) {
      if (fromMount !== toMount) {
        // Cross-mount moves are forbidden
        return withRouteFailureSource(
          fail({
            message: t("post.errors.notAllowed", { from, to }),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "handler-result",
          "cortex-move-cross-mount",
        );
      }
      if (!fromMount || !isVirtualWritable(from)) {
        return withRouteFailureSource(
          fail({
            message: t("post.errors.notAllowed", { from, to }),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "handler-result",
          "cortex-move-unwritable-virtual-mount",
        );
      }
      try {
        const refusal =
          (await refuseProtectedPath(caller, [
            { path: from, subtree: true },
            { path: to, subtree: true },
          ])) ?? (await refuseUnnamed(caller, [from], "move"));
        if (refusal) {
          return refusal;
        }
        const { resolveVirtualMove } = await import("../mounts/resolver");
        const result = await resolveVirtualMove(
          {
            userId,
            user,
            locale,
            logger,
            toolExecutionContext,
            actor: caller.actor,
          },
          from,
          to,
          fromMount,
        );
        if (!result) {
          return withRouteFailureSource(
            fail({
              message: t("post.errors.notAllowed", { from, to }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            }),
            "handler-result",
            "cortex-move-virtual-move-invalid",
          );
        }
        if ("success" in result) {
          return result;
        }
        return success({
          responseFrom: result.from,
          responseTo: result.to,
          nodesAffected: 1,
        });
      } catch (error) {
        logger.error("Cortex virtual move failed", parseError(error), {
          from,
          to,
        });
        return fail({
          message: t("post.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
    }

    // The roots themselves stay where they are, like for delete.
    if (
      !isWritablePath(from, locale) ||
      !isWritablePath(to, locale) ||
      from === getMountPrefix(from, locale)
    ) {
      return withRouteFailureSource(
        fail({
          message: t("post.errors.notAllowed", { from, to }),
          errorType: ErrorResponseTypes.FORBIDDEN,
        }),
        "handler-result",
        "cortex-move-unwritable-path",
      );
    }

    if (from === to) {
      return withRouteFailureSource(
        fail({
          message: t("post.errors.samePath", { from, to }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "cortex-move-same-path",
      );
    }

    // Check source exists. Platform templates shown by list/read have no row
    // until written; they count as a source and get one with the move.
    const virtualSources = await getVirtualTemplateEntries(
      userId,
      locale,
      from,
    );
    const sourceExists =
      virtualSources.length > 0 || (await pathExists(userId, from));
    if (!sourceExists) {
      return withRouteFailureSource(
        fail({
          message: t("post.errors.sourceNotFound", { from, to }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "handler-result",
        "cortex-move-source-not-found",
      );
    }

    // Check destination doesn't exist
    const destExists = await pathExists(userId, to);
    if (destExists) {
      return withRouteFailureSource(
        fail({
          message: t("post.errors.destinationExists", { from, to }),
          errorType: ErrorResponseTypes.CONFLICT,
        }),
        "handler-result",
        "cortex-move-destination-exists",
      );
    }

    try {
      const moved = await commitCortex(caller, (store) => store.move(from, to));
      if (!moved.success) {
        return moved;
      }
      const { nodesAffected } = moved.data;
      logger.info(`Cortex move: ${from} → ${to} (${nodesAffected} nodes)`);

      // Re-queue embedding for the moved node - path changed so embedding text changed
      try {
        const movedFile = await getNode(userId, to);
        if (
          movedFile?.id &&
          movedFile.nodeType === CortexNodeType.FILE &&
          movedFile.content !== null &&
          movedFile.content !== undefined
        ) {
          const { queueEmbedding } = await import("../embeddings/auto-embed");
          queueEmbedding(movedFile.id, to, movedFile.content, {
            billCredits: !relayed,
            user,
            locale,
            logger,
            feature: CortexCreditFeature.EMBEDDING,
            toolExecutionContext,
          });
        }
      } catch {
        // Best-effort
      }

      // This op owns its `node-moved` event: the move the user submitted
      // (requestFields). The peer's onRemoteEvent re-runs moveNode. Server-only.
      // Suppressed when applying a relayed move (avoids re-relay ping-pong).
      if (!relayed) {
        createEndpointEmitter(
          moveDefinitions.POST,
          logger,
          user,
        )("node-moved", {
          requestData: { from, to },
        });
      }

      return success({
        responseFrom: from,
        responseTo: to,
        nodesAffected,
      });
    } catch (error) {
      logger.error("Cortex move failed", parseError(error), { from, to });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Cross-instance applier for `node-moved`: re-run the move on this instance with
   * the relayed from/to. Reuses moveNode so there is one move code path.
   */
  static async applyRemoteMove({
    requestData,
    user,
    logger,
    locale,
  }: RemoteEventHandlerProps<
    typeof moveDefinitions.POST,
    "node-moved"
  >): Promise<void> {
    const { t } = scopedTranslation.scopedT(locale);
    const result = await this.moveNode({
      userId: user.id,
      user,
      locale: defaultLocale,
      from: requestData.from,
      to: requestData.to,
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
        logger.info("Remote cortex move kept out by the protection here");
        return;
      }
      logger.error("Failed to apply remote cortex move", {
        message: result.message,
      });
      return;
    }
    createEndpointEmitter(moveDefinitions.POST, logger, user, {
      fanOut: false,
    })("node-moved", {
      requestData: { from: requestData.from, to: requestData.to },
    });
  }
}
