import "server-only";

/**
 * Cortex Revert Repository
 * Restores a file to the version before one cortex-edit / cortex-write.
 *
 * Safe by default: the revert only runs while the file still holds exactly
 * what that change produced. If anything changed it since, the call stops
 * with CONFLICT; `force: true` restores the pre-edit version anyway.
 * The restore goes through CortexWriteRepository.writeFile, so path
 * permissions, virtual mounts, embeddings and cross-instance sync behave
 * exactly like a normal write (and the revert is itself revertible).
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
import { withHttpFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import type { CortexDiff } from "../_shared/content-diff";
import { CortexRevisionOperation } from "../revisions/enum";
import { scopedTranslation as writeScopedTranslation } from "../write/i18n";
import { CortexWriteRepository } from "../write/repository";
import type { CortexRevertT } from "./i18n";
import {
  CORTEX_REVISION_LIMITS,
  getCortexRevision,
  readCortexFileContent,
} from "./revisions";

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
      return withHttpFailureSource(
        logger,
        fail({
          message: t("post.errors.revisionNotFound", {
            perFile: CORTEX_REVISION_LIMITS.perFile,
          }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "handler-result",
        "cortex-revert-revision-not-found",
      );
    }

    const path = revision.path;
    const current = await readCortexFileContent(user, path, locale);

    // Already back at the pre-edit version: nothing to write.
    if (current === revision.beforeContent) {
      return success({
        responsePath: path,
        changed: false,
        forced: false,
        size: Buffer.byteLength(current, "utf8"),
        updatedAt: new Date(),
        newRevisionId: null,
        diff: null,
      });
    }

    const changedSince = current !== revision.afterContent;
    if (changedSince && !force) {
      return withHttpFailureSource(
        logger,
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

    const { t: writeT } = writeScopedTranslation.scopedT(locale);
    const written = await CortexWriteRepository.writeFile({
      userId: user.id,
      user,
      locale,
      path,
      content: revision.beforeContent,
      createParents: true,
      logger,
      t: writeT,
      toolExecutionContext,
      platform,
      revisionOperation: CortexRevisionOperation.REVERT,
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
