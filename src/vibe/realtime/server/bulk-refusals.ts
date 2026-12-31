/**
 * One error per caller who is refused in bulk. A scan leaves thousands of
 * 4xx answers in many groups; this row names the caller within minutes.
 * Only refusals count here. A 5xx is our fault and keeps its own error row,
 * whoever caused it.
 */

import { matchedRoute } from "../../core/site/matched-route";
import {
  forwardedHttpClientIp,
  normalizeClientIp,
} from "../../logger/http-client-address";
import { userAgentFamily } from "../../logger/request-diagnostics";
import type { EndpointLogger } from "../../logger/types";

export const BULK_REFUSALS_MESSAGE = "[Proxy] One caller is refused in bulk";
export const BULK_REFUSAL_LIMIT = 200;
export const BULK_REFUSAL_WINDOW_MS = 5 * 60_000;
/** Bound on tracked callers: the oldest leaves first. */
const MAX_CALLERS = 5000;
/** The visitor closed the connection: nobody refused anything. */
const CLIENT_CLOSED = 499;

interface CallerWindow {
  startedAt: number;
  refused: number;
  answered: number;
  withSession: number;
  withApiKey: number;
  leadIds: Set<string>;
  statuses: Map<string, number>;
  routes: Map<string, number>;
  /** Refusals of the window before, when that one reached the limit. */
  previousRefused: number | null;
}

const callers = new Map<string, CallerWindow>();

function count(counts: Map<string, number>, key: string): void {
  counts.set(key, (counts.get(key) ?? 0) + 1);
}

function summary(counts: ReadonlyMap<string, number>): string {
  return [...counts]
    .toSorted(([, a], [, b]) => b - a)
    .slice(0, 6)
    .map(([key, amount]) => `${key} x${String(amount)}`)
    .join(", ");
}

function cookieValue(headers: Headers, name: string): string | undefined {
  return headers
    .get("cookie")
    ?.split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}

/** Count one answer of the proxy for its caller. */
export function noteAnswer(params: {
  req: Request;
  pathname: string;
  status: number;
  peerAddress: string | undefined;
  /** Names of the cookies that carry a session and a visitor. */
  cookies: { session: string; lead: string };
  logger: EndpointLogger;
  now?: number;
}): void {
  const { req, pathname, status, cookies, logger, now = Date.now() } = params;
  const address =
    forwardedHttpClientIp(req.headers) ?? normalizeClientIp(params.peerAddress);
  const refused = status >= 400 && status < 500 && status !== CLIENT_CLOSED;
  if (address === null || (!refused && !callers.has(address))) {
    return;
  }
  let caller = callers.get(address);
  if (!caller || now - caller.startedAt >= BULK_REFUSAL_WINDOW_MS) {
    const previousRefused =
      caller && caller.refused >= BULK_REFUSAL_LIMIT ? caller.refused : null;
    callers.delete(address);
    if (!refused) {
      return;
    }
    const oldest = callers.keys().next();
    if (callers.size >= MAX_CALLERS && !oldest.done) {
      callers.delete(oldest.value);
    }
    caller = {
      startedAt: now,
      refused: 0,
      answered: 0,
      withSession: 0,
      withApiKey: 0,
      leadIds: new Set(),
      statuses: new Map(),
      routes: new Map(),
      previousRefused,
    };
    callers.set(address, caller);
  }
  if (cookieValue(req.headers, cookies.session)) {
    caller.withSession++;
  }
  if (req.headers.has("x-api-key") || req.headers.has("authorization")) {
    caller.withApiKey++;
  }
  const leadId = cookieValue(req.headers, cookies.lead);
  if (leadId && caller.leadIds.size < 20) {
    caller.leadIds.add(leadId);
  }
  if (!refused) {
    caller.answered++;
    return;
  }
  caller.refused++;
  // Past the limit the row is written: matching more routes tells nothing new.
  if (caller.refused > BULK_REFUSAL_LIMIT) {
    return;
  }
  count(caller.statuses, String(status));
  count(caller.routes, matchedRoute(pathname) ?? "no route");
  if (caller.refused < BULK_REFUSAL_LIMIT) {
    return;
  }
  const evidence = {
    address,
    refused: caller.refused,
    answered: caller.answered,
    withinMs: now - caller.startedAt,
    previousWindowRefused: caller.previousRefused,
    statuses: summary(caller.statuses),
    routes: summary(caller.routes),
    // Presence only. Whether they are valid, and what the leads spent, is in
    // the login and credit tables.
    requestsWithSession: caller.withSession,
    requestsWithCredential: caller.withApiKey,
    visitors: caller.leadIds.size,
    leadId: [...caller.leadIds].at(-1) ?? null,
    userAgentFamily: userAgentFamily(req.headers.get("user-agent")),
  };
  logger.error(BULK_REFUSALS_MESSAGE, {
    ...evidence,
    occurrenceEvidence: evidence,
  });
}
