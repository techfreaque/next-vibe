import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { AnswerAverages } from "./answer-averages";

const HOUR_MS = 3_600_000;
/** Older than this: measured again, the page still shows what it has. */
const FRESH_MS = 6 * HOUR_MS;
/** Older than this: no figure at all rather than an outdated one. */
const MAX_AGE_MS = 24 * HOUR_MS;
/** A failed read is not repeated for every visitor. */
const RETRY_MS = 60_000;
/** The first visitor after a start waits this long, then sees no figure. */
const WAIT_MS = 2500;

/** One measurement for everyone, taken again in the background. */
export function createAnswerAverageReader(
  measure: () => Promise<AnswerAverages>,
  waitMs = WAIT_MS,
): (logger: EndpointLogger) => Promise<AnswerAverages | null> {
  let last: { at: number; averages: AnswerAverages } | null = null;
  let failedAt = Number.NEGATIVE_INFINITY;
  let running: Promise<void> | null = null;

  const refresh = async (logger: EndpointLogger): Promise<void> => {
    try {
      last = { averages: await measure(), at: Date.now() };
    } catch (error) {
      failedAt = Date.now();
      logger.error("Could not measure what answers cost", parseError(error));
    } finally {
      running = null;
    }
  };
  const current = (maxAge: number): AnswerAverages | null =>
    last !== null && Date.now() - last.at <= maxAge ? last.averages : null;

  return async (logger) => {
    const fresh = current(FRESH_MS);
    if (fresh) {
      return fresh;
    }
    if (!running && Date.now() - failedAt > RETRY_MS) {
      running = refresh(logger);
    }
    if (running && !current(MAX_AGE_MS)) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      await Promise.race([
        running,
        new Promise<void>((resolve) => {
          timer = setTimeout(resolve, waitMs);
        }),
      ]);
      clearTimeout(timer);
    }
    return current(MAX_AGE_MS);
  };
}
