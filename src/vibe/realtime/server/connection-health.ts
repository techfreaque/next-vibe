/**
 * What only the hub knows about the pages' connections, as hourly counts: how
 * many were opened (a number of lost ones means nothing without it), and how
 * many were cut together.
 *
 * Our servers end a connection with a close frame. Without one it was cut on
 * the way, which a page reads as the visitor's line. Lines of different
 * visitors do not break in the same second: then it was our edge or the link
 * between our servers.
 */

import "server-only";

import { OperationalOutcome } from "../../logger/operational-outcomes";
import type { EndpointLogger } from "../../logger/types";
import type { WsConnectionDataWithProxy } from "./realtime-peer";

const TOGETHER_MS = 1_000;
const TOGETHER_VISITORS = 5;

export interface ConnectionHealth {
  opened: (data: WsConnectionDataWithProxy) => void;
  cut: (data: WsConnectionDataWithProxy, now: number) => void;
  /** Writes the counts since the last call. */
  flush: () => void;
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
): ConnectionHealth {
  let openedCount = 0;
  let cutTogether = 0;
  let recentCuts: { at: number; visitor: string; counted: boolean }[] = [];
  return {
    opened: (data): void => {
      openedCount += isPage(data) ? 1 : 0;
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
    flush: (): void => {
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
