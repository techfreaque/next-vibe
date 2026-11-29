/**
 * Non-blocking key check for the setup flows: one free request per provider
 * (declared as `provider.check` on the env field). Runs where there is no
 * CORS (the installer's main process, a server route). A result never stops
 * the user from saving the key.
 */

import type { ProviderKeyCheck } from "./types";

export type ProviderKeyCheckResult = "valid" | "invalid" | "unknown";

const CHECK_TIMEOUT_MS = 8_000;

function authHeaders(
  check: ProviderKeyCheck,
  apiKey: string,
): Record<string, string> {
  if (check.auth === "x-api-key") {
    return { "x-api-key": apiKey };
  }
  if (check.auth === "token") {
    return { Authorization: `Token ${apiKey}` };
  }
  return { Authorization: `Bearer ${apiKey}` };
}

export async function checkProviderKey(
  check: ProviderKeyCheck,
  apiKey: string,
): Promise<ProviderKeyCheckResult> {
  const key = apiKey.trim();
  if (!key) {
    return "unknown";
  }
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API (provider key check)
    const response = await fetch(check.url, {
      method: check.method,
      headers: {
        ...authHeaders(check, key),
        ...(check.method === "POST"
          ? { "Content-Type": "application/json" }
          : {}),
      },
      ...(check.method === "POST" ? { body: "{}" } : {}),
      redirect: "manual",
      signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
    });
    if (response.ok) {
      return "valid";
    }
    if (response.status === 401 || response.status === 403) {
      return "invalid";
    }
    return "unknown";
  } catch {
    return "unknown";
  }
}
