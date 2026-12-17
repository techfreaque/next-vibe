import type { IncomingMessage, ServerResponse } from "node:http";

import { readEdgeRequestId } from "../../../realtime/core/proxy-timing";

interface RendererRequest {
  surface: string;
  startedAt: number;
  requestId: string | null;
  endedAt?: number;
}

interface RendererRequests {
  active: Set<RendererRequest>;
  recent: RendererRequest[];
}

declare global {
  var __vibeRendererRequests: RendererRequests | undefined;
}

const MAX_ACTIVE = 64;
const MAX_RECENT = 32;
const MAX_SAMPLES = 4;

function requestSurface(url: string | undefined): string {
  const path = url?.split("?", 1)[0] ?? "";
  if (path.startsWith("/api/")) {
    return "api";
  }
  if (path.startsWith("/_next/")) {
    return "next-asset";
  }
  const localized = path.replace(/^\/[a-z]{2}-[A-Z]+(?=\/|$)/, "");
  const studio =
    /^\/create\/(image|video|music|sound|speech|transcribe)\/?$/.exec(
      localized,
    );
  if (studio) {
    return `create/${studio[1]}`;
  }
  if (localized.startsWith("/models/")) {
    return localized.startsWith("/models/compare")
      ? "models/compare"
      : "models/detail";
  }
  const section = /^\/(create|models|story|threads|help)(?:\/|$)/.exec(
    localized,
  );
  return (
    section?.[1] ?? (localized === "" || localized === "/" ? "index" : "other")
  );
}

/** Before Next loads a route, retain only the surface and validated edge ID. */
export function trackRendererRequest(
  request: IncomingMessage,
  response: ServerResponse,
): void {
  const state = (globalThis.__vibeRendererRequests ??= {
    active: new Set(),
    recent: [],
  });
  if (state.active.size >= MAX_ACTIVE) {
    return;
  }
  const header = request.headers["x-vibe-edge-request-id"];
  const entry: RendererRequest = {
    surface: requestSurface(request.url),
    startedAt: Date.now(),
    requestId: readEdgeRequestId(
      typeof header === "string" ? header : undefined,
    ),
  };
  state.active.add(entry);
  const finish = (): void => {
    response.off("finish", finish);
    response.off("close", finish);
    state.active.delete(entry);
    entry.endedAt = Date.now();
    state.recent.push(entry);
    if (state.recent.length > MAX_RECENT) {
      state.recent.shift();
    }
  };
  response.once("finish", finish);
  response.once("close", finish);
}

/** Include responses that finished before the delayed stall timer could run. */
export function rendererRequestsDuring(
  startedAt: number,
  endedAt: number,
): string {
  const state = globalThis.__vibeRendererRequests;
  if (!state) {
    return "";
  }
  return [...state.active, ...state.recent]
    .filter(
      (entry) =>
        entry.startedAt <= endedAt &&
        (entry.endedAt === undefined || entry.endedAt >= startedAt),
    )
    .toSorted((left, right) => left.startedAt - right.startedAt)
    .slice(0, MAX_SAMPLES)
    .map(
      (entry) =>
        `${entry.surface}${entry.requestId ? ` requestId=${entry.requestId}` : ""}`,
    )
    .join(", ");
}
