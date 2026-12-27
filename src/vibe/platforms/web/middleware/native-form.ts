/**
 * Form submits the page's own code never handled.
 *
 * Every shared form posts to its own address, so a browser that sends one
 * itself (scripts blocked or failed) reaches this module with the fields in
 * the body. They are not read: the visitor is told nothing was sent. Pages
 * cached before forms used POST, and links copied from them, still carry
 * fields in the query; those are redirected to the clean address, so the
 * values stay out of the address bar, the history and every later Referer.
 */

import type { NextRequest } from "next-vibe/ui/lib/request";
import { NextResponse } from "next-vibe/ui/lib/request";

import { scopedTranslation } from "../../../identity/middleware/lead-id/i18n";
import {
  noticeDocumentHtml,
  toolsDocumentHeaders,
  toolsDocumentLocale,
} from "./tools-document";

const FORM_CONTENT_TYPE =
  /^(?:application\/x-www-form-urlencoded|multipart\/form-data|text\/plain)\b/i;
/** Never a page parameter; its presence marks the whole query as a form. */
const PASSWORD_PARAM = /pass(?:word|wd|phrase|code)|^pwd$/i;
/** Fields people type into; no page reads them from its address. */
const TYPED_PARAM =
  /^(?:name|(?:full|private|public)_?name|last_?name|subject|priority|content|prompt|description|comment|feedback|phone|company)$/i;
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
/** Read by the auth pages to fill the form (installer and creator links). */
const PREFILL_PARAM = /^(?:email|firstName)$/i;
const PREFILL_PAGE = /\/user\/(?:login|signup)\/?$/;
/** What survives next to a password: where to go, and who sent the visitor. */
const NAVIGATION_PARAM = /^(?:callbackUrl|ref|utm_[a-z_]+)$/;

/** The query without typed values, or null when it holds none. */
export function stripTypedParams(url: URL): URLSearchParams | null {
  const names = [...url.searchParams.keys()];
  const submitted = names.some((name) => PASSWORD_PARAM.test(name));
  const typed = names.filter((name) => {
    if (submitted) {
      return !NAVIGATION_PARAM.test(name);
    }
    if (PREFILL_PARAM.test(name)) {
      return !PREFILL_PAGE.test(url.pathname);
    }
    // `?message=<id>` opens a branch of a thread.
    return name === "message"
      ? !url.searchParams.getAll(name).every((value) => UUID.test(value))
      : TYPED_PARAM.test(name);
  });
  if (typed.length === 0) {
    return null;
  }
  const kept = new URLSearchParams(url.search);
  for (const name of typed) {
    kept.delete(name);
  }
  return kept;
}

/** The answer to a natively sent form, or null for every other request. */
export function answerNativeForm(request: NextRequest): NextResponse | null {
  const { headers, method } = request;
  const url = new URL(request.url);
  if (
    /^\/api(?:\/|$)/.test(url.pathname) ||
    !headers.get("accept")?.includes("text/html") ||
    headers.has("rsc") ||
    headers.has("next-action") ||
    headers.has("x-tsr-serverfn")
  ) {
    return null;
  }

  if (method === "GET" || method === "HEAD") {
    const kept = stripTypedParams(url);
    if (!kept) {
      return null;
    }
    const host = headers.get("x-forwarded-host");
    const target = new URL(
      url.pathname.replace(/^\/{2,}/, "/"),
      host
        ? `${headers.get("x-forwarded-proto") ?? "http"}://${host}`
        : url.origin,
    );
    target.search = kept.toString();
    const response = NextResponse.redirect(target, 303);
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
    return response;
  }

  // Another site's POST is not one of our forms: it keeps its usual answer.
  const site = headers.get("sec-fetch-site");
  if (
    method !== "POST" ||
    !FORM_CONTENT_TYPE.test(headers.get("content-type") ?? "") ||
    // The objection to visit measurement is a plain form on purpose: the
    // middleware answers it, so it also works without scripts.
    url.searchParams.has("visit-measurement") ||
    (site !== null && site !== "same-origin")
  ) {
    return null;
  }
  const locale = toolsDocumentLocale(url.pathname);
  const { t } = scopedTranslation.scopedT(locale);
  return new NextResponse(
    noticeDocumentHtml(locale, {
      title: t("formNotSent.title"),
      description: t("formNotSent.description"),
      reload: t("formNotSent.reload"),
    }),
    { status: 400, headers: toolsDocumentHeaders },
  );
}
