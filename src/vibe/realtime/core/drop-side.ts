/** Why a live connection ended, and whose side it was. Shared by page and server. */

/**
 * Who ended the connection.
 * - "ours": our servers closed, refused or did not answer it.
 * - "release": we moved it to another server on purpose.
 * - "visitor": the device slept, went offline, changed its network or the
 *   account signed out.
 * - "line": it was cut between the visitor and us. Our servers say goodbye
 *   with a close frame, and none arrived.
 * - "unknown": the page cannot tell.
 */
export type WsDropSide = "ours" | "release" | "visitor" | "line" | "unknown";

const WS_DROP_SIDES = {
  "server-restart": "release",
  "login-ended": "visitor",
  "heartbeat-timeout": "visitor",
  "heartbeat-silent": "line",
  "subscriptions-unanswered": "ours",
  "server-refused": "ours",
  "resume-handshake-timeout": "unknown",
  "resume-handshake-failed": "unknown",
  "handshake-timeout": "unknown",
  "handshake-failed": "unknown",
  "handshake-close-without-status": "unknown",
  "browser-offline": "visitor",
  "network-change": "visitor",
  "background-suspended": "visitor",
  "background-tab": "visitor",
  "detected-on-resume": "visitor",
  "device-suspended": "visitor",
  "going-away": "ours",
  "close-without-status": "unknown",
  "server-close": "ours",
  "silent-drop": "line",
} as const satisfies Record<string, WsDropSide>;

export type WsDropCause = keyof typeof WS_DROP_SIDES;

export function isWsDropCause(value: string): value is WsDropCause {
  return Object.hasOwn(WS_DROP_SIDES, value);
}

export function wsDropSide(cause: WsDropCause): WsDropSide {
  return WS_DROP_SIDES[cause];
}
