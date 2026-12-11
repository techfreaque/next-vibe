import "server-only";

/**
 * Cortex Revisions Repository
 * Per-file version history: list a file's stored revisions, view one with its
 * diffs, restore one.
 *
 * Revisions live in cortex_node_revisions (../revert/revisions.ts), never in
 * cortex_nodes, so old versions never show up in the file tree, cortex-list,
 * cortex-search or the system-prompt tree. Every query is scoped to the
 * calling user: a revisionId of another user is simply not found.
 *
 * A restore goes through CortexWriteRepository.writeFile, exactly like
 * cortex-revert: path permissions, virtual mounts, embeddings and the
 * cross-instance `node-written` relay behave like a normal write, and the
 * restore is recorded as a new revision, so it can be undone.
 */
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { withHttpFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import type { CortexNodeRevision } from "../db";
import { CortexNodeType } from "../enum";
import {
  getVirtualTemplateEntries,
  normalizePath,
  normalizeToCanonicalPath,
} from "../repository";
import {
  buildCortexDiff,
  CORTEX_REVISION_LIMITS,
  getCortexRevision,
  listCortexRevisions,
  readCortexFileContent,
} from "../revert/revisions";
import { scopedTranslation as writeScopedTranslation } from "../write/i18n";
import { CortexWriteRepository } from "../write/repository";
import type { CortexRevisionsListResponseOutput } from "./definition";
import { CortexRevisionOperation } from "./enum";
import type { CortexRevisionsT } from "./i18n";
import type { CortexRestoreResponseOutput } from "./restore/definition";
import type { CortexRevisionViewResponseOutput } from "./view/definition";

export class CortexRevisionsRepository {
  /**
   * Line stats are computed per listed revision; above this (before + after,
   * UTF-8 bytes) the list shows none instead of diffing big files 20 times.
   */
  private static readonly LIST_STATS_MAX_BYTES = 256 * 1024;

  private static notFound(
    logger: EndpointLogger,
    t: CortexRevisionsT,
  ): ErrorResponseType {
    return withHttpFailureSource(
      logger,
      fail({
        message: t("errors.revisionNotFound", {
          perFile: CORTEX_REVISION_LIMITS.perFile,
        }),
        errorType: ErrorResponseTypes.NOT_FOUND,
      }),
      "handler-result",
      "cortex-revision-not-found",
    );
  }

  private static lineStats(revision: CortexNodeRevision): {
    added: number | null;
    removed: number | null;
  } {
    const bytes =
      Buffer.byteLength(revision.beforeContent, "utf8") +
      Buffer.byteLength(revision.afterContent, "utf8");
    if (bytes > CortexRevisionsRepository.LIST_STATS_MAX_BYTES) {
      return { added: null, removed: null };
    }
    const diff = buildCortexDiff(revision.beforeContent, revision.afterContent);
    return { added: diff?.added ?? 0, removed: diff?.removed ?? 0 };
  }

  static async list({
    user,
    locale,
    path: rawPath,
  }: {
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    path: string;
  }): Promise<ResponseType<CortexRevisionsListResponseOutput>> {
    const path = normalizeToCanonicalPath(normalizePath(rawPath), locale);
    const [rows, current] = await Promise.all([
      listCortexRevisions(user.id, path),
      readCortexFileContent(user, path, locale),
    ]);

    // A platform template the user never wrote (e.g. /documents/templates/
    // meeting-notes.md) has no row yet but read and list show it: it exists.
    const fileExists =
      current !== null ||
      (await getVirtualTemplateEntries(user.id, locale, path)).some(
        (entry) =>
          entry.path === path && entry.nodeType === CortexNodeType.FILE,
      );

    return success({
      responsePath: path,
      fileExists,
      total: rows.length,
      revisions: rows.map((row) => ({
        revisionId: row.id,
        createdAt: row.createdAt,
        source: row.source,
        operation: row.operation,
        ...CortexRevisionsRepository.lineStats(row),
        size: Buffer.byteLength(row.afterContent, "utf8"),
        isCurrent: current === row.afterContent,
      })),
    });
  }

  static async view({
    user,
    locale,
    revisionId,
    logger,
    t,
  }: {
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    revisionId: string;
    logger: EndpointLogger;
    t: CortexRevisionsT;
  }): Promise<ResponseType<CortexRevisionViewResponseOutput>> {
    const revision = await getCortexRevision(user.id, revisionId);
    if (!revision) {
      return CortexRevisionsRepository.notFound(logger, t);
    }
    const current = await readCortexFileContent(user, revision.path, locale);

    return success({
      responseRevisionId: revision.id,
      responsePath: revision.path,
      createdAt: revision.createdAt,
      source: revision.source,
      operation: revision.operation,
      fileExists: current !== null,
      isCurrent: current === revision.afterContent,
      size: Buffer.byteLength(revision.afterContent, "utf8"),
      content: revision.afterContent,
      changeDiff: buildCortexDiff(
        revision.beforeContent,
        revision.afterContent,
      ),
      // What cortex-restore would apply: current file -> this version.
      currentDiff: buildCortexDiff(current ?? "", revision.afterContent),
    });
  }

  static async restore({
    user,
    locale,
    revisionId,
    beforeChange,
    logger,
    t,
    toolExecutionContext,
    platform,
  }: {
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    revisionId: string;
    beforeChange: boolean;
    logger: EndpointLogger;
    t: CortexRevisionsT;
    toolExecutionContext: ToolExecutionContext;
    platform: Platform;
  }): Promise<ResponseType<CortexRestoreResponseOutput>> {
    const revision = await getCortexRevision(user.id, revisionId);
    if (!revision) {
      return CortexRevisionsRepository.notFound(logger, t);
    }

    const path = revision.path;
    const target = beforeChange
      ? revision.beforeContent
      : revision.afterContent;
    const current = await readCortexFileContent(user, path, locale);

    if (current === target) {
      return success({
        responsePath: path,
        changed: false,
        size: Buffer.byteLength(target, "utf8"),
        updatedAt: new Date(),
        newRevisionId: null,
        diff: null,
      });
    }

    const { t: writeT } = writeScopedTranslation.scopedT(locale);
    const written = await CortexWriteRepository.writeFile({
      userId: user.id,
      user,
      locale,
      path,
      content: target,
      createParents: true,
      logger,
      t: writeT,
      toolExecutionContext,
      platform,
      revisionOperation: CortexRevisionOperation.RESTORE,
    });
    if (!written.success) {
      return written;
    }

    logger.info(
      `Cortex restore: ${path} (revision ${revisionId}, ${beforeChange ? "before" : "after"} change)`,
    );

    return success({
      responsePath: written.data.responsePath,
      changed: true,
      size: written.data.size,
      updatedAt: written.data.updatedAt,
      newRevisionId: written.data.revisionId,
      diff: written.data.diff,
    });
  }
}
