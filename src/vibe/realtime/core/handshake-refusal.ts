/**
 * A browser cannot read why a WebSocket handshake failed: every non-101
 * answer surfaces as close code 1006. When the hub refuses a handshake that a
 * proxy on the visitor's path altered, it names the refusal in a short-lived,
 * script-readable cookie on that answer. Browsers store cookies from any
 * handshake response (WHATWG fetch processes Set-Cookie before the WebSocket
 * checks the status), so the page can tell "our hub saw this handshake
 * altered" apart from an outage when it reports the drop.
 *
 * The value carries no identity: a fixed reason token and the random
 * handshake id the page itself generated.
 */
export const WS_HANDSHAKE_REFUSAL_COOKIE = "vibe_ws_refusal";

/** Ten minutes covers the 20 s outage deadline and the fast retry budget. */
export const WS_HANDSHAKE_REFUSAL_MAX_AGE_S = 600;

export const WsHandshakeRefusalReason = {
  /** A plain GET reached the hub: something on the path dropped `Upgrade`. */
  UPGRADE_STRIPPED: "upgrade-stripped",
  /** The `Sec-WebSocket-Key` arrived missing or not 24 characters long. */
  MALFORMED_KEY: "malformed-key",
} as const;

export type WsHandshakeRefusalReasonValue =
  (typeof WsHandshakeRefusalReason)[keyof typeof WsHandshakeRefusalReason];

const REASONS = new Set<string>(Object.values(WsHandshakeRefusalReason));
const HANDSHAKE_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isRefusalReason(
  value: string,
): value is WsHandshakeRefusalReasonValue {
  return REASONS.has(value);
}

/** `Set-Cookie` value naming one refused handshake, or null for a bad id. */
export function wsHandshakeRefusalCookie(
  reason: WsHandshakeRefusalReasonValue,
  requestId: string | undefined,
  secure: boolean,
): string | null {
  if (!requestId || !HANDSHAKE_ID.test(requestId)) {
    return null;
  }
  return [
    `${WS_HANDSHAKE_REFUSAL_COOKIE}=${reason}.${requestId.toLowerCase()}`,
    "Path=/",
    `Max-Age=${String(WS_HANDSHAKE_REFUSAL_MAX_AGE_S)}`,
    "SameSite=Lax",
    ...(secure ? ["Secure"] : []),
  ].join("; ");
}

export interface WsHandshakeRefusal {
  reason: WsHandshakeRefusalReasonValue;
  requestId: string;
}

/** Reads the refusal marker from a `document.cookie` string. */
export function parseWsHandshakeRefusal(
  cookieString: string,
): WsHandshakeRefusal | null {
  for (const part of cookieString.split(";")) {
    const cookie = part.trim();
    if (!cookie.startsWith(`${WS_HANDSHAKE_REFUSAL_COOKIE}=`)) {
      continue;
    }
    const value = cookie.slice(WS_HANDSHAKE_REFUSAL_COOKIE.length + 1);
    const dot = value.indexOf(".");
    const reason = value.slice(0, dot);
    const requestId = value.slice(dot + 1);
    if (dot > 0 && isRefusalReason(reason) && HANDSHAKE_ID.test(requestId)) {
      return { reason, requestId };
    }
  }
  return null;
}
