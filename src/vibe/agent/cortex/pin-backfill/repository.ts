/**
 * Pins the standing-rules files saved before cortex-write and cortex-edit
 * pinned them (T-243). Selects by path and stored flags only, never reads a
 * file's text. Idempotent: a pinned file, an unpinned one (`pinned: false`)
 * and an archived one no longer match. `updated_at` stays, so nothing counts
 * as edited.
 */

import "server-only";

import { and, count, countDistinct, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  PINNED_RULES_FILE_CHARS,
  STANDING_RULES_PATH_PATTERN,
} from "../_shared/pinned-rules";
import {
  needsDefaultPin,
  PINNED_FRONTMATTER,
} from "../_shared/pinned-rules-sql";
import { cortexNodes } from "../db";
import type {
  PinBackfillRequestOutput,
  PinBackfillResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class PinBackfillRepository {
  static async run(
    data: PinBackfillRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PinBackfillResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const target = and(
      sql`${cortexNodes.path} ~* ${STANDING_RULES_PATH_PATTERN}`,
      needsDefaultPin,
      data.userId ? eq(cortexNodes.userId, data.userId) : undefined,
    );
    try {
      const [found] = await db
        .select({
          files: count(),
          users: countDistinct(cortexNodes.userId),
          filesOverLimit: sql<number>`count(*) FILTER (WHERE ${cortexNodes.size} > ${PINNED_RULES_FILE_CHARS})::int`,
        })
        .from(cortexNodes)
        .where(target);
      const pinned = data.dryRun
        ? []
        : await db
            .update(cortexNodes)
            .set({ frontmatter: PINNED_FRONTMATTER })
            .where(target)
            .returning({ id: cortexNodes.id });
      const result = {
        files: found?.files ?? 0,
        users: found?.users ?? 0,
        filesOverLimit: found?.filesOverLimit ?? 0,
        filesPinned: pinned.length,
      };
      logger.info("Cortex pin backfill finished", {
        dryRun: data.dryRun,
        ...result,
      });
      return success(result);
    } catch (error) {
      logger.error("Cortex pin backfill failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }
}
