/**
 * What only the hub knows about the pages' connections, as hourly counts: how
 * many were opened (a number of lost ones means nothing without it), and how
 * many were cut together.
 *
 * Our servers end a connection with a close frame. Without one it was cut on
 * the way, which a page reads as the visitor's line. Lines of different
 * visitors do not break in the same second: then it was our edge or the link
 * between our servers.
 *
 * Besides these outcomes it counts, per browser, moment and build, which
 * connections and requests of pages arrived and how the connections ended
 * (`line-counts.ts`; `spec.md`, "Line counts").
 */

import "server-only";

import { LINE_TALLY_HEADER, readLineHeader } from "../../logger/line-names";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import { PAGE_BUILD_HEADER_NAME } from "../../logger/page-build-header";
import type { EndpointLogger } from "../../logger/types";
import { createLineCounts, type LineCountsWriter } from "./line-counts";
import type { WsConnectionDataWithProxy } from "./realtime-peer";

const TOGETHER_MS = 1_000;
const TOGETHER_VISITORS = 5;
const EARLY_END_MS = 60_000;

export type LineTransport = "websocket" | "event-stream" | "long-poll";

/** How the hub saw a page's connection end. Everything else is "other". */
const ENDS = new Map([
  [1000, "left"],
  [1001, "left"],
  [1005, "left"],
  [1006, "cut"],
  [1012, "moved"],
  [4001, "identity"],
  [4002, "silent"],
  [4003, "given-up"],
  [4004, "silent"],
]);

export interface ConnectionHealth {
  opened: (data: WsConnectionDataWithProxy, transport: LineTransport) => void;
  /** The page's first subscribe: an attempt that lost a race never sends one. */
  used: (data: WsConnectionDataWithProxy) => void;
  closed: (data: WsConnectionDataWithProxy, code: number, now: number) => void;
  /** A request of a page reached this hub. */
  request: (headers: Headers) => void;
  cut: (data: WsConnectionDataWithProxy, now: number) => void;
  /** Writes the counts since the last call. */
  flush: (atOnce?: boolean) => void;
}

function isPage(data: WsConnectionDataWithProxy): boolean {
  return (
    data.browserHandshake === true &&
    data.selfHub !== true &&
    data.connectorInstanceId === undefined
  );
}

export function createConnectionHealth(
  logger: EndpointLogger,
  write?: LineCountsWriter,
): ConnectionHealth {
  const lines = createLineCounts(logger, write);
  const unused = new WeakMap<WsConnectionDataWithProxy, LineTransport>();
  const inUse = new WeakMap<WsConnectionDataWithProxy, string>();
  const countLine = (data: WsConnectionDataWithProxy, what: string): void => {
    lines.add(
      {
        userAgent: data.userAgent ?? null,
        build: data.upgradeEvidence?.documentBuildId ?? null,
      },
      what,
    );
  };
  let openedCount = 0;
  let cutTogether = 0;
  let recentCuts: { at: number; visitor: string; counted: boolean }[] = [];
  return {
    opened: (data, transport): void => {
      if (isPage(data)) {
        openedCount += 1;
        unused.set(data, transport);
      }
    },
    used: (data): void => {
      const transport = unused.get(data);
      if (transport === undefined) {
        return;
      }
      unused.delete(data);
      // A page from before this count does not say its moment.
      const line = `${transport}.${data.lineMoment ?? "unsaid"}`;
      inUse.set(data, line);
      countLine(data, `${line}.opened`);
    },
    closed: (data, code, now): void => {
      const line = inUse.get(data);
      if (line === undefined) {
        return;
      }
      inUse.delete(data);
      const early = now - data.connectedAt < EARLY_END_MS ? "-early" : "";
      countLine(data, `${line}.${ENDS.get(code) ?? "other"}${early}`);
    },
    request: (headers): void => {
      const report = readLineHeader(headers.get(LINE_TALLY_HEADER));
      if (report === null) {
        return;
      }
      const page = {
        userAgent: headers.get("user-agent"),
        build: headers.get(PAGE_BUILD_HEADER_NAME),
      };
      lines.add(page, `${report.send}.${report.moment}.arrived`);
      for (const { key, count } of report.losses) {
        lines.add(page, key, count);
      }
    },
    cut: (data, now): void => {
      if (!isPage(data)) {
        return;
      }
      const visitor = data.securityIp ?? data.requestId ?? "unnamed";
      recentCuts = recentCuts.filter(({ at }) => now - at <= TOGETHER_MS);
      recentCuts.push({ at: now, visitor, counted: false });
      if (
        new Set(recentCuts.map((cut) => cut.visitor)).size < TOGETHER_VISITORS
      ) {
        return;
      }
      for (const cut of recentCuts) {
        cutTogether += cut.counted ? 0 : 1;
        cut.counted = true;
      }
    },
    flush: (atOnce): void => {
      lines.flush(atOnce);
      if (openedCount > 0) {
        logger.info(OperationalOutcome.WS_OPENED, {
          outcomeCount: openedCount,
        });
        openedCount = 0;
      }
      if (cutTogether > 0) {
        logger.info(OperationalOutcome.WS_CUT_TOGETHER, {
          outcomeCount: cutTogether,
        });
        cutTogether = 0;
      }
    },
  };
}
