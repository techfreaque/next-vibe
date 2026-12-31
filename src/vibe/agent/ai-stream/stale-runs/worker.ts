import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { allowProcessExit } from "next-vibe/core/utils/allow-process-exit";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CHAT_RUN_SWEEP_MS } from "./constants";
import { type SeenLeases, StaleRunReaperRepository } from "./repository";

export function startStaleRunWorker(
  locale: CountryLanguage,
  logger: EndpointLogger,
  signal?: AbortSignal,
): void {
  let running = false;
  const seen: SeenLeases = new Map();
  const sweep = (): void => {
    if (running || signal?.aborted) {
      return;
    }
    running = true;
    void StaleRunReaperRepository.reapExpiredLeases(locale, logger, seen)
      .catch((error: Error) => {
        logger.error("[StaleRuns] Lease sweep failed", parseError(error));
      })
      .finally(() => {
        running = false;
      });
  };
  if (signal?.aborted) {
    return;
  }
  const timer = setInterval(sweep, CHAT_RUN_SWEEP_MS);
  allowProcessExit(timer);
  signal?.addEventListener("abort", () => clearInterval(timer), { once: true });
  sweep();
}
