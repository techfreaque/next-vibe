/**
 * Client storage failure reporting.
 *
 * Shared by every platform's storage + cookie adapter (web localStorage /
 * sessionStorage / document.cookie, native AsyncStorage, CLI file store) so a
 * full quota, a privacy-mode SecurityError or a corrupt file never fails
 * silently. Reports the KEY NAME only - never the value (drafts, tokens).
 */

import { OperationalOutcome } from "./operational-outcomes";
import type { EndpointLogger } from "./types";

export type StoragePlatform = "web" | "native" | "cli";

export type StorageArea =
  | "localStorage"
  | "sessionStorage"
  | "cookie"
  | "asyncStorage"
  | "indexedDB"
  | "file";

export type StorageOperation =
  | "get"
  | "set"
  | "remove"
  | "list"
  | "parse"
  | "open"
  | "migrate";

/** What already fills the storage area when a write fails (quota diagnosis). */
export interface StorageUsage {
  /** Total characters (keys + values) currently stored in the area. */
  usedChars?: number;
  /** Number of keys in the area. */
  keyCount?: number;
  /** Largest stored key and its value length - the usual quota hog. */
  largestKey?: string | null;
  largestChars?: number;
  /** navigator.storage.estimate() numbers (origin-wide, bytes). */
  originUsageBytes?: number;
  originQuotaBytes?: number;
}

export interface StorageFailure {
  platform: StoragePlatform;
  area: StorageArea;
  operation: StorageOperation;
  /** Key / cookie name. Never the stored value. */
  key: string | null;
  error: Error | string | number | boolean | null | undefined;
  /** Length of the value being written (quota diagnosis) - never the value. */
  valueLength?: number;
  /** Area usage at failure time (never values). */
  usage?: StorageUsage;
  /**
   * The whole area is unusable for this page (disabled by the browser): the
   * caller switched to an in-memory store and reports this once per page.
   */
  disabled?: boolean;
  /**
   * Browser environment of a disabled area (e.g. "android-webview",
   * "instagram-webview"). Part of the message, so each environment groups
   * into one error row instead of one row per route / first key.
   */
  environment?: string;
  /** Extra diagnostic context (e.g. which fallback took over). */
  extra?: Record<string, string | number | boolean | null>;
}

/** Error class name: QuotaExceededError, SecurityError, ENOENT, SyntaxError ... */
function errorName(error: StorageFailure["error"]): string {
  if (error instanceof Error) {
    // Node fs errors carry an errno code (ENOENT, EACCES, ENOSPC)
    if (
      "code" in error &&
      typeof error.code === "string" &&
      error.code.length > 0
    ) {
      return `${error.name}:${error.code}`;
    }
    return error.name;
  }
  return "UnknownError";
}

function errorMessage(error: StorageFailure["error"]): string {
  if (error instanceof Error) {
    return error.message.slice(0, 300);
  }
  return String(error).slice(0, 300);
}

/**
 * Writes losing data (quota, disabled storage) are errors; failed reads and
 * removes are warnings - the caller falls back to a default either way.
 */
export function reportStorageFailure(
  logger: EndpointLogger,
  failure: StorageFailure,
): void {
  try {
    const name = errorName(failure.error);
    const context = {
      platform: failure.platform,
      storageArea: failure.area,
      operation: failure.operation,
      key: failure.key,
      errorName: name,
      errorMessage: errorMessage(failure.error),
      valueLength: failure.valueLength ?? null,
      ...failure.usage,
      quotaExceeded:
        /quota/i.test(name) || /quota/i.test(String(failure.error)),
      securityBlocked: name === "SecurityError",
      ...failure.extra,
    };
    if (failure.disabled) {
      // An app embedding a WebView decides whether it has Web Storage: Android
      // System WebView ships with DOM storage off unless the host app turns it
      // on (WebSettings.setDomStorageEnabled, default false), and in-app
      // browsers (Instagram, TikTok ...) set their own policy. The page works
      // on in-memory storage and nothing we ship can enable persistence there
      // (prod Oy1IzTZqxiQPisBz, "; wv)" host app). Real browsers stay errors.
      if (failure.environment?.endsWith("-webview")) {
        logger.info(OperationalOutcome.WEB_STORAGE_DISABLED_BY_HOST_APP, {
          ...context,
          disabled: true,
          uaFamily: failure.environment,
        });
        return;
      }
      // Values only live for this page view: data is lost on reload
      const environment = failure.environment
        ? ` (${failure.environment})`
        : "";
      logger.error(
        `[storage] ${failure.area} disabled by the browser${environment}, using in-memory storage for this page`,
        {
          ...context,
          disabled: true,
          uaFamily: failure.environment ?? null,
        },
      );
      return;
    }
    const message = `[storage] ${failure.area}.${failure.operation} failed`;
    if (failure.operation === "set") {
      logger.error(message, context);
      return;
    }
    logger.warn(message, context);
  } catch {
    // Reporting a storage failure must never become a second failure
  }
}
