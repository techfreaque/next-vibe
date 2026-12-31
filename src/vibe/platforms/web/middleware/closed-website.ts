import "server-only";

import { type NextRequest, NextResponse } from "next-vibe/ui/lib/request";

import {
  type CountryLanguage,
  CountryLanguageValues,
  defaultLocale,
} from "../../../core/i18n/core/config";
import {
  isCreditSalesOn,
  isWebsiteOn,
} from "../../../core/installation-modules/store.server";
import { parseError } from "../../../core/utils/parse-error";
import { authPageHref } from "../../../identity/auth/callback-url";
import { createEndpointLogger } from "../../../logger/server";
import { detectLocale, type LanguageMiddlewareOptions } from "./language/index";
import { idleSessionRedirect, signedInLeadId } from "./session-lead";
import { pageRetryHtml } from "./tools-document";
import {
  extractLocaleFromPath,
  isPublicRootDocumentPath,
  publicOriginOf,
} from "./utils";

/** Pages a guest can open while the website is off. */
const SIGN_IN_PAGES = /^user\/(?:login|reset-password)(?:\/|$)/;

function pageOf(path: string): string {
  return path.replace(/^\/[a-z]{2}(?:-[a-z]+)?(?=\/|$)/i, "").slice(1);
}

/** Pages for guests on an installation that has no website. */
export async function isSignInOnlyPage(path: string): Promise<boolean> {
  return SIGN_IN_PAGES.test(pageOf(path)) && !(await isWebsiteOn());
}

/** Routes without a definition that serve guests: no permission check runs there. */
export const WEBSITE_API_ROUTES =
  /^\/api\/[^/]+\/(?:leads\/tracking\/pixel|vibe\/platforms\/ai\/skills\/)/;

/** App icons, scripts and styles: the sign-in page needs them too. */
const STATIC_FILES =
  /^\/(?:_next\/.*|.*\.(?:ico|png|jpe?g|svg|css|js|woff2?|ttf|eot))$/;

/** Pages that belong to the website. Signed-in people land in the app instead. */
const WEBSITE_PAGES =
  /^(?:|creator|docs|models|pricing|status|story|track|user\/signup)(?:\/|$)/;

/** Pages with prices. Where nobody buys credits, people have limits instead. */
const SALES_PAGES =
  /^(?:pricing|subscription|tools\/credits|user\/referral)(?:\/|$)/;
const LIMITS_PAGE = "user/limits";

const PRIVATE_HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

function rootDocument(path: string): NextResponse {
  return path === "/robots.txt"
    ? new NextResponse("User-agent: *\nDisallow: /\n", {
        headers: { ...PRIVATE_HEADERS, "Content-Type": "text/plain" },
      })
    : new NextResponse(null, { status: 404, headers: PRIVATE_HEADERS });
}

/** Page loaders a guest may call while the website is off (TanStack only). */
const SIGN_IN_LOADERS =
  /(?:__root|\$locale(?:\.user(?:\._auth(?:\.(?:login|reset-password)[^/]*)?)?)?)\.tsx(?:\?|$)/;

const SALES_LOADERS =
  /\$locale\.(?:pricing|subscription|user\._account\.referral)[./]/;

/**
 * TanStack calls page loaders at an address of their own, past the page gate.
 * Returns where to go instead when this visitor may not run the loader.
 */
export async function loaderSignIn(
  request: NextRequest,
  loaderFile: string,
): Promise<string | null> {
  if (SALES_LOADERS.test(loaderFile) && !(await isCreditSalesOn())) {
    return `/${defaultLocale}/${LIMITS_PAGE}`;
  }
  if (SIGN_IN_LOADERS.test(loaderFile) || (await isWebsiteOn())) {
    return null;
  }
  const logger = createEndpointLogger(false, defaultLocale);
  return (await signedInLeadId(request, defaultLocale, logger)) === null
    ? `/${defaultLocale}/user/login`
    : null;
}

/**
 * Pages of a module that is switched off. Without a website every address
 * leads to sign-in, without credit sales a price page leads to the limits.
 * Null hands the request on: the visitor may see the page, or it is an API
 * call, which the endpoint permissions decide (core/permissions/registry).
 */
export async function answerClosedPage(
  request: NextRequest,
  options: LanguageMiddlewareOptions,
): Promise<NextResponse | null> {
  const path = request.nextUrl.pathname;
  const isApi = path === "/api" || path.startsWith("/api/");
  if (isApi && !WEBSITE_API_ROUTES.test(path)) {
    return null;
  }
  const named = extractLocaleFromPath(path);
  const locale: CountryLanguage =
    detectLocale(request, options)?.locale ??
    Object.values(CountryLanguageValues).find((known) => known === named) ??
    options.defaultLocale;
  const logger = createEndpointLogger(false, locale);
  try {
    const page = pageOf(path);
    const limits =
      !isApi && SALES_PAGES.test(page) && !(await isCreditSalesOn())
        ? NextResponse.redirect(
            new URL(`/${locale}/${LIMITS_PAGE}`, publicOriginOf(request)),
            { status: 307, headers: PRIVATE_HEADERS },
          )
        : null;
    if (await isWebsiteOn()) {
      return limits;
    }
    if (isPublicRootDocumentPath(path)) {
      return rootDocument(path);
    }
    if (!named && STATIC_FILES.test(path)) {
      return null;
    }
    if (SIGN_IN_PAGES.test(page)) {
      return null;
    }
    if (isApi) {
      return (await signedInLeadId(request, locale, logger)) === null
        ? new NextResponse(null, { status: 404, headers: PRIVATE_HEADERS })
        : null;
    }
    const isWebsitePage = WEBSITE_PAGES.test(page);
    const origin = publicOriginOf(request);
    const signedIn = (await signedInLeadId(request, locale, logger)) !== null;
    if (signedIn && (limits || !isWebsitePage)) {
      return limits;
    }
    const target = signedIn
      ? `/${locale}/threads/private/new`
      : authPageHref(
          locale,
          "login",
          isWebsitePage ? null : `${path}${request.nextUrl.search}`,
        );
    return (
      (signedIn ? null : await idleSessionRedirect(request, locale, origin)) ??
      NextResponse.redirect(new URL(target, origin), {
        status: 307,
        headers: PRIVATE_HEADERS,
      })
    );
  } catch (error) {
    // The setting decides who may see a page, so an unknown setting shows none.
    logger.error("Could not read whether the website is on", parseError(error));
    return new NextResponse(pageRetryHtml(locale), {
      status: 503,
      headers: {
        ...PRIVATE_HEADERS,
        "Content-Type": "text/html; charset=utf-8",
        "Retry-After": "5",
      },
    });
  }
}
