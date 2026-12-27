import "server-only";

/**
 * Cortex Revert Repository
 * Undoes one change to a file: restores the version before an edit, brings a
 * deleted file back, removes a created one, moves a moved one back.
 *
 * Safe by default: the revert only runs while the file still holds exactly
 * what that change produced. If anything changed it since, the call stops
 * with CONFLICT; `force: true` restores the pre-edit version anyway.
 * The restore is an ordinary write, delete or move, so protection, virtual
 * mounts, embeddings and cross-instance sync apply (and the revert is itself
 * revertible).
 */
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import type { CortexDiff } from "../_shared/content-diff";
import { scopedTranslation as moveScopedTranslation } from "../move/i18n";
import { CortexMoveRepository } from "../move/repository";
import { CORTEX_REVISION_LIMITS_PER_FILE } from "../revisions/constants";
import { CortexRevisionOperation } from "../revisions/enum";
import type { CortexRevertT } from "./i18n";
import {
  currentRevisionPath,
  getCortexRevision,
  readCortexFileContent,
  revisionText,
} from "./revisions";
import { writeCortexVersion } from "./write-version";

interface CortexRevertResult {
  responsePath: string;
  changed: boolean;
  forced: boolean;
  size: number;
  updatedAt: Date;
  newRevisionId: string | null;
  diff: CortexDiff | null;
}

export class CortexRevertRepository {
  static async revert({
    user,
    locale,
    revisionId,
    force,
    logger,
    t,
    toolExecutionContext,
    platform,
  }: {
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    revisionId: string;
    force: boolean;
    logger: EndpointLogger;
    t: CortexRevertT;
    toolExecutionContext: ToolExecutionContext;
    platform: Platform;
  }): Promise<ResponseType<CortexRevertResult>> {
    const revision = await getCortexRevision(user.id, revisionId);
    if (!revision) {
      return withRouteFailureSource(
        fail({
          message: t("post.errors.revisionNotFound", {
            perFile: CORTEX_REVISION_LIMITS_PER_FILE,
          }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "handler-result",
        "cortex-revert-revision-not-found",
      );
    }

    const path = await currentRevisionPath(revision);
    const current = await readCortexFileContent(user, path, locale);
    const { previousPath } = revision;

    if (
      revision.operation === CortexRevisionOperation.MOVE &&
      previousPath !== null &&
      current !== null &&
      path !== previousPath
    ) {
      const moved = await CortexMoveRepository.moveNode({
        userId: user.id,
        user,
        locale,
        from: path,
        to: previousPath,
        logger,
        t: moveScopedTranslation.scopedT(locale).t,
        toolExecutionContext,
        platform,
      });
      if (!moved.success) {
        return moved;
      }
      return success({
        responsePath: moved.data.responseTo,
        changed: true,
        forced: false,
        size: Buffer.byteLength(current, "utf8"),
        updatedAt: new Date(),
        newRevisionId: null,
        diff: null,
      });
    }

    const target = revisionText(revision, "before");
    // Already back at the version before the change: nothing to write.
    if (current === target) {
      return success({
        responsePath: path,
        changed: false,
        forced: false,
        size: Buffer.byteLength(current ?? "", "utf8"),
        updatedAt: new Date(),
        newRevisionId: null,
        diff: null,
      });
    }

    const changedSince = current !== revisionText(revision, "after");
    if (changedSince && !force) {
      return withRouteFailureSource(
        fail({
          message:
            current === null
              ? t("post.errors.fileGone", { path })
              : t("post.errors.changedSince", { path }),
          errorType: ErrorResponseTypes.CONFLICT,
          // A normal outcome the widget turns into a confirm step.
          expected: true,
        }),
        "handler-result",
        "cortex-revert-changed-since",
      );
    }

    const written = await writeCortexVersion({
      user,
      locale,
      path,
      current,
      target,
      operation: CortexRevisionOperation.REVERT,
      logger,
      toolExecutionContext,
      platform,
    });
    if (!written.success) {
      return written;
    }

    logger.info(
      `Cortex revert: ${path} (revision ${revisionId}${changedSince ? ", forced" : ""})`,
    );

    return success({
      responsePath: written.data.responsePath,
      changed: true,
      forced: changedSince,
      size: written.data.size,
      updatedAt: written.data.updatedAt,
      newRevisionId: written.data.revisionId,
      diff: written.data.diff,
    });
  }
}
