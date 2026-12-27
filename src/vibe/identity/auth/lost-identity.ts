"use client";

/**
 * A page whose identity the server no longer accepts.
 *
 * Every API call of a page needs the visitor cookie its document set. When the
 * browser drops that cookie while the page is open ("clear cookies", a cleaner
 * extension, an in-app browser that empties its jar), each call is refused with
 * 401 `invalid_identity` until a reload: a guest's send ended in
 * "Authentication error" again and again. Only a document gives a browser a
 * new guest identity, so the page asks for its own document once and the
 * refused call is sent once more. The middleware refused it before any handler
 * ran, so nothing can happen twice.
 */

import { deleteCookie, getCookie, setCookie } from "next-vibe/ui/lib/cookies";
import { getCurrentPathname } from "next-vibe/ui/lib/location";
import { z } from "zod";

import { parseError } from "../../core/utils/parse-error";
import type { EndpointLogger } from "../../logger/types";

const INVALID_IDENTITY = "invalid_identity";
const COOKIE_PROBE = "vibe_cookie_probe";
const refusalSchema = z.object({ error: z.literal(INVALID_IDENTITY) });

/**
 * The API refused the call because it carries no identity it accepts. Only the
 * middleware writes this error, and it answers before a handler starts: the
 * call did nothing and charged nothing. A 401 of a handler never has it.
 */
export async function isLostIdentityResponse(
  response: Response,
): Promise<boolean> {
  if (response.status !== 401 || response.redirected) {
    return false;
  }
  try {
    return refusalSchema.safeParse(await response.clone().json()).success;
  } catch {
    return false;
  }
}

/** Calls refused together share one document request. */
let renewal: Promise<boolean> | null = null;
/** This browser stores no cookie: another document changes nothing. */
let cookiesBlocked = false;

async function requestDocument(logger: EndpointLogger): Promise<boolean> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- a page document, not an API endpoint
    const response = await fetch(getCurrentPathname(), {
      headers: { Accept: "text/html" },
      credentials: "include",
      cache: "no-store",
    });
    void response.body?.cancel().catch(() => undefined);
    return response.ok;
  } catch (error) {
    logger.warn("A page could not request a new guest identity", {
      error: parseError(error).message,
    });
    return false;
  }
}

/** Get this browser a new guest identity. False: repeating is pointless. */
export async function renewGuestIdentity(
  logger: EndpointLogger,
): Promise<boolean> {
  if (cookiesBlocked) {
    return false;
  }
  renewal ??= requestDocument(logger).finally(() => {
    renewal = null;
  });
  return renewal;
}

async function storesCookies(logger: EndpointLogger): Promise<boolean> {
  await setCookie(COOKIE_PROBE, "1", logger);
  const stored = (await getCookie(COOKIE_PROBE, logger)) === "1";
  if (stored) {
    await deleteCookie(COOKIE_PROBE, logger);
  }
  return stored;
}

/**
 * The page stays without an identity. "cookies-blocked": the person has to
 * allow cookies. "refused": the server gave none, a later call may get one.
 */
export async function explainLostIdentity(
  logger: EndpointLogger,
): Promise<"cookies-blocked" | "refused"> {
  cookiesBlocked = !(await storesCookies(logger));
  return cookiesBlocked ? "cookies-blocked" : "refused";
}
