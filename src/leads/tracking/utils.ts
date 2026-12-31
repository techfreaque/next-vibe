/**
 * Lead Tracking Utilities
 * Provides utility functions for lead tracking URL generation
 * Client-safe utilities that don't require server-only imports
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { publicLink } from "next-vibe/core/i18n/core/public-link";

/**
 * Generate tracking pixel URL for email opens
 */
export function generateTrackingPixelUrl(
  leadId: string | undefined,
  userId: string | undefined,
  campaignId: string | undefined,
  baseUrl: string,
  locale: CountryLanguage,
): string {
  const url = new URL(`/api/${locale}/v1/leads/tracking/pixel`, baseUrl);

  if (leadId) {
    url.searchParams.set("leadId", leadId);
  }
  if (userId) {
    url.searchParams.set("userId", userId);
  }
  if (campaignId) {
    url.searchParams.set("campaignId", campaignId);
  }

  // Add timestamp to prevent caching
  url.searchParams.set("t", Date.now().toString());

  return url.toString();
}

/**
 * Generate tracking link URL for click tracking
 */
export function generateTrackingLinkUrl(
  originalUrl: string,
  leadId: string | undefined,
  userId: string | undefined,
  campaignId: string | undefined,
  baseUrl: string,
  locale: CountryLanguage,
  source = "email",
  /** `signRedirectUrl(originalUrl)` — lets /track forward to an external URL. */
  signature?: string,
): string {
  // Prevent nested tracking URLs
  if (
    originalUrl.includes("/track?") ||
    originalUrl.includes(`/api/${locale}/v1/leads/tracking/`) ||
    (originalUrl.includes("/api/") && originalUrl.includes("/tracking/"))
  ) {
    return originalUrl;
  }

  const url = new URL("/track", baseUrl);
  url.searchParams.set("url", originalUrl);
  if (signature) {
    url.searchParams.set("sig", signature);
  }

  if (leadId) {
    url.searchParams.set("leadId", leadId);
  }
  if (userId) {
    url.searchParams.set("userId", userId);
  }
  if (campaignId) {
    url.searchParams.set("campaignId", campaignId);
  }

  url.searchParams.set("source", source);

  return publicLink(url.href, { origin: baseUrl, reader: locale });
}

/**
 * Check if URL is already a tracking URL
 */
export function isTrackingUrl(url: string, locale: CountryLanguage): boolean {
  if (url.includes("/track?")) {
    return true;
  }

  if (locale && url.includes(`/api/${locale}/v1/leads/tracking/`)) {
    return true;
  }

  if (url.includes("/api/") && url.includes("/tracking/")) {
    return true;
  }

  return false;
}

/**
 * Ensure URL has proper base URL
 */
export function ensureFullUrl(url: string, baseUrl: string): string {
  // Skip mailto, tel, and anchor links
  const mailtoPrefix = "mailto:";
  const telPrefix = "tel:";
  const anchorPrefix = "#";

  if (
    url.startsWith(mailtoPrefix) ||
    url.startsWith(telPrefix) ||
    url.startsWith(anchorPrefix)
  ) {
    return url;
  }

  // If already a full URL, return as is
  const httpPrefix = "http://";
  const httpsPrefix = "https://";
  const slashPrefix = "/";

  if (url.startsWith(httpPrefix) || url.startsWith(httpsPrefix)) {
    return url;
  }

  // If relative URL, prepend base URL
  if (url.startsWith(slashPrefix)) {
    return `${baseUrl}${url}`;
  }

  return url;
}
