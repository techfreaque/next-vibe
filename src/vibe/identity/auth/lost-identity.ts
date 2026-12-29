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
  GUEST_COOKIE_PROBE,
  GUEST_RENEWAL_DOCUMENT_HEADER,
  GUEST_RENEWAL_WITH_PROBE,
  readDocumentLeadTiming,
} from "../../logger/document-lead-timing";
import type { EndpointLogger } from "../../logger/types";
import { isFramePath } from "../../platforms/vibe-frame/frame-identity";

const INVALID_IDENTITY = "invalid_identity";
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
/** This browser keeps or sends no cookie: another document changes nothing. */
let cookiesBlocked = false;

async function requestDocument(
  pathname: string,
  logger: EndpointLogger,
): Promise<RenewalResult> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- a page document, not an API endpoint
    const response = await fetch(pathname, {
      headers: {
        Accept: "text/html",
        [GUEST_RENEWAL_DOCUMENT_HEADER]: GUEST_RENEWAL_WITH_PROBE,
      },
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
    // A cookie-less refusal can mean a cleared jar or a browser that keeps or
    // sends no cookies. The latter cannot use a replacement identity, even
    // when the document successfully sends Set-Cookie. The probe has to be
    // there before the document, arrive with it and still be there after it:
    // reading it back at once only proves what this page wrote.
    const pathname = getCurrentPathname();
    const cookieOptions: { partitioned: true } | undefined = isFramePath(
      pathname,
    )
      ? { partitioned: true }
      : undefined;
    await setCookie(GUEST_COOKIE_PROBE, "1", logger, cookieOptions);
    if (!(await probeIsKept(logger))) {
      cookiesBlocked = true;
      return { ready: false, documentLeadState: null };
    }
    const result = await requestDocument(pathname, logger);
    cookiesBlocked =
      result.documentLeadState === "cookies-not-sent" ||
      !(await probeIsKept(logger));
    await deleteCookie(GUEST_COOKIE_PROBE, logger, cookieOptions);
    return cookiesBlocked ? { ...result, ready: false } : result;
  })().finally(() => {
    renewal = null;
  });
  const result = await renewal;
  reportDocumentLeadState?.(result.documentLeadState);
  return result.ready;
}

async function probeIsKept(logger: EndpointLogger): Promise<boolean> {
  return (await getCookie(GUEST_COOKIE_PROBE, logger)) === "1";
}

/**
 * The page stays without an identity. "cookies-blocked": the person has to
 * allow cookies. "refused": the server gave none, a later call may get one.
 */
export function explainLostIdentity(): "cookies-blocked" | "refused" {
  return cookiesBlocked ? "cookies-blocked" : "refused";
}

let noticeShown = false;
/** True once per page: the notice about blocked cookies is not repeated. */
export function firstCookiesBlockedNotice(): boolean {
  const first = !noticeShown;
  noticeShown = true;
  return first;
}
