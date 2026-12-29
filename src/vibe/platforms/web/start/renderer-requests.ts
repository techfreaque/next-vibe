import type { IncomingMessage, ServerResponse } from "node:http";

import { isCreateKind } from "../../../agent/media/media-studio/create-kinds";
import { readEdgeRequestId } from "../../../realtime/core/proxy-timing";

interface RendererRequest {
  surface: string;
  startedAt: number;
  requestId: string | null;
  requestContentLength?: number;
  responseContentLength?: number;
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
  const [, page, kind, extra] = localized.replace(/\/+$/, "").split("/");
  if (
    page === "media-studio" &&
    kind &&
    extra === undefined &&
    isCreateKind(kind)
  ) {
    return `media-studio/${kind}`;
  }
  if (localized.startsWith("/models/")) {
    return localized.startsWith("/models/compare")
      ? "models/compare"
      : "models/detail";
  }
  const section = /^\/(media-studio|models|story|threads|help)(?:\/|$)/.exec(
    localized,
  );
  return (
    section?.[1] ?? (localized === "" || localized === "/" ? "index" : "other")
  );
}

function declaredBytes(
  value: string | number | readonly string[] | undefined,
): number | undefined {
  const bytes =
    typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
  if (typeof bytes !== "number") {
    return undefined;
  }
  return Number.isSafeInteger(bytes) && bytes > 0 ? bytes : undefined;
}

/** Record ingress before Next loads the route, without reading either body. */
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
    requestContentLength: declaredBytes(request.headers["content-length"]),
  };
  state.active.add(entry);
  const finish = (): void => {
    response.off("finish", finish);
    response.off("close", finish);
    state.active.delete(entry);
    entry.endedAt = Date.now();
    entry.responseContentLength = declaredBytes(
      response.getHeader("content-length"),
    );
    state.recent.push(entry);
    if (state.recent.length > MAX_RECENT) {
      state.recent.shift();
    }
  };
  response.once("finish", finish);
  response.once("close", finish);
}

function largestDeclaredBody(entry: RendererRequest): number {
  return Math.max(
    entry.requestContentLength ?? 0,
    entry.responseContentLength ?? 0,
  );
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
    .toSorted(
      (left, right) =>
        largestDeclaredBody(right) - largestDeclaredBody(left) ||
        left.startedAt - right.startedAt,
    )
    .slice(0, MAX_SAMPLES)
    .map((entry) => {
      const {
        surface,
        requestId,
        requestContentLength,
        responseContentLength,
      } = entry;
      const fields = [surface];
      if (requestId) {
        fields.push(`requestId=${requestId}`);
      }
      if (requestContentLength !== undefined) {
        fields.push(`requestContentLength=${requestContentLength}`);
      }
      if (responseContentLength !== undefined) {
        fields.push(`responseContentLength=${responseContentLength}`);
      }
      return fields.join(" ");
    })
    .join(", ");
}
