import "server-only";

/**
 * Deleted files. A delete keeps the text as a version, so the trash is what
 * the history says: files whose last change was a delete. cortex-restore puts
 * one back. Only the user in person can delete one for good.
 */
import { count, desc, eq, sql } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { writtenTitle } from "../../_shared/text-utils";
import { cortexNodeRevisions } from "../../db";
import { commitCortex, cortexCaller, deletedFiles } from "../../store/store";
import type { CortexRevisionsT } from "../i18n";
import type {
  CortexTrashEmptyResponseOutput,
  CortexTrashListResponseOutput,
} from "./definition";

export class CortexTrashRepository {
  static async list({
    user,
    limit,
  }: {
    user: JwtPrivatePayloadType;
    limit: number;
  }): Promise<ResponseType<CortexTrashListResponseOutput>> {
    const deleted = deletedFiles(user.id);
    const [files, [all]] = await Promise.all([
      db
        .select({
          path: cortexNodeRevisions.path,
          revisionId: cortexNodeRevisions.id,
          deletedAt: cortexNodeRevisions.createdAt,
          source: cortexNodeRevisions.source,
          start: sql<string>`LEFT(${cortexNodeRevisions.beforeContent}, 1200)`,
          size: sql<number>`octet_length(${cortexNodeRevisions.beforeContent})`,
        })
        .from(cortexNodeRevisions)
        .where(deleted)
        .orderBy(
          desc(cortexNodeRevisions.createdAt),
          desc(cortexNodeRevisions.id),
        )
        .limit(limit),
      db.select({ total: count() }).from(cortexNodeRevisions).where(deleted),
    ]);
    return success({
      files: files.map(({ start, ...file }) => ({
        ...file,
        title: writtenTitle(start, file.path),
      })),
      total: all?.total ?? 0,
    });
  }

  static async empty({
    user,
    locale,
    revisionId,
    everything,
    t,
    toolExecutionContext,
    platform,
  }: {
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    revisionId: string | undefined;
    everything: boolean;
    t: CortexRevisionsT;
    toolExecutionContext: ToolExecutionContext;
    platform: Platform;
  }): Promise<ResponseType<CortexTrashEmptyResponseOutput>> {
    if (!revisionId && !everything) {
      return fail({
        message: t("errors.chooseTrash"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const caller = await cortexCaller({
      userId: user.id,
      user,
      locale,
      toolExecutionContext,
      platform,
    });
    const erased = await commitCortex(caller, (store) =>
      store.erase(
        revisionId ? eq(cortexNodeRevisions.id, revisionId) : undefined,
      ),
    );
    if (erased.success && revisionId && erased.data.erased === 0) {
      return fail({
        message: t("errors.notInTrash"),
        errorType: ErrorResponseTypes.NOT_FOUND,
        expected: true,
      });
    }
    return erased;
  }
}
