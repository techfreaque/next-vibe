import "server-only";

import type { Experimental_DownloadFunction } from "ai";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { EndpointLogger } from "next-vibe/logger/types";

import { createFixtureFetch } from "../ai-stream/testing/fetch-cache";

export type FixtureDownloadEvidence = {
  disposition: "provider-url" | "request" | "response" | "downloaded";
  status?: number;
  mimeType?: string;
  byteLength?: number;
  container?: "iso-bmff" | "ebml" | "empty" | "unrecognized";
};

function reportedMediaType(value: string | undefined): string | undefined {
  const mimeType = value?.split(";", 1)[0]?.trim().toLowerCase();
  if (!mimeType) {
    return undefined;
  }
  switch (mimeType) {
    case "video/mp4":
    case "video/webm":
    case "video/quicktime":
    case "video/mpeg":
    case "video/x-matroska":
    case "application/octet-stream":
    case "application/json":
    case "text/html":
    case "text/plain":
      return mimeType;
    default:
      return "other";
  }
}

function mediaContainer(data: Uint8Array): FixtureDownloadEvidence["container"] {
  if (data.byteLength === 0) {
    return "empty";
  }
  const header = Buffer.from(
    data.buffer,
    data.byteOffset,
    Math.min(8, data.byteLength),
  );
  if (header.length === 8 && header.toString("latin1", 4, 8) === "ftyp") {
    return "iso-bmff";
  }
  if (header.toString("hex", 0, 4) === "1a45dfa3") {
    return "ebml";
  }
  return "unrecognized";
}

/**
 * AI SDK `experimental_download` bound to the fixture chain.
 *
 * When a prompt carries a media URL the model can't take by reference
 * (e.g. video/mp4 on OpenRouter, an image URL without an extension), the AI
 * SDK downloads it itself with the GLOBAL fetch — a live external call that
 * escapes record/replay. Routing the download through createFixtureFetch keeps
 * it on the same scope/ordinal chain as the model call. URLs the model
 * accepts natively are passed through untouched (null = keep the URL).
 */
export function createFixtureDownload(
  toolExecutionContext: ToolExecutionContext,
  logger: EndpointLogger,
  observe?: (evidence: FixtureDownloadEvidence) => void,
): Experimental_DownloadFunction {
  const fetchImpl = createFixtureFetch(toolExecutionContext, logger);
  return async (requests) => {
    const results: Array<{
      data: Uint8Array;
      mediaType: string | undefined;
    } | null> = [];
    // Sequential: fixture ordinals replay by position.
    for (const { url, isUrlSupportedByModel } of requests) {
      if (isUrlSupportedByModel) {
        observe?.({ disposition: "provider-url" });
        results.push(null);
        continue;
      }
      observe?.({ disposition: "request" });
      const response = await fetchImpl(url.toString());
      const mediaType = response.headers.get("content-type") ?? undefined;
      const status = response.status;
      const mimeType = observe ? reportedMediaType(mediaType) : undefined;
      if (!response.ok) {
        // Let the model/provider report the unreachable URL itself
        observe?.({ disposition: "provider-url", status, mimeType });
        results.push(null);
        continue;
      }
      observe?.({ disposition: "response", status, mimeType });
      const data = new Uint8Array(await response.arrayBuffer());
      observe?.({
        disposition: "downloaded",
        status,
        mimeType,
        byteLength: data.byteLength,
        container: mediaContainer(data),
      });
      results.push({ data, mediaType });
    }
    return results;
  };
}
