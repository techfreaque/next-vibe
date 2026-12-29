import "server-only";

import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { recoverStandaloneVideos } from "./recover-videos";

/** Recover existing account-owned files when the writable instance deploys. */
export async function prod(logger: EndpointLogger): Promise<void> {
  try {
    await recoverStandaloneVideos(logger);
  } catch (error) {
    logger.error("Standalone video history recovery failed", parseError(error));
  }
}
