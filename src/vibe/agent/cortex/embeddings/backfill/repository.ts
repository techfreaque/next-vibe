import "server-only";

import { DrizzleQueryError } from "drizzle-orm";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { success } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { trackPendingDbWork } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isCliPlatform, type Platform } from "next-vibe/platforms/platforms";

import type { CortexBackfillResponseOutput } from "./definition";

async function run(force: boolean, logger: EndpointLogger): Promise<void> {
  try {
    const { materializeAllVirtualMounts, backfillEmbeddings } =
      await import("../backfill");
    const added = await materializeAllVirtualMounts(logger);
    logger.info("Missing Cortex search rows added", { added });
    const result = await backfillEmbeddings(logger, force);
    logger.info("Cortex embedding backfill completed", { ...result });
  } catch (error) {
    logger.error(
      "Cortex embedding backfill failed",
      error instanceof DrizzleQueryError
        ? databaseFailureDiagnostics(error)
        : parseError(error),
    );
  }
}

export const CortexBackfillRepository = {
  /** Reads every account and embeds at a limited rate: minutes, not a request. */
  async backfill(
    data: { force?: boolean | null },
    platform: Platform,
    logger: EndpointLogger,
  ): Promise<ResponseType<CortexBackfillResponseOutput>> {
    const work = run(data.force ?? false, logger);
    trackPendingDbWork(work);
    if (isCliPlatform(platform)) {
      // The process ends with the command and would take the work with it.
      await work;
    }
    return success({ started: true });
  },
};
