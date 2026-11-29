import "server-only";

import { DrizzleQueryError } from "drizzle-orm";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { success } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { CortexBackfillResponseOutput } from "./definition";

export const CortexBackfillRepository = {
  async backfill(
    data: { force?: boolean | null },
    logger: EndpointLogger,
  ): Promise<ResponseType<CortexBackfillResponseOutput>> {
    const { materializeAllVirtualMounts, backfillEmbeddings } =
      await import("../backfill");

    // Step 1: Materialize virtual mounts synchronously - fast, just DB upserts
    const materialized = await materializeAllVirtualMounts();
    logger.info("Cortex virtual mounts materialized", { materialized });

    // Step 2: Run embedding backfill in background - rate-limited, takes minutes
    void backfillEmbeddings(logger, data.force ?? false)
      .then((result) => {
        logger.info("Cortex embedding backfill completed", result);
        return result;
      })
      .catch((error) => {
        logger.warn(
          "[cortex] embedding backfill failed",
          error instanceof DrizzleQueryError
            ? databaseFailureDiagnostics(error)
            : parseError(error),
        );
      });

    return success({
      materialized,
      processed: 0,
      failed: 0,
      skipped: 0,
    });
  },
};
