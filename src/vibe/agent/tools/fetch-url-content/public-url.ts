import { coreClientEnv } from "next-vibe/core/env-client";
import { parseUrl } from "next-vibe/core/utils/parse-url";
import { z } from "zod";

import { isStorageUrl } from "../../chat/storage/storage-url";
import { cortexReadUrlPath } from "../../cortex/_shared/document-download";

export const PUBLIC_FETCH_URL_HINT =
  "Use a public HTTP or HTTPS page URL reachable from the internet. Private and local addresses are unavailable.";

/**
 * Loopback / private-network hosts. The fetch runs on a REMOTE scraper, so
 * these can never resolve to anything the caller means (models try to fetch
 * the app's own `http://localhost:3000/api/...` routes).
 */
function isPrivateHost(hostname: string): boolean {
  const host = hostname
    .toLowerCase()
    .replace(/^\[|\]$/g, "")
    .replace(/\.$/, "");
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host === "0.0.0.0" ||
    host === "::" ||
    host === "::1"
  ) {
    return true;
  }
  // IPv6 unique-local (fc00::/7), link-local (fe80::/10), IPv4-mapped (::ffff:)
  if (host.includes(":")) {
    if (/^f[cd][0-9a-f]{0,2}:/.test(host) || /^fe[89ab][0-9a-f]?:/.test(host)) {
      return true;
    }
    const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(host);
    if (mapped?.[1]) {
      return isPrivateHost(mapped[1]);
    }
    // WHATWG URL normalizes ::ffff:127.0.0.1 to ::ffff:7f00:1
    const mappedHex = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(host);
    if (mappedHex?.[1] && mappedHex[2]) {
      const hi = Number.parseInt(mappedHex[1], 16);
      const lo = Number.parseInt(mappedHex[2], 16);
      return isPrivateHost(`${hi >> 8}.${hi & 0xff}.${lo >> 8}.${lo & 0xff}`);
    }
    return false;
  }
  const octets = host.split(".").map(Number);
  if (octets.length !== 4 || octets.some((o) => !Number.isInteger(o))) {
    return false;
  }
  const a = octets[0] ?? -1;
  const b = octets[1] ?? -1;
  return (
    a === 127 ||
    a === 10 ||
    (a === 192 && b === 168) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 169 && b === 254) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a === 0
  );
}

export function fetchUrlRejection(
  value: string,
): "invalid-url" | "unsupported-protocol" | "private-target" | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return "invalid-url";
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return "unsupported-protocol";
  }
  return isPrivateHost(url.hostname) ? "private-target" : null;
}

export function isLocalStorageUrl(value: string, appUrl: string): boolean {
  const app = parseUrl(appUrl);
  return (
    app !== null &&
    isStorageUrl(value) &&
    parseUrl(value, app.href)?.origin === app.origin
  );
}

export const publicFetchUrlSchema = z
  .string()
  .refine(
    (value) =>
      fetchUrlRejection(value) === null ||
      cortexReadUrlPath(value, coreClientEnv.NEXT_PUBLIC_APP_URL) !== null ||
      isLocalStorageUrl(value, coreClientEnv.NEXT_PUBLIC_APP_URL),
    {
      message: PUBLIC_FETCH_URL_HINT,
    },
  )
  .describe(PUBLIC_FETCH_URL_HINT);
