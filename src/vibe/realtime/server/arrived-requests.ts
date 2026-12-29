/**
 * Did a chat message of a page reach us? A browser can keep a request on a
 * connection that died unnoticed while its new requests already use another
 * one. The page asks by request id (client/line-check.ts) and, when we never
 * saw it, drops the request and sends it anew. A message has begun to arrive
 * as soon as its headers are here, so a slow upload is never taken for a lost
 * one; it is here only when its whole body is.
 *
 * Shared by all nodes: the question can land on another one than the message.
 * The key holds a hash of the sender's login or signed visitor pass, so for
 * anyone else an id is as unknown as one that never existed. The lead id does
 * not count: it appears in links.
 */

import "server-only";

import { createHash } from "node:crypto";

import {
  AUTH_TOKEN_COOKIE_NAME,
  VISITOR_PASS_COOKIE_NAME,
} from "@/env/constants";

import { withFrameIdentity } from "../../platforms/vibe-frame/frame-identity";
import type { RequestArrival } from "../core/event-stream";
import {
  createSharedExpiryStore,
  realtimeRedisKv,
  type SharedExpiryStore,
} from "../shared-expiry-store";

const KEPT_MS = 15 * 60_000;
const SEND_PATH = "/vibe/agent/ai-stream/stream";

const defaultStore = createSharedExpiryStore("arrived-send:", realtimeRedisKv);

function senderKey(req: Request, requestId: string): string | null {
  const cookies = withFrameIdentity(req.headers.get("cookie") ?? "");
  const read = (name: string): string | undefined =>
    cookies.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`))?.[1];
  const sender = read(AUTH_TOKEN_COOKIE_NAME) ?? read(VISITOR_PASS_COOKIE_NAME);
  return sender === undefined
    ? null
    : createHash("sha256").update(`${requestId}\n${sender}`).digest("hex");
}

export async function noteArrivedSend(
  req: Request,
  pathname: string,
  requestId: string,
  arrival: Exclude<RequestArrival, "no">,
  store: SharedExpiryStore = defaultStore,
): Promise<void> {
  if (req.method !== "POST" || !pathname.endsWith(SEND_PATH)) {
    return;
  }
  const key = senderKey(req, requestId);
  if (key !== null) {
    const now = Date.now();
    await store.record(`${arrival}:${key}`, now + KEPT_MS, now);
  }
}

/** Undefined: we cannot say (no cookie, or the shared store is unreachable). */
export async function sendArrival(
  req: Request,
  requestId: string,
  store: SharedExpiryStore = defaultStore,
): Promise<RequestArrival | undefined> {
  const key = senderKey(req, requestId);
  if (key === null) {
    return undefined;
  }
  let readable = true;
  const [whole, begun] = await Promise.all(
    (["whole", "begun"] as const).map((arrival) =>
      store.until(`${arrival}:${key}`, Date.now(), () => {
        readable = false;
      }),
    ),
  );
  if (whole !== undefined) {
    return "whole";
  }
  if (!readable) {
    return undefined;
  }
  return begun === undefined ? "no" : "begun";
}
