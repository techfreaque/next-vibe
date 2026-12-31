import "server-only";

import { type NextRequest, NextResponse } from "next-vibe/ui/lib/request";

import {
  type CountryLanguage,
  CountryLanguageValues,
  defaultLocale,
} from "../../../core/i18n/core/config";
import {
  getPageModule,
  type InstallationModuleId,
  isAroundGuestPage,
  isGuestPage,
  pagesOffTo,
} from "../../../core/installation-modules/catalog";
import {
  isWebsiteOn,
  readInstallationModulePolicy,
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

/** The address without its locale, as the catalogue of modules writes it. */
function pageOf(path: string): string {
  const page = path.replace(/^\/[a-z]{2}(?:-[a-z]+)?(?=\/|$)/i, "");
  return page.replace(/\/+$/, "") || "/";
}

/** One of the few pages for guests on an installation that has no website. */
export async function isGuestPageWithoutWebsite(
  path: string,
): Promise<boolean> {
  return isGuestPage(pageOf(path)) && !(await isWebsiteOn());
}

/** Routes without a definition that serve guests: no permission check runs there. */
export const WEBSITE_API_ROUTES =
  /^\/api\/[^/]+\/(?:leads\/tracking\/pixel|vibe\/platforms\/ai\/skills\/)/;

/** App icons, scripts and styles: the sign-in page needs them too. */
const STATIC_FILES =
  /^\/(?:_next\/.*|.*\.(?:ico|png|jpe?g|svg|css|js|woff2?|ttf|eot))$/;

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

/** Where the page leads because its module is off, null while it exists. */
function closedPageTarget(
  page: string,
  disabled: ReadonlySet<InstallationModuleId>,
): string | null {
  const owner = getPageModule(page);
  return owner !== undefined && disabled.has(owner) ? pagesOffTo(owner) : null;
}

/** `$locale.user._auth.login.index.tsx` is the page `/user/login`. */
function pageOfLoader(file: string): { page: string; isLayout: boolean } {
  const segments = (file.split("?")[0] ?? "")
    .replace(/^.*\//, "")
    .replace(/\.tsx$/, "")
    .split(".")
    .filter((part) => part !== "$locale" && !part.startsWith("_"));
  const last = segments.at(-1);
  return {
    page: `/${segments
      .filter((part) => part !== "index")
      .map((part) => (part.startsWith("$") ? `[${part.slice(1)}]` : part))
      .join("/")}`,
    isLayout: last !== "index" && last !== "$",
  };
}

/**
 * TanStack calls page loaders at an address of their own, past the page gate.
 * Returns where to go instead when this visitor may not run the loader.
 */
export async function loaderSignIn(
  request: NextRequest,
  loaderFile: string,
): Promise<string | null> {
  const { page, isLayout } = pageOfLoader(loaderFile);
  // The page inside a layout is asked on its own.
  if (isLayout && isAroundGuestPage(page)) {
    return null;
  }
  const { disabled } = await readInstallationModulePolicy();
  const isClosed =
    disabled.has("website") &&
    !isGuestPage(page) &&
    (await signedInLeadId(
      request,
      defaultLocale,
      createEndpointLogger(false, defaultLocale),
    )) === null;
  const target = isClosed ? "/user/login" : closedPageTarget(page, disabled);
  return target === null ? null : `/${defaultLocale}${target}`;
}

/**
 * Pages of modules that are off lead where the module says. Without a website
 * a guest reaches sign-in and pages with a secret in their link, nothing else.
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
    const { disabled } = await readInstallationModulePolicy();
    const page = pageOf(path);
    const target = isApi ? null : closedPageTarget(page, disabled);
    const origin = publicOriginOf(request);
    const leadTo = (address: string): NextResponse =>
      NextResponse.redirect(new URL(address, origin), {
        status: 307,
        headers: PRIVATE_HEADERS,
      });
    if (disabled.has("website")) {
      if (isPublicRootDocumentPath(path)) {
        return rootDocument(path);
      }
      if (!named && STATIC_FILES.test(path)) {
        return null;
      }
      const isOpen =
        (!isApi && isGuestPage(page)) ||
        (await signedInLeadId(request, locale, logger)) !== null;
      if (!isOpen) {
        return isApi
          ? new NextResponse(null, { status: 404, headers: PRIVATE_HEADERS })
          : ((await idleSessionRedirect(request, locale, origin)) ??
              leadTo(
                authPageHref(
                  locale,
                  "login",
                  getPageModule(page) === "website"
                    ? null
                    : `${path}${request.nextUrl.search}`,
                ),
              ));
      }
    }
    return target === null ? null : leadTo(`/${locale}${target}`);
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
