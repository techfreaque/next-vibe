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
import {
  GUEST_RENEWAL_DOCUMENT_HEADER,
  readDocumentLeadTiming,
} from "../../logger/document-lead-timing";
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

type RenewalResult = {
  ready: boolean;
  documentLeadState: ReturnType<typeof readDocumentLeadTiming>;
};
/** Calls refused together share one document request. */
let renewal: Promise<RenewalResult> | null = null;
/** This browser stores no cookie: another document changes nothing. */
let cookiesBlocked = false;

async function requestDocument(logger: EndpointLogger): Promise<RenewalResult> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- a page document, not an API endpoint
    const response = await fetch(getCurrentPathname(), {
      headers: { Accept: "text/html", [GUEST_RENEWAL_DOCUMENT_HEADER]: "1" },
      credentials: "include",
      cache: "no-store",
    });
    void response.body?.cancel().catch(() => undefined);
    const state = readDocumentLeadTiming(response.headers.get("server-timing"));
    // A degraded document can render successfully without issuing an identity.
    // Keep that failure visible and avoid repeating the same protected call.
    if (state === "degraded" || state === "no-cookie") {
      logger.error(
        "Guest identity renewal document returned without a cookie",
        {
          documentLeadState: state,
        },
      );
      return { ready: false, documentLeadState: state };
    }
    return { ready: response.ok, documentLeadState: state };
  } catch (error) {
    logger.warn("A page could not request a new guest identity", {
      error: parseError(error).message,
    });
    return { ready: false, documentLeadState: null };
  }
}

/** Get this browser a new guest identity. False: repeating is pointless. */
export async function renewGuestIdentity(
  logger: EndpointLogger,
  reportDocumentLeadState?: (state: RenewalResult["documentLeadState"]) => void,
): Promise<boolean> {
  if (cookiesBlocked) {
    return false;
  }
  renewal ??= (async (): Promise<RenewalResult> => {
    // A cookie-less refusal can mean a cleared jar or blocked storage. The
    // latter cannot keep a replacement identity, even when the document
    // successfully sends Set-Cookie.
    cookiesBlocked = !(await storesCookies(logger));
    if (cookiesBlocked) {
      return { ready: false, documentLeadState: null };
    }
    return await requestDocument(logger);
  })().finally(() => {
    renewal = null;
  });
  const result = await renewal;
  reportDocumentLeadState?.(result.documentLeadState);
  return result.ready;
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
  cookiesBlocked ||= !(await storesCookies(logger));
  return cookiesBlocked ? "cookies-blocked" : "refused";
}
