/**
 * Why did the data of a page change break off? The browser only says
 * "network error" (prod n9wnnihth2X_ls6R). The reads the router made, how much
 * of each arrived, and whether another page change began meanwhile tell a lost
 * line from an answer that ended early or was replaced.
 */
import { getPageNavigationRequestedAt } from "next-vibe/ui/lib/location";

import {
  describeUrl,
  recentSameOriginTimings,
  resourceEdgeRequestId,
} from "./resource-diagnostics";

/** The query parameter Next puts on every read of page data. */
const PAGE_DATA_PARAM = "_rsc";
const KEPT = 4;

interface NavigationStart {
  /** Counts the page changes of this document, from 1. */
  readonly id: number;
  readonly at: number;
  readonly url: string;
  readonly type: string;
}

let started = 0;
const starts: NavigationStart[] = [];

/** The router begins to change the page. Called before it asks for the data. */
export function recordNavigationStart(
  url: string,
  type: string,
  at = Date.now(),
): void {
  started += 1;
  starts.push({ id: started, at, url, type });
  if (starts.length > KEPT) {
    starts.shift();
  }
}

export function navigationDataEvidence(now: number): {
  navigations: {
    id: number;
    path: string | null;
    type: string;
    startedMsAgo: number;
  }[];
  /** This document was told to leave, which ends its reads. */
  leaveRequestedMsAgo: number | null;
  reads: {
    /** Same page and same router state give the same id. */
    id: string | null;
    path: string | null;
    startedMsAgo: number;
    endedMsAgo: number;
    status: number | null;
    /** Bytes of the answer that arrived. */
    bytes: number;
    edgeRequestId: string | null;
    /** The page change that began while this read was running, if any. */
    navigationStartedMeanwhile: number | null;
  }[];
} {
  const leaveAt = getPageNavigationRequestedAt();
  return {
    navigations: starts.map(({ id, at, url, type }) => ({
      id,
      path: describeUrl(url),
      type,
      startedMsAgo: now - at,
    })),
    leaveRequestedMsAgo: leaveAt === null ? null : now - leaveAt,
    reads: recentSameOriginTimings(PAGE_DATA_PARAM)
      .slice(-KEPT)
      .map((entry) => {
        const startedAt = performance.timeOrigin + entry.startTime;
        const endedAt = performance.timeOrigin + entry.responseEnd;
        return {
          id: new URL(entry.name).searchParams.get(PAGE_DATA_PARAM),
          path: describeUrl(entry.name),
          startedMsAgo: Math.round(now - startedAt),
          endedMsAgo: Math.round(now - endedAt),
          status: entry.responseStatus ?? null,
          bytes: entry.encodedBodySize,
          edgeRequestId: resourceEdgeRequestId(entry),
          navigationStartedMeanwhile:
            starts.find(({ at }) => at > startedAt + 50 && at < endedAt)?.id ??
            null,
        };
      }),
  };
}
