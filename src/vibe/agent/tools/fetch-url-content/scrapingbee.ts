import "server-only";

import { agentEnv } from "../../env";
import { DIRECT_FETCH_MAX_BYTES, readBoundedResponse } from "./direct-fetch";
import { looksLikeBotChallenge } from "./direct-first";
import { classifyHostedFetch } from "./hosted-policy";
import { SCRAPINGBEE_API_URL } from "./provider-receipts";
import { fetchUrlRejection } from "./public-url";

const RENDER_DEADLINE_MS = 15_000;

type ScrapingBeeResult =
  | { outcome: "blocked" | "failed" | "skipped" }
  | {
      outcome: "page";
      html: string;
      currentUrl: string;
      statusCode: number;
      elapsedMs: number;
    };

export async function fetchFromScrapingBee(
  url: string,
  fetchImpl: typeof globalThis.fetch,
  budgetMs = RENDER_DEADLINE_MS,
): Promise<ScrapingBeeResult> {
  const key = agentEnv.SCRAPINGBEE_API_KEY;
  if (
    !key ||
    budgetMs <= 0 ||
    classifyHostedFetch(url) ||
    fetchUrlRejection(url)
  ) {
    return { outcome: "skipped" };
  }
  const startedAt = performance.now();
  const api = new URL(SCRAPINGBEE_API_URL);
  api.searchParams.set("url", url);
  api.searchParams.set("render_js", "true");
  api.searchParams.set("transparent_status_code", "true");
  try {
    const response = await fetchImpl(api, {
      headers: { Authorization: `Bearer ${key}` },
      redirect: "error",
      signal: AbortSignal.timeout(Math.min(RENDER_DEADLINE_MS, budgetMs)),
    });
    const currentUrl = response.headers.get("spb-resolved-url") ?? url;
    if (classifyHostedFetch(currentUrl) || fetchUrlRejection(currentUrl)) {
      void response.body?.cancel().catch(() => undefined);
      return { outcome: "blocked" };
    }
    if (!response.ok || response.status === 204) {
      void response.body?.cancel().catch(() => undefined);
      return { outcome: "failed" };
    }
    const body = await readBoundedResponse(response, DIRECT_FETCH_MAX_BYTES);
    if (body.tooLarge) {
      return { outcome: "failed" };
    }
    const html = new TextDecoder().decode(body.data);
    if (!html.trim() || looksLikeBotChallenge(html)) {
      return { outcome: "failed" };
    }
    return {
      outcome: "page",
      html,
      currentUrl,
      statusCode: response.status,
      elapsedMs: Math.round(performance.now() - startedAt),
    };
  } catch {
    return { outcome: "failed" };
  }
}
