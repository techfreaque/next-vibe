import { isCreateKind } from "next-vibe/agent/media/media-studio/create-kinds";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { AUTH_TOKEN_COOKIE_NAME } from "@/env/constants";

export const DEGRADED_PUBLIC_DOCUMENT_HEADER = "x-vibe-leadless-document";
export const VERIFIED_CRAWLER_HEADER = "x-vibe-verified-crawler";
export const VERIFIED_CRAWLER_META_NAME = "vibe-verified-crawler";
/** Added by the root head script on static pages served as leadless documents. */
export const LEADLESS_DOCUMENT_META_NAME = "vibe-leadless-document";

const markedResponses = new WeakSet<Response>();
const verifiedCrawlerResponses = new WeakSet<Response>();
const localeIndexPath = /^\/[a-z]{2}-[A-Z]+\/?$/;

/** Public pages whose loaders can render without a visitor identity. */
const publicPages = new Set([
  "docs/api",
  "models",
  "models/compare",
  "refused",
  "status",
  "story",
  "story/abliterated-ai-chat",
  "story/about-us",
  "story/blog",
  "story/build-a-skill",
  "story/business",
  "story/careers",
  "story/dpa",
  "story/diary",
  "story/earn",
  "story/framework",
  "story/imprint",
  "story/invest",
  "story/newsletter",
  "story/partners",
  "story/privacy-policy",
  "story/refusal-index",
  "story/security",
  "story/self-host",
  "story/self-host/use-your-ai-subscription",
  "story/terms-of-service",
  "story/uncensored-ai",
  "story/uncensored-ai-faq",
]);

export function isPublicDocumentPath(path: string): boolean {
  // The locale index only chooses a destination. Identity can be established
  // there when the anonymous entry request could not provision a lead.
  if (localeIndexPath.test(path)) {
    return true;
  }
  const route = path.match(/^\/[a-z]{2}-[A-Z]+\/(.+?)\/?$/)?.[1] ?? "";
  return (
    publicPages.has(route) ||
    route === "media-studio" ||
    (route.startsWith("media-studio/") &&
      isCreateKind(route.slice("media-studio/".length))) ||
    /^models\/[\w.-]+$/.test(route) ||
    /^models\/compare\/[\w.-]+\/[\w.-]+$/.test(route) ||
    /^refused\/[\w-]+$/.test(route) ||
    /^skill\/[\w.-]+$/.test(route) ||
    /^status\/[\w-]+$/.test(route) ||
    /^story\/(?:blog|compare|diary)\/[\w-]+$/.test(route)
  );
}

export function canRenderWithoutLead(request: NextRequest): boolean {
  return (
    isAnonymousDocumentRead(request) &&
    isPublicDocumentPath(request.nextUrl.pathname) &&
    // The locale index's redirect drops query parameters. Let a failed
    // provisioning attempt surface when the request carries attribution.
    (!localeIndexPath.test(request.nextUrl.pathname) || !request.nextUrl.search)
  );
}

export function isAnonymousDocumentRead(request: NextRequest): boolean {
  return (
    (request.method === "GET" || request.method === "HEAD") &&
    !request.headers.has("authorization") &&
    !request.headers.has("next-action") &&
    !request.cookies.has(AUTH_TOKEN_COOKIE_NAME) &&
    !["id", "et", "token"].some((key) => request.nextUrl.searchParams.has(key))
  );
}

export function markDegradedPublicDocument(response: Response): void {
  markedResponses.add(response);
}

export function forwardDegradedPublicDocument(
  headers: Headers,
  response: Response,
): boolean {
  if (markedResponses.has(response)) {
    headers.set(DEGRADED_PUBLIC_DOCUMENT_HEADER, "1");
    return true;
  }
  if (headers.has(DEGRADED_PUBLIC_DOCUMENT_HEADER)) {
    headers.delete(DEGRADED_PUBLIC_DOCUMENT_HEADER);
  }
  return false;
}

/**
 * Mark a middleware response as a known crawler document read.
 * Crawler documents still receive full SSR
 * HTML (refusal stats, leaderboards, structured data) while skipping guest lead
 * creation and lead cookies.
 */
export function markVerifiedCrawlerDocument(response: Response): void {
  verifiedCrawlerResponses.add(response);
}

export function forwardVerifiedCrawlerDocument(
  headers: Headers,
  response: Response,
): boolean {
  if (verifiedCrawlerResponses.has(response)) {
    headers.set(VERIFIED_CRAWLER_HEADER, "1");
    return true;
  }
  if (headers.has(VERIFIED_CRAWLER_HEADER)) {
    headers.delete(VERIFIED_CRAWLER_HEADER);
  }
  return false;
}
