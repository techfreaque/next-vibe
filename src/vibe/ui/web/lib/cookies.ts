/**
 * Web implementation of client-side storage using cookies
 * Provides async interface for consistency with native AsyncStorage
 */
import { AUTH_TOKEN_COOKIE_MAX_AGE_SECONDS } from "@/env/constants";

import { coreClientEnv as envClient, platform } from "../../../core/env-client";
import { Environment } from "../../../env/env-util";
import { reportStorageFailure } from "../../../logger/storage-failure";
import type { EndpointLogger } from "../../../logger/types";

/**
 * Get a cookie value by name (async for platform consistency)
 * @param name - The cookie name
 * @returns Promise resolving to the value or null if not found
 */
export async function getCookie(
  name: string,
  logger: EndpointLogger,
): Promise<string | null> {
  try {
    if (platform.isServer || typeof document === "undefined") {
      return null;
    }

    // First match wins, like the server's cookie parser: the browser lists
    // the most specific (longest path, then oldest) duplicate first. A second
    // copy (other path/domain) used to make this return null, so the CSRF
    // header was dropped and every POST of that browser got a 403.
    // eslint-disable-next-line i18next/no-literal-string
    const prefix = `${name}=`;
    const entry = document.cookie
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(prefix));
    const cookieValue = entry?.slice(prefix.length);
    return cookieValue ? decodeURIComponent(cookieValue) : null;
  } catch (error) {
    // decodeURIComponent URIError on a malformed value, or a SecurityError
    reportStorageFailure(logger, {
      platform: "web",
      area: "cookie",
      operation: "get",
      key: name,
      error: error instanceof Error ? error : String(error),
    });
    return null;
  }
}

interface CookieOptions {
  partitioned: true;
}

function cookieAttributes(options?: CookieOptions): string {
  if (options?.partitioned) {
    return "; path=/; secure; samesite=none; Partitioned";
  }

  const hostname = window.location.hostname;
  const isLocalhost =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "0.0.0.0";
  const domain = isLocalhost ? "" : `; domain=${hostname}`;
  const secure =
    envClient.NODE_ENV === Environment.PRODUCTION && !isLocalhost
      ? "; secure"
      : "";
  return `; path=/${domain}${secure}; samesite=lax`;
}

/**
 * Set a cookie (async for platform consistency)
 * @param name - The cookie name
 * @param value - The value to set
 */
export async function setCookie(
  name: string,
  value: string,
  logger: EndpointLogger,
  options?: CookieOptions,
): Promise<void> {
  try {
    if (platform.isServer || typeof document === "undefined") {
      return;
    }

    const expiresDate = new Date(
      Date.now() + AUTH_TOKEN_COOKIE_MAX_AGE_SECONDS * 1000,
    );
    // eslint-disable-next-line i18next/no-literal-string
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expiresDate.toUTCString()}${cookieAttributes(options)}`;
  } catch (error) {
    reportStorageFailure(logger, {
      platform: "web",
      area: "cookie",
      operation: "set",
      key: name,
      error: error instanceof Error ? error : String(error),
      valueLength: value.length,
    });
  }
}

/**
 * Delete a cookie (async for platform consistency)
 * @param name - The cookie name to delete
 */
export async function deleteCookie(
  name: string,
  logger: EndpointLogger,
  options?: CookieOptions,
): Promise<void> {
  try {
    if (platform.isServer || typeof document === "undefined") {
      return;
    }

    // eslint-disable-next-line i18next/no-literal-string
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC${cookieAttributes(options)}`;
  } catch (error) {
    reportStorageFailure(logger, {
      platform: "web",
      area: "cookie",
      operation: "remove",
      key: name,
      error: error instanceof Error ? error : String(error),
    });
  }
}

/**
 * Get all cookies as an object (async for platform consistency)
 * @returns Promise resolving to an object with cookie names and values
 */
export async function getAllCookies(
  logger: EndpointLogger,
): Promise<Record<string, string>> {
  try {
    if (platform.isServer || typeof document === "undefined") {
      return {};
    }

    const cookies: Record<string, string> = {};

    if (document.cookie) {
      document.cookie.split(";").forEach((cookie) => {
        // eslint-disable-next-line i18next/no-literal-string
        const [name, value] = cookie.trim().split("=");
        if (name && value) {
          cookies[name] = decodeURIComponent(value);
        }
      });
    }

    return cookies;
  } catch (error) {
    reportStorageFailure(logger, {
      platform: "web",
      area: "cookie",
      operation: "list",
      key: null,
      error: error instanceof Error ? error : String(error),
    });
    return {};
  }
}

// ─── Sync raw cookie access ───────────────────────────────────────────────────
// Use these only in low-level bridge/protocol code that requires synchronous
// access with full cookie option control (e.g. iframe bridge protocol).

/**
 * Read the raw browser cookie string synchronously.
 * Returns empty string on server or if document is unavailable.
 */
export function getRawCookieString(): string {
  if (typeof document === "undefined") {
    return "";
  }
  return document.cookie;
}

/**
 * Write a raw cookie string synchronously (assigns to document.cookie).
 * Each assignment sets or updates one cookie per browser spec.
 */
export function setRawCookieString(value: string): void {
  if (typeof document !== "undefined") {
    document.cookie = value;
  }
}
