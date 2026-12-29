import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import type { FetchUrlContentT } from "../i18n";
import type { ScrapeAttempt } from "../scraper/types";
import type { FetchUrlTurnTiming } from "../turn-timing-evidence";

/** An attempt as a plain object type: the logger takes no interface. */
export type LoggedAttempt = { [K in keyof ScrapeAttempt]: ScrapeAttempt[K] };

/** Everything the two reports need to know about one finished fetch. */
export interface FetchRun {
  url: string;
  startedAt: number;
  phases: LoggedAttempt[];
  targetHost: string | null;
  requestedPathTag: string | undefined;
  requestedUrlTag: string | undefined;
  toolCallTag: string | undefined;
  scrapeCallerContext: {
    hasAssistantTurn: boolean;
    hasToolMessage: boolean;
    assistantTurnTag: string | null;
    toolMessageTag: string | null;
    headless: boolean;
    relayReceiver: boolean;
    subAgent: boolean;
  };
  lastCompletedLane: LoggedAttempt | undefined;
  recordLaneTiming: (
    lane: ScrapeAttempt | undefined,
    winningLane: FetchUrlTurnTiming["winningLane"],
    siteRefusalStatus?: number,
    scrappeyDeadlineRecorded?: boolean,
  ) => void;
  logger: EndpointLogger;
  t: FetchUrlContentT;
}
