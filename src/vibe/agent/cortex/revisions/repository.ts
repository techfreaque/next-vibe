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
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { type CortexDiff, cortexDiffRows } from "../_shared/content-diff";
import { readableText, truncateContent } from "../_shared/text-utils";
import { wordParts } from "../_shared/word-diff";
import { CortexNodeType } from "../enum";
import {
  getVirtualTemplateEntries,
  normalizePath,
  normalizeToCanonicalPath,
} from "../repository";
import {
  buildCortexDiff,
  getCortexRevision,
  listCortexRevisions,
  type ListedCortexRevision,
  readCortexFileContent,
  readRevisionFile,
  revisionText,
} from "../revert/revisions";
import { writeCortexVersion } from "../revert/write-version";
import {
  CORTEX_REVISION_LIMITS_PER_FILE,
  type CortexFirstChange,
} from "./constants";
import type { CortexRevisionsListResponseOutput } from "./definition";
import { CortexRevisionOperation } from "./enum";
import type { CortexRevisionsT } from "./i18n";
import type { CortexRestoreResponseOutput } from "./restore/definition";
import type { CortexRevisionViewResponseOutput } from "./view/definition";

export class CortexRevisionsRepository {
  /**
   * Line stats are computed per listed revision; above this (before + after,
   * UTF-8 bytes) the list shows none instead of diffing big files 100 times.
   */
  private static readonly LIST_STATS_MAX_BYTES = 256 * 1024;

  private static notFound(t: CortexRevisionsT): ErrorResponseType {
    return withRouteFailureSource(
      fail({
        message: t("errors.revisionNotFound", {
          perFile: CORTEX_REVISION_LIMITS_PER_FILE,
        }),
        errorType: ErrorResponseTypes.NOT_FOUND,
      }),
      "handler-result",
      "cortex-revision-not-found",
    );
  }

  /** So much tells two versions apart. */
  private static readonly FIRST_CHANGE_CHARS = 60;

  /** The first words a change wrote, or took away where it wrote none. */
  private static firstChange(
    diff: CortexDiff | null,
  ): CortexFirstChange | null {
    if (!diff) {
      return null;
    }
    const rows = cortexDiffRows(diff);
    const parts = wordParts(rows);
    const first = (kind: "add" | "remove"): string | undefined => {
      for (const [at, row] of rows.entries()) {
        if (row.kind === kind) {
          const words = parts.get(at) ?? [{ text: row.text, changed: true }];
          const from = words.findIndex(
            ({ changed, text }) => changed && /[\p{L}\p{N}]/u.test(text),
          );
          if (from !== -1) {
            return readableText(
              words
                .slice(from)
                .map(({ text }) => text)
                .join("")
                // The comma before the first new word says nothing.
                .replace(/^[\s\p{P}]+(?=[\p{L}\p{N}])/u, ""),
            );
          }
        }
      }
      return undefined;
    };
    const added = first("add");
    const text = added ?? first("remove");
    return text
      ? {
          text: truncateContent(
            text,
            CortexRevisionsRepository.FIRST_CHANGE_CHARS,
          ),
          removed: added === undefined,
        }
      : null;
  }

  private static lineStats(revision: ListedCortexRevision): {
    added: number | null;
    removed: number | null;
    firstChange: CortexFirstChange | null;
  } {
    if (revision.beforeContent === null || revision.afterContent === null) {
      return { added: null, removed: null, firstChange: null };
    }
    const diff = buildCortexDiff(revision.beforeContent, revision.afterContent);
    return {
      added: diff?.added ?? 0,
      removed: diff?.removed ?? 0,
      firstChange: CortexRevisionsRepository.firstChange(diff),
    };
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
    const current = await readCortexFileContent(user, path, locale);
    const rows = await listCortexRevisions(
      user.id,
      path,
      current,
      CortexRevisionsRepository.LIST_STATS_MAX_BYTES,
    );
    // A move or a new protection leaves the text as it was, so several rows can
    // hold the current one: the newest is the version the file is at.
    const currentRow = rows.find((row) => row.isCurrent);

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
        previousPath: row.previousPath,
        path: row.path,
        ...CortexRevisionsRepository.lineStats(row),
        size: row.size,
        isCurrent: row === currentRow,
      })),
    });
  }

  static async view({
    user,
    locale,
    revisionId,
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
      return CortexRevisionsRepository.notFound(t);
    }
    const { path, current } = await readRevisionFile(user, revision, locale);
    // A delete leaves no text behind: show what the file held.
    const text =
      revisionText(revision, "after") ?? revisionText(revision, "before") ?? "";

    return success({
      responseRevisionId: revision.id,
      responsePath: path,
      createdAt: revision.createdAt,
      source: revision.source,
      operation: revision.operation,
      path: revision.path,
      previousPath: revision.previousPath,
      fileExists: current !== null,
      isCurrent: current === revision.afterContent,
      size: Buffer.byteLength(text, "utf8"),
      content: text,
      changeDiff: buildCortexDiff(
        revision.beforeContent,
        revision.afterContent,
      ),
      // What cortex-restore would apply: current file -> this version.
      currentDiff: buildCortexDiff(current ?? "", text),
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
      return CortexRevisionsRepository.notFound(t);
    }

    const { path, current } = await readRevisionFile(user, revision, locale);
    const target = revisionText(revision, beforeChange ? "before" : "after");

    if (current === target) {
      return success({
        responsePath: path,
        changed: false,
        size: Buffer.byteLength(target ?? "", "utf8"),
        updatedAt: new Date(),
        newRevisionId: null,
        diff: null,
      });
    }

    const written = await writeCortexVersion({
      user,
      locale,
      path,
      nodeId: revision.nodeId,
      current,
      target,
      operation: CortexRevisionOperation.RESTORE,
      logger,
      toolExecutionContext,
      platform,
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
