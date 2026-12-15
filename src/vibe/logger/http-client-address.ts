import { isIP } from "node:net";

export const HTTP_CALLER_ADDRESS_HEADER = "x-vibe-internal-caller-address";
/**
 * Set by the proxy for an identity-less API request from this host's own
 * loopback address: the local processes holding loopback connections to the
 * proxy (realtime/server/loopback-caller.ts). Never trusted input: the proxy
 * replaces it on every request.
 */
export const HTTP_LOOPBACK_CALLER_HEADER = "x-vibe-internal-loopback-caller";

export function normalizeClientIp(
  candidate: string | null | undefined,
): string | null {
  const ip = candidate?.trim();
  if (!ip || isIP(ip) === 0) {
    return null;
  }
  if (!ip.includes(":")) {
    return ip;
  }
  const canonical = URL.parse(`http://[${ip}]`)?.hostname.slice(1, -1);
  const mapped = /^::ffff:([a-f0-9]+):([a-f0-9]+)$/.exec(canonical ?? "");
  if (mapped?.[1] && mapped[2]) {
    const high = Number.parseInt(mapped[1], 16);
    const low = Number.parseInt(mapped[2], 16);
    return [high >> 8, high & 255, low >> 8, low & 255].join(".");
  }
  return canonical ?? null;
}

/** Caddy sets the first forwarded hop from the connection on both HA edges. */
export function forwardedHttpClientIp(headers: Headers): string | null {
  return (
    normalizeClientIp(headers.get("x-forwarded-for")?.split(",", 1)[0]) ??
    normalizeClientIp(headers.get("x-real-ip"))
  );
}

export function proxyCallerAddress(
  headers: Headers,
  peer: string | null,
  edgePeers: ReadonlySet<string>,
): string {
  if (!peer) {
    return "unavailable";
  }
  if (edgePeers.has(peer)) {
    const real = normalizeClientIp(headers.get("x-real-ip"));
    const forwarded = normalizeClientIp(
      headers.get("x-forwarded-for")?.split(",", 1)[0],
    );
    if (real && real === forwarded) {
      return `ha-edge:${real}`;
    }
  }
  return `proxy-peer:${peer}`;
}

/** The Bun proxy replaces this field before it sends the request to loopback. */
export function readProxyCallerAddress(headers: Headers): {
  ip: string | null;
  ipSource: "ha-edge" | "proxy-peer" | "unavailable";
} {
  const field = headers.get(HTTP_CALLER_ADDRESS_HEADER);
  const separator = field?.indexOf(":") ?? -1;
  if (!field || separator < 0) {
    return { ip: null, ipSource: "unavailable" };
  }
  const source = field.slice(0, separator);
  const ip = normalizeClientIp(field.slice(separator + 1));
  return ip && (source === "ha-edge" || source === "proxy-peer")
    ? { ip, ipSource: source }
    : { ip: null, ipSource: "unavailable" };
}
