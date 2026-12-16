import "server-only";

import { count, eq, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { errorLogs } from "next-vibe/logger/error-monitor/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { scopedTranslation } from "../i18n";
import type { OpsErrorCounts } from "./schema";

export async function readOpsErrorCounts(
  logger: EndpointLogger,
  t: ReturnType<typeof scopedTranslation.scopedT>["t"],
): Promise<ResponseType<OpsErrorCounts>> {
  try {
    const [row] = await db
      .select({
        open: count(),
        recent:
          sql<number>`count(*) filter (where ${errorLogs.lastSeen} > (now() at time zone 'UTC') - interval '1 hour')`.mapWith(
            Number,
          ),
      })
      .from(errorLogs)
      .where(eq(errorLogs.resolved, false));
    if (row) {
      return success(row);
    }
  } catch (error) {
    logger.error("Could not count unresolved log groups", {
      error: parseError(error),
    });
  }
  return fail({
    message: t("error"),
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
  });
}
