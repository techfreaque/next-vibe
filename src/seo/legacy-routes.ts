/**
 * Permanent redirects for URLs search engines still crawl: the pre-/story
 * route structure (/<locale>/about-us, /login, /contact, ...) and bare locale
 * roots (/de-US -> /de-DE/story). The web middleware resolves them in the
 * same hop as the locale redirect, so no URL ever takes two redirects.
 *
 * Public targets go to the canonical SEO locale (de-PL/about-us ->
 * de-DE/story/about-us): those pages canonicalize there anyway. App targets
 * (login, chat) keep the visitor's locale, which carries their region and
 * currency.
 */

import { parseSkillId } from "next-vibe/agent/chat/slugify";
import { isCreateKind } from "next-vibe/agent/media/media-studio/create-kinds";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { canonicalSeoLocale } from "next-vibe/core/i18n/core/seo-locales";
import { hasPage } from "next-vibe/core/site/has-page";
import { SETUP_PATH_SEGMENT } from "next-vibe/identity/setup-state";

interface LegacyRoute {
  /** Locale-less target path without a leading slash. */
  target: string;
  /** Indexable public page: redirect to the canonical SEO locale. */
  canonical: boolean;
  permanentWithoutLocale?: boolean;
}

/** Exact old paths (locale-less, no slashes at either end). */
const EXACT_ROUTES: Readonly<Record<string, LegacyRoute>> = {
  "about-us": { target: "story/about-us", canonical: true },
  imprint: { target: "story/imprint", canonical: true },
  "terms-of-service": { target: "story/terms-of-service", canonical: true },
  "privacy-policy": { target: "story/privacy-policy", canonical: true },
  careers: { target: "story/careers", canonical: true },
  framework: { target: "story/framework", canonical: true },
  "self-host": { target: "story/self-host", canonical: true },
  blog: { target: "story/blog", canonical: true },
  contact: { target: "help", canonical: true },
  faq: { target: "help", canonical: true },
  pricing: { target: "subscription/overview", canonical: true },
  subscription: { target: "subscription/overview", canonical: true },
  "story/compare": {
    target: "story/compare/uncensored-ai-platforms",
    canonical: true,
  },
  "story/referral": { target: "story/earn", canonical: true },
  "story/models": { target: "models", canonical: true },
  "story/login": { target: "user/login", canonical: false },
  "story/docs": { target: "story/framework", canonical: true },
  "story/blog/i-got-fired": { target: "story/blog", canonical: true },
  "story/blog/repository": { target: "story/framework", canonical: true },
  "story/blog/definition": { target: "story/framework", canonical: true },
  v1: { target: "docs/api", canonical: true },
  login: { target: "user/login", canonical: false },
  install: { target: SETUP_PATH_SEGMENT, canonical: false },
  signup: { target: "user/signup", canonical: false },
  register: { target: "user/signup", canonical: false },
  "reset-password": { target: "user/reset-password", canonical: false },
  chat: { target: "threads/incognito/new", canonical: false },
};

/** Old path prefixes: every path below them goes to one page. */
const PREFIX_ROUTES: readonly (readonly [string, LegacyRoute])[] = [
  ["story/docs/", { target: "story/framework", canonical: true }],
  // API reference paths quoted in docs text (/v1/audio, /v1/media/...).
  ["v1/", { target: "docs/api", canonical: true }],
];

const RETIRED_SKILL_PREVIEWS = new Set([
  "test-skill-high-vote-published",
  "test-skill-layout-preview-bot",
]);

/** The page of a retired preview, or of one of its variants (`<slug>__<id>`). */
function isRetiredSkillPreview(rest: string): boolean {
  const [section, id, extra] = rest.split("/");
  return (
    section === "skill" &&
    id !== undefined &&
    extra === undefined &&
    RETIRED_SKILL_PREVIEWS.has(parseSkillId(id).skillId)
  );
}

/** Next route groups leaked into old links: /user/(account)/referral. */
const ROUTE_GROUP_SEGMENT = /\/(?:\(|%28)[a-z-]+(?:\)|%29)(?=\/)/gi;

/** Only to pages the active site has: another site may use the old path itself. */
function findLegacyRoute(rest: string): LegacyRoute | null {
  const route = matchLegacyRoute(rest);
  return route !== null && hasPage(route.target) ? route : null;
}

function matchLegacyRoute(rest: string): LegacyRoute | null {
  const [section, kind, extra] = rest.split("/");
  if (
    section === "create" ||
    (section === "media-studio" && extra !== undefined)
  ) {
    return {
      target:
        kind && isCreateKind(kind) ? `media-studio/${kind}` : "media-studio",
      canonical: false,
      permanentWithoutLocale: true,
    };
  }
  const exact = EXACT_ROUTES[rest];
  if (exact) {
    return exact;
  }
  for (const [prefix, route] of PREFIX_ROUTES) {
    if (rest.startsWith(prefix)) {
      return route;
    }
  }
  if (/^user\/(?:\(|%28)/i.test(rest)) {
    const target = rest.replace(ROUTE_GROUP_SEGMENT, "");
    return target === rest ? null : { target, canonical: false };
  }
  return null;
}

export function legacyRedirectIsPermanent(rest: string): boolean {
  return findLegacyRoute(rest)?.permanentWithoutLocale ?? false;
}

export interface CanonicalRedirectOptions {
  /** A bare locale root lands on the story page (guests on the web build). */
  storyHome: boolean;
  /** Production GET/HEAD requests for removed dev-only preview URLs. */
  retiredSkillPreviews?: boolean;
}

/**
 * Where `/<locale>/<rest>` must permanently redirect to, or null when the
 * path is served as is. `rest` is the path after the locale, without slashes
 * at either end ("" for a bare locale root).
 */
export function legacyRedirectPath(
  locale: CountryLanguage,
  rest: string,
  { storyHome, retiredSkillPreviews }: CanonicalRedirectOptions,
): string | null {
  if (rest === "") {
    return storyHome ? `/${canonicalSeoLocale(locale)}/story` : null;
  }
  if (retiredSkillPreviews && isRetiredSkillPreview(rest)) {
    return `/${canonicalSeoLocale(locale)}/skills`;
  }
  const route = findLegacyRoute(rest);
  if (!route) {
    return null;
  }
  const targetLocale = route.canonical ? canonicalSeoLocale(locale) : locale;
  return `/${targetLocale}/${route.target}`;
}

/** Path after the locale segment, without slashes at either end. */
/**
 * A localized page path (`/<locale>/<rest>`) that only ever redirects, so no
 * document is served at it and a browser never sends it as a Referer (its
 * fetches carry the redirect target). Such a Referer was written by a script
 * (prod Wo8Z9MD1rt73AIiK 2026-12-20: GET threads/None/messages with Referer
 * /en-GLOBAL/chat, which 308s to /threads/incognito/new).
 */
export function isRedirectOnlyPagePath(pathname: string): boolean {
  const match = /^\/[a-z]{2}-[A-Za-z]+(?:\/(.*))?$/.exec(pathname);
  if (!match) {
    return false;
  }
  const rest = (match[1] ?? "").replace(/\/+$/, "");
  return rest !== "" && findLegacyRoute(rest) !== null;
}

export function pathAfterLocale(path: string, locale: CountryLanguage): string {
  const prefix = `/${locale}`;
  const rest = path.startsWith(prefix) ? path.slice(prefix.length) : path;
  return rest.replace(/^\/+|\/+$/g, "");
}
