/**
 * Where the time of one fetch-url call went, for the AI turn's
 * "Slow turn phase" warning. The tool result the model sees stays unchanged;
 * the turn timing reads this by the AI SDK tool call id once the step ends.
 */
import type { DirectLaneEvidence } from "./direct-fetch";
import type { FetchLaneMemory, ScrapeAttempt } from "./scraper/types";

export interface FetchUrlTurnTiming {
  winningLane?: "browser" | "request" | "direct" | "scrapingbee";
  localFile?: {
    operation: "cortex-read" | "storage-read" | "storage-copy";
    lookupMs: number;
  };
  /** Remembered lane decision that shaped the lane order of this fetch. */
  laneMemory: FetchLaneMemory;
  /** Whole fetch measured in our process. */
  fetchMs: number;
  /** Our own work: cache lookup, HTML conversion and content selection. */
  ownMs: number;
  /** Waiting before the scraper lane that determined the final timing started. */
  waitBeforeWinningLaneMs: number;
  /** Processing time the scraping supplier reported for that call. */
  supplierMs?: number;
  /** The fetch already recorded its terminal Scrappey deadline. */
  scrappeyDeadlineRecorded?: boolean;
  /** That call's round trip beyond the supplier's own processing time. */
  supplierTransitMs?: number;
  /** Anti-bot vendor the supplier detected in front of the target. */
  supplierAntibotProvider?: string;
  /** The site answered with this refusal status instead of the page. */
  siteRefusalStatus?: number;
  /** Our server's direct fetch of the site after both scraper lanes failed. */
  directLaneMs?: number;
  directLane?: Pick<
    DirectLaneEvidence,
    | "outcome"
    | "phase"
    | "deadlineMs"
    | "status"
    | "robotsStatus"
    | "robotsRequestsStarted"
    | "robotsHeadersReceived"
    | "robotsLastRequestMs"
  >;
  /** Time spent in the optional render provider. */
  scrapingBeeMs?: number;
  /** The lane that did not deliver the page, if one ran. */
  otherLane?: {
    mode: "browser" | "request";
    outcome: "failed" | "cancelled";
    proxyErrorCode?: string;
    unsolvedChallenge?: boolean;
    /**
     * Why a failed lane failed, when it carried no supplier error code (prod
     * 12-19 08:56 WRymB-Jor8P6Wzxp: the request lane "failed" with nothing
     * else, the browser lane sat to its 50 s deadline, and the same URL
     * answered in request mode 3.2 s later).
     */
    elapsedMs?: number;
    failureStage?: ScrapeAttempt["failureStage"];
    upstreamStatus?: number;
    targetStatusCode?: number;
    proxyPageIssues?: string[];
    transportCode?: string;
    solutionVerified?: boolean;
    antibotProvider?: string;
  };
}

const MAX_ENTRIES = 256;
const timings = new Map<string, FetchUrlTurnTiming>();

export function recordFetchUrlTurnTiming(
  toolCallId: string,
  timing: FetchUrlTurnTiming,
): void {
  timings.delete(toolCallId);
  timings.set(toolCallId, timing);
  // Fast calls are never read by a slow-turn warning: keep only recent ones.
  if (timings.size > MAX_ENTRIES) {
    const oldest = timings.keys().next().value;
    if (oldest !== undefined) {
      timings.delete(oldest);
    }
  }
}

export function takeFetchUrlTurnTiming(
  toolCallId: string,
): FetchUrlTurnTiming | undefined {
  const timing = timings.get(toolCallId);
  timings.delete(toolCallId);
  return timing;
}

/** Our own file paths never start an external fetch lane. */
export function recordFetchLocalFileTiming(
  toolCallId: string | undefined,
  startedAt: number,
  localFile: NonNullable<FetchUrlTurnTiming["localFile"]>,
): void {
  if (!toolCallId) {
    return;
  }
  const fetchMs = Date.now() - startedAt;
  recordFetchUrlTurnTiming(toolCallId, {
    localFile,
    fetchMs,
    ownMs: fetchMs,
    laneMemory: "none",
    waitBeforeWinningLaneMs: 0,
  });
}

/**
 * Record whose time one fetch-url call spent: scraper supplier, our direct
 * fetch of the site, or our own work. Every lane path of the tool (page
 * fetch and save-as-file download) records through here, so a slow turn
 * always names the vendor (prod yNvMBgKb 12-15: a 73 s incognito saveTo
 * download carried no lanes and read as our own slow tool execution).
 * If the scraper never served a response, its span runs through its last
 * completion; direct site time stays separate.
 */
export function recordFetchLaneTiming(params: {
  toolCallId: string | undefined;
  /** Date.now() when the tool call started. */
  startedAt: number;
  /** Every scraper lane that ran. */
  phases: readonly ScrapeAttempt[];
  /** The lane whose timing decided the outcome. */
  lane: ScrapeAttempt | undefined;
  winningLane: FetchUrlTurnTiming["winningLane"];
  laneMemory: FetchLaneMemory | undefined;
  cacheLookupMs: number;
  directLane: DirectLaneEvidence | undefined;
  scrapingBeeMs?: number;
  siteRefusalStatus?: number;
  scrappeyDeadlineRecorded?: boolean;
}): void {
  const {
    toolCallId,
    startedAt,
    phases,
    lane,
    winningLane,
    laneMemory,
    cacheLookupMs,
    directLane,
    scrapingBeeMs = 0,
    siteRefusalStatus,
    scrappeyDeadlineRecorded,
  } = params;
  if (!toolCallId) {
    return;
  }
  const fetchMs = Date.now() - startedAt;
  const directLaneMs = directLane?.elapsedMs;
  const directLaneTiming = directLane && {
    outcome: directLane.outcome,
    phase: directLane.phase,
    deadlineMs: directLane.deadlineMs,
    status: directLane.status,
    robotsStatus: directLane.robotsStatus,
    robotsRequestsStarted: directLane.robotsRequestsStarted,
    robotsHeadersReceived: directLane.robotsHeadersReceived,
    robotsLastRequestMs: directLane.robotsLastRequestMs,
  };
  if (!lane) {
    // No scraper lane ran (cache, validation, direct lane only): still record
    // the fetch time, so a slow fetch-url turn shows whether the time was
    // inside the fetch or around it (prod ppUNMVzo 12-15 02:29: a 25.9 s
    // fetch-url step carried no lanes at all).
    recordFetchUrlTurnTiming(toolCallId, {
      winningLane,
      laneMemory: laneMemory ?? "none",
      fetchMs,
      ownMs: Math.max(0, fetchMs - (directLaneMs ?? 0) - scrapingBeeMs),
      waitBeforeWinningLaneMs: 0,
      siteRefusalStatus,
      directLaneMs,
      directLane: directLaneTiming,
      scrapingBeeMs,
    });
    return;
  }
  const laneStartMs = Math.max(0, Date.parse(lane.startedAt) - startedAt);
  const scraperStartMs = phases.reduce(
    (earliest, attempt) =>
      Math.min(
        earliest,
        Math.max(0, Date.parse(attempt.startedAt) - startedAt),
      ),
    laneStartMs,
  );
  const scraperEndMs = phases.reduce(
    (latest, attempt) =>
      Math.max(
        latest,
        Math.max(0, Date.parse(attempt.startedAt) - startedAt) +
          attempt.elapsedMs,
      ),
    laneStartMs + lane.elapsedMs,
  );
  const scraperSpanMs = Math.max(0, scraperEndMs - scraperStartMs);
  const loser = phases.find((attempt) => attempt !== lane);
  recordFetchUrlTurnTiming(toolCallId, {
    winningLane,
    laneMemory: laneMemory ?? "none",
    fetchMs,
    ownMs: Math.max(
      0,
      fetchMs - scraperSpanMs - (directLaneMs ?? 0) - scrapingBeeMs,
    ),
    waitBeforeWinningLaneMs: Math.max(0, laneStartMs - cacheLookupMs),
    supplierMs: lane.proxyReportedElapsedMs,
    supplierTransitMs:
      lane.proxyReportedElapsedMs === undefined
        ? undefined
        : Math.max(0, lane.elapsedMs - lane.proxyReportedElapsedMs),
    supplierAntibotProvider: lane.supplierAntibotProvider,
    ...(scrappeyDeadlineRecorded && { scrappeyDeadlineRecorded }),
    siteRefusalStatus,
    directLaneMs,
    directLane: directLaneTiming,
    scrapingBeeMs,
    otherLane: loser && {
      mode: loser.mode,
      outcome: loser.cancelledByHedge ? "cancelled" : "failed",
      proxyErrorCode: loser.proxyErrorCode,
      unsolvedChallenge:
        loser.providerStepEvidence?.supplierError?.reportsUnsolvedChallenge,
      ...(!loser.cancelledByHedge && {
        elapsedMs: loser.elapsedMs,
        failureStage: loser.failureStage,
        upstreamStatus: loser.upstreamStatus,
        targetStatusCode: loser.targetStatusCode,
        proxyPageIssues: loser.proxyPageIssues,
        transportCode: loser.transportCode,
        solutionVerified: loser.solutionVerified,
        antibotProvider: loser.supplierAntibotProvider,
      }),
    },
  });
}
