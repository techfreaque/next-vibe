/**
 * Admission for anonymous page renders in the Bun proxy.
 *
 * The Next.js renderer is one JavaScript thread. 2026-12-08 06:19-06:22 a
 * distributed Chrome-posing scraper (Tencent/Alibaba cloud ranges, ~800 /24s,
 * 1,473 new guest leads in 4 minutes) held 362 page renders open at once on
 * one node. Every render waited for the 7-connection guest-lead pool (147
 * waiters), the renderer's own health probe queued behind them, and the node
 * answered real visitors with 503s for minutes.
 *
 * Anonymous page renders (no session cookie) are therefore capped per client
 * network and in total. A request over either cap is answered at once with
 * the proxy's auto-retrying 503 page: it costs no render, no lead and no
 * database connection. Signed-in users, API calls, assets and internal probes
 * are never capped. The caps sit far above normal traffic (single digits of
 * concurrent anonymous renders per node), so a visitor only meets the retry
 * page while a burst is running.
 */

import { AUTH_TOKEN_COOKIE_NAME, LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { OperationalOutcome } from "../../logger/operational-outcomes";
import { sanitizeRoutePath } from "../../logger/request-diagnostics";
import type { EndpointLogger } from "../../logger/types";

/** Concurrent anonymous renders one IPv4 /16 or IPv6 /48 may hold. */
export const ANONYMOUS_RENDERS_PER_NETWORK = 8;
/** Concurrent anonymous renders the node holds in total. */
export const ANONYMOUS_RENDERS_TOTAL = 48;
/** Seconds the shed response asks the client to wait. */
export const ANONYMOUS_RENDER_RETRY_AFTER_S = 5;

const SHED_REPORT_BATCH_MS = 1000;

export interface AnonymousRenderSlot {
  /** Set once the slot belongs to a streaming upstream body. */
  bodyBound: boolean;
  release: () => void;
}

export type AnonymousRenderAdmission =
  | { admitted: true; slot: AnonymousRenderSlot }
  | {
      admitted: false;
      scope: "network" | "total";
      network: string;
      networkInFlight: number;
      totalInFlight: number;
    };

const networkInFlight = new Map<string, number>();
let totalInFlight = 0;

function expandIpv6(address: string): string[] | undefined {
  const [head = "", tail, extra] = address.split("::");
  if (extra !== undefined) {
    return undefined;
  }
  const headGroups = head === "" ? [] : head.split(":");
  const tailGroups = tail === undefined || tail === "" ? [] : tail.split(":");
  const missing = 8 - headGroups.length - tailGroups.length;
  if (tail === undefined ? missing !== 0 : missing < 1) {
    return undefined;
  }
  const groups = [
    ...headGroups,
    ...Array.from({ length: tail === undefined ? 0 : missing }, () => "0"),
    ...tailGroups,
  ];
  return groups.every((group) => /^[0-9a-f]{1,4}$/i.test(group))
    ? groups.map((group) => group.toLowerCase().replace(/^0+(?=.)/, ""))
    : undefined;
}

/** IPv4 /16 or IPv6 /48 of an address, undefined when it is not an IP. */
export function clientNetworkKey(ip: string): string | undefined {
  const address = ip.trim().replace(/^\[|\]$/g, "");
  const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(address)?.[1];
  const v4 = mapped ?? address;
  const octets = /^(\d{1,3})\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/.exec(v4);
  if (octets) {
    const [, a = "", b = ""] = octets;
    return Number(a) <= 255 && Number(b) <= 255
      ? `${a}.${b}.0.0/16`
      : undefined;
  }
  const groups = expandIpv6(address.split("%")[0] ?? "");
  return groups ? `${groups.slice(0, 3).join(":")}::/48` : undefined;
}

function hasCookie(cookieHeader: string | null, name: string): boolean {
  return (
    cookieHeader?.split(";").some((pair) => {
      const trimmed = pair.trimStart();
      return trimmed.startsWith(`${name}=`) && trimmed.length > name.length + 1;
    }) ?? false
  );
}

/**
 * A request from one of our own pages: the browser sends same-origin fetch
 * metadata and the guest lead cookie our first response set. Router
 * prefetches of every visible link arrive this way, several at once (prod
 * 2026-12-08 09:01: a real Chrome loading the story pages on three edges
 * from one address had its prefetches of /story/framework, /story/self-host,
 * /story/earn ... shed by the network cap). The 06:20 scraper sent neither
 * fetch metadata nor cookies. Such requests still count toward the node cap.
 */
function isInAppRequest(headers: Headers): boolean {
  return (
    headers.get("sec-fetch-site") === "same-origin" &&
    hasCookie(headers.get("cookie"), LEAD_ID_COOKIE_NAME)
  );
}

/**
 * Admit an anonymous page render, refuse it, or return undefined when the
 * request is not subject to admission (signed in, or no edge-forwarded
 * client address, i.e. an internal probe).
 */
export function admitAnonymousRender(
  headers: Headers,
): AnonymousRenderAdmission | undefined {
  if (hasCookie(headers.get("cookie"), AUTH_TOKEN_COOKIE_NAME)) {
    return undefined;
  }
  const clientIp = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const network = clientIp ? clientNetworkKey(clientIp) : undefined;
  if (!network) {
    return undefined;
  }
  const countsForNetwork = !isInAppRequest(headers);
  const inNetwork = networkInFlight.get(network) ?? 0;
  const networkFull =
    countsForNetwork && inNetwork >= ANONYMOUS_RENDERS_PER_NETWORK;
  if (networkFull || totalInFlight >= ANONYMOUS_RENDERS_TOTAL) {
    return {
      admitted: false,
      scope: networkFull ? "network" : "total",
      network,
      networkInFlight: inNetwork,
      totalInFlight,
    };
  }
  if (countsForNetwork) {
    networkInFlight.set(network, inNetwork + 1);
  }
  totalInFlight++;
  let released = false;
  const slot: AnonymousRenderSlot = {
    bodyBound: false,
    release: (): void => {
      if (released) {
        return;
      }
      released = true;
      totalInFlight--;
      if (!countsForNetwork) {
        return;
      }
      const remaining = (networkInFlight.get(network) ?? 1) - 1;
      if (remaining > 0) {
        networkInFlight.set(network, remaining);
      } else {
        networkInFlight.delete(network);
      }
    },
  };
  return { admitted: true, slot };
}

export function anonymousRendersInFlight(): number {
  return totalInFlight;
}

interface ShedBatch {
  count: number;
  byScope: Record<"network" | "total", number>;
  networks: Map<string, number>;
  paths: Map<string, number>;
  maxTotalInFlight: number;
}

let shedBatch: ShedBatch | undefined;

function topEntries(counts: Map<string, number>, limit: number): string {
  return [...counts]
    .toSorted((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([key, count]) => `${key} x${String(count)}`)
    .join(", ");
}

/**
 * Count one shed render. Sheds within a second land as one counted outcome
 * line (a burst sheds hundreds per second; one log line each would be noise).
 */
export function recordAnonymousRenderShed(
  refusal: Extract<AnonymousRenderAdmission, { admitted: false }>,
  pathname: string,
  logger: EndpointLogger,
): void {
  if (!shedBatch) {
    const batch: ShedBatch = {
      count: 0,
      byScope: { network: 0, total: 0 },
      networks: new Map(),
      paths: new Map(),
      maxTotalInFlight: 0,
    };
    shedBatch = batch;
    setTimeout(() => {
      shedBatch = undefined;
      logger.info(OperationalOutcome.ANONYMOUS_RENDER_SHED, {
        outcomeCount: batch.count,
        networkCapShed: batch.byScope.network,
        totalCapShed: batch.byScope.total,
        maxTotalInFlight: batch.maxTotalInFlight,
        perNetworkLimit: ANONYMOUS_RENDERS_PER_NETWORK,
        totalLimit: ANONYMOUS_RENDERS_TOTAL,
        topNetworks: topEntries(batch.networks, 5),
        topPaths: topEntries(batch.paths, 5),
      });
    }, SHED_REPORT_BATCH_MS);
  }
  shedBatch.count++;
  shedBatch.byScope[refusal.scope]++;
  shedBatch.maxTotalInFlight = Math.max(
    shedBatch.maxTotalInFlight,
    refusal.totalInFlight,
  );
  shedBatch.networks.set(
    refusal.network,
    (shedBatch.networks.get(refusal.network) ?? 0) + 1,
  );
  const route = sanitizeRoutePath(pathname);
  shedBatch.paths.set(route, (shedBatch.paths.get(route) ?? 0) + 1);
}
