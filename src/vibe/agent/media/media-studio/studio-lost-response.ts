/**
 * Proof that a Studio run whose HTTP response the browser lost was started.
 *
 * Video and music runs keep the POST open for minutes. iOS Safari drops it
 * when the user switches apps ("Load failed", prod a_YdKZQAtIFQSIjI
 * 2026-12-18: video POST hidden 26 s in, failed 129 s in; the server had the
 * full body, the run went on and saved its Studio row). The run stores the
 * call's x-request-id (studio_generations.client_request_id), so the page
 * asks for that row once it is visible and online again: found = the run is
 * the user's result (the history shows it), not a failed generation.
 */

import historyDefinitions from "next-vibe/agent/media/media-studio/history/definition";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { waitForInterruptedWriteRetry } from "next-vibe/unified-ui/hooks/request-retry";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

export async function confirmStudioRunStarted({
  requestId,
  user,
  logger,
  locale,
  fetchRun = (id): ReturnType<typeof fetchStudioRun> =>
    fetchStudioRun(id, user, logger, locale),
  waitUntilReachable = (): Promise<boolean> =>
    waitForInterruptedWriteRetry(
      Date.now(),
      undefined,
      new AbortController().signal,
    ),
}: {
  requestId: string;
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  fetchRun?: (requestId: string) => Promise<boolean | undefined>;
  waitUntilReachable?: () => Promise<boolean>;
}): Promise<boolean> {
  // A hidden or offline page cannot read the row yet; the loss is decided
  // when it is back (a page that unloads first keeps the failure report).
  if (!(await waitUntilReachable())) {
    return false;
  }
  return (await fetchRun(requestId)) === true;
}

/** True when the run exists, false when not, undefined when the read failed. */
async function fetchStudioRun(
  requestId: string,
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<boolean | undefined> {
  const response = await apiClient.fetch(
    historyDefinitions.GET,
    logger,
    user,
    { requestId, paginationInfo: { page: 1, limit: 1 } },
    undefined,
    locale,
    { asksAboutLostWrite: true },
  );
  if (!response.success) {
    return undefined;
  }
  return response.data.items.length > 0;
}
