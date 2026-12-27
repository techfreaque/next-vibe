/**
 * The one place that names a browser's visitor. The lead id and its pass are
 * written together, so a pass never stays behind for another visitor.
 */

import "server-only";

import { LEAD_ID_COOKIE_NAME, VISITOR_PASS_COOKIE_NAME } from "@/env/constants";

import { coreEnv } from "../../core/env";
import { Environment } from "../../env/env-util";
import { readVisitorPass } from "./visitor-pass";

interface VisitorCookie {
  name: string;
  value: string;
  httpOnly: true;
  path: "/";
  secure: boolean;
  sameSite: "lax";
  maxAge: number;
}

/** The cookies of a request scope or of a response. */
export interface VisitorCookieJar {
  set(cookie: VisitorCookie): void;
}

const TEN_YEARS_SECONDS = 365 * 24 * 60 * 60 * 10;

export function visitorCookie(
  name: string,
  value: string,
  maxAge = TEN_YEARS_SECONDS,
): VisitorCookie {
  return {
    name,
    value,
    httpOnly: true,
    path: "/",
    secure:
      coreEnv.NODE_ENV === Environment.PRODUCTION && !coreEnv.IS_PREVIEW_MODE,
    sameSite: "lax",
    maxAge,
  };
}

/**
 * Make `leadId` this browser's visitor. `pass` only when it is proven to be
 * this browser's; without one, `held` (the pass the browser sent) stays if it
 * is this visitor's and is removed if it names another.
 */
export function setVisitorCookies(
  jar: VisitorCookieJar,
  leadId: string,
  { pass, held }: { pass?: string | null; held?: string },
): void {
  jar.set(visitorCookie(LEAD_ID_COOKIE_NAME, leadId));
  if (pass) {
    jar.set(visitorCookie(VISITOR_PASS_COOKIE_NAME, pass));
  } else if (held && readVisitorPass(held)?.leadId !== leadId.toLowerCase()) {
    jar.set(visitorCookie(VISITOR_PASS_COOKIE_NAME, "", 0));
  }
}
