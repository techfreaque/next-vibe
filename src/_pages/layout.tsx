/* eslint-disable oxlint-plugin-jsx-capitalization/jsx-capitalization */

import "next-vibe/ui/global-css";

import type { Metadata, Viewport } from "next";
import type { AgentEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import {
  getAvailableChatModelCount,
  getAvailableChatProviderCount,
} from "next-vibe/agent/models/all-models";
import { coreEnv } from "next-vibe/core/env";
import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { htmlLang } from "next-vibe/core/i18n/core/language-utils";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import type { InstallationModuleId } from "next-vibe/core/installation-modules/catalog";
import { readDisabledModulesForScreens } from "next-vibe/core/installation-modules/store.server";
import { TIME_ZONE_COOKIE_NAME } from "next-vibe/core/utils/time-zone";
import {
  DOCUMENT_LEAD_TIMING_METRIC,
  VERIFIED_CRAWLER_TIMING_METRIC,
} from "next-vibe/logger/document-lead-timing";
import { createEndpointLogger } from "next-vibe/logger/server";
import { isGuestPageWithoutWebsite } from "next-vibe/platforms/web/middleware/closed-website";
import {
  LEADLESS_DOCUMENT_META_NAME,
  VERIFIED_CRAWLER_META_NAME,
} from "next-vibe/platforms/web/middleware/public-document";
import {
  isDegradedPublicDocument,
  isVerifiedCrawlerDocument,
} from "next-vibe/platforms/web/middleware/public-document.server";
import { Body } from "next-vibe/ui/components/body";
import { devanagari, inter } from "next-vibe/ui/components/font";
import { Head } from "next-vibe/ui/components/head";
import { Html } from "next-vibe/ui/components/html";
import { JsonLd, type JsonLdNode } from "next-vibe/ui/components/json-ld";
import { LinkTag } from "next-vibe/ui/components/link-tag";
import { Meta } from "next-vibe/ui/components/meta";
import { Outlet } from "next-vibe/ui/components/outlet";
import { Script } from "next-vibe/ui/components/script";
import { Scripts } from "next-vibe/ui/components/scripts";
import type { ThemePreference } from "next-vibe/ui/components/theme-provider";
import { FORM_SUBMIT_QUEUE_SCRIPT } from "next-vibe/ui/lib/form-submit-queue";
import { cookies, getPathname } from "next-vibe/ui/lib/headers";
import { notFound } from "next-vibe/ui/lib/not-found";
import type { JSX, ReactNode } from "react";

import {
  AUTH_TOKEN_COOKIE_NAME,
  LEAD_ID_COOKIE_NAME,
  SESSION_HINT_COOKIE_NAME,
} from "@/env/constants";
import { configScopedTranslation } from "@/env/i18n";
import { SITE, SITE_MODULES } from "@/generated/site/pages";
import { scopedTranslation } from "@/seo/i18n";
import {
  buildSiteStructuredData,
  isChatSite,
} from "@/seo/page-structured-data";
import { HintedSessionNotice } from "@/user/public/verify-email/hinted-session-notice";
import { SessionEmailBanner } from "@/user/public/verify-email/session-banner";
import { sessionNoticeRecipient } from "@/user/public/verify-email/session-notice";

import { RootProviders } from "./layout-shared";
import { rootViewport } from "./layout-viewport";

export const viewport: Viewport = rootViewport;

/**
 * Head script for cached public pages, which are one HTML for everyone:
 * marks <html data-signed-in> from the readable session hint
 * (middleware/document-hints.ts), and adds the verified-crawler /
 * leadless-document meta a dynamic render emits, read from the document's
 * navigation Server-Timing (proxy.ts).
 */
const DOCUMENT_HINTS_SCRIPT = `(function(){try{var d=document;if(new RegExp("(?:^|;\\\\s*)"+${JSON.stringify(SESSION_HINT_COOKIE_NAME)}+"=1(?:;|$)").test(d.cookie))d.documentElement.setAttribute("data-signed-in","");var t=(performance.getEntriesByType("navigation")[0]||{}).serverTiming||[],n=null;for(var i=0;i<t.length;i++){if(t[i].name===${JSON.stringify(VERIFIED_CRAWLER_TIMING_METRIC)})n=${JSON.stringify(VERIFIED_CRAWLER_META_NAME)};else if(t[i].name===${JSON.stringify(DOCUMENT_LEAD_TIMING_METRIC)}&&t[i].description==="degraded")n=${JSON.stringify(LEADLESS_DOCUMENT_META_NAME)}}if(n&&!d.querySelector('meta[name="'+n+'"]')){var e=d.createElement("meta");e.name=n;e.content="1";d.head.appendChild(e)}}catch(e){}})();`;

/**
 * Tells the server the browser's time zone, for the times it renders. Only
 * for people who are signed in: nobody else has times to read here.
 */
const TIME_ZONE_SCRIPT = `(function(){try{var z=Intl.DateTimeFormat().resolvedOptions().timeZone;if(/^[\\w+\\-/]+$/.test(z||""))document.cookie=${JSON.stringify(TIME_ZONE_COOKIE_NAME)}+"="+z+";path=/;max-age=31536000;samesite=lax"+(location.protocol==="https:"?";secure":"")}catch(e){}})();`;

interface RootLayoutMetaProps {
  params: Promise<{ locale: CountryLanguage }>;
}

/**
 * Generate metadata for the homepage with translations
 */
export async function generateMetadata({
  params,
}: RootLayoutMetaProps): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const modelCount = getAvailableChatModelCount(
    false,
    await getEnvAvailability(),
  );
  const siteName = configT("appName");
  // Pages without metadata of their own show this, "not found" for example.
  const words = isChatSite()
    ? {
        title: t("meta.defaultTitle"),
        category: t("meta.category"),
        description: t("meta.description", { modelCount }),
        imageAlt: t("meta.imageAlt"),
        keywords: [t("meta.keywords")],
      }
    : {
        title: siteName,
        category: siteName,
        description: configT("appDescription", { modelCount }),
        imageAlt: siteName,
        keywords: [siteName],
      };
  return metadataGenerator(locale, {
    path: "",
    ...words,
    image: `${envClient.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "")}${SITE.images.share}`,
    // No canonical/hreflang at layout level: a page without its own metadata
    // would inherit the home URL as canonical and be read as a duplicate of
    // it. Every indexable page sets its own via metadataGenerator.
    additionalMetadata: {
      alternates: null,
      robots: null,
      icons: {
        // SVG first, multi-size ICO fallback, opaque apple-touch icon.
        icon: [
          { url: SITE.images.icon, type: "image/svg+xml" },
          { url: SITE.images.iconFallback, sizes: "any" },
        ],
        apple: { url: SITE.images.touchIcon, sizes: "180x180" },
      },
      // Search Console / Bing Webmaster tokens, rendered on every page.
      // Read inline: the client build strips generateMetadata, but a helper
      // function would keep the server-only env import in the client bundle.
      verification: {
        ...(coreEnv.GOOGLE_SITE_VERIFICATION
          ? { google: coreEnv.GOOGLE_SITE_VERIFICATION }
          : {}),
        ...(coreEnv.BING_SITE_VERIFICATION
          ? { other: { "msvalidate.01": coreEnv.BING_SITE_VERIFICATION } }
          : {}),
      },
    },
  });
}

interface RootLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: CountryLanguage }>;
}

interface RootLayoutData {
  locale: CountryLanguage;
  structuredData: JsonLdNode | null;
  emailNotice: Awaited<ReturnType<typeof sessionNoticeRecipient>>;
  /** The server saw an auth cookie (false on static pages, rendered once). */
  sessionCookie: boolean;
  theme: ThemePreference;
  availability: AgentEnvAvailability;
  /** Empty on a first visit and on static pages, built without a database. */
  disabledModules: InstallationModuleId[];
  verifiedCrawler: boolean;
  reportWebVitals: boolean;
  children?: ReactNode;
}

export async function tanstackLoader({
  params,
}: {
  params: Promise<{ locale: CountryLanguage }>;
}): Promise<Omit<RootLayoutData, "children">> {
  const { locale } = await params;
  // Guard against bots hitting e.g. /favicon.png /chunk.js /sitemap.xml.gz
  // which Next.js routes to [locale]/... when no real static file exists.
  if (!/^[a-z]{2}-[A-Z]+$/.test(locale)) {
    notFound();
  }
  const jar = await cookies();
  const themeCookie = jar.get("theme_v2")?.value;
  const token = jar.get(AUTH_TOKEN_COOKIE_NAME)?.value;
  const emailNotice = token
    ? await sessionNoticeRecipient(token, locale)
    : null;
  const theme: ThemePreference =
    themeCookie === "light" || themeCookie === "system" ? themeCookie : "dark";
  const verifiedCrawler = await isVerifiedCrawlerDocument();
  // Static pages have no request and are built without a database.
  const closedToGuests =
    token === undefined &&
    (await isGuestPageWithoutWebsite(await getPathname()));
  // Crawlers and overloaded moments get the page without extra reads.
  const plainDocument = verifiedCrawler || (await isDegradedPublicDocument());
  const visitor =
    closedToGuests ||
    token !== undefined ||
    jar.get(LEAD_ID_COOKIE_NAME) !== undefined;
  if (visitor && !plainDocument) {
    // No page waits for it: until it is measured, prices are estimates.
    const { readAnswerAverages } =
      await import("@/credits/answer-averages-repository");
    void readAnswerAverages(createEndpointLogger(false, locale));
  }
  const availability = await getEnvAvailability();
  const disabledModules =
    visitor && !plainDocument
      ? await readDisabledModulesForScreens(createEndpointLogger(false, locale))
      : [];
  // The endpoint that takes them is part of this module.
  const reportWebVitals =
    !closedToGuests &&
    !plainDocument &&
    SITE_MODULES.includes("reports") &&
    !disabledModules.includes("reports");
  const structuredData = closedToGuests
    ? null
    : buildSiteStructuredData({
        locale,
        modelCount: getAvailableChatModelCount(false, availability),
        providerCount: getAvailableChatProviderCount(false, availability),
      });

  return {
    locale,
    structuredData,
    theme,
    availability,
    disabledModules,
    emailNotice,
    sessionCookie: token !== undefined,
    verifiedCrawler,
    reportWebVitals,
  };
}

export function TanstackPage({
  locale,
  structuredData,
  emailNotice,
  sessionCookie,
  theme,
  availability,
  disabledModules,
  verifiedCrawler,
  reportWebVitals,
  children,
}: RootLayoutData): JSX.Element {
  return (
    // "system" can't be resolved on the server: render dark, the head theme
    // script swaps to the OS scheme before first paint.
    <Html
      lang={htmlLang(locale)}
      dir="ltr"
      className={`${theme === "light" ? "light" : "dark"} ${inter.variable} ${devanagari.variable}`.trim()}
      suppressHydrationWarning
    >
      <Head>
        {verifiedCrawler && (
          <Meta name={VERIFIED_CRAWLER_META_NAME} content="1" />
        )}
        {/* The browser default, stated for browsers that still send full
            URLs to other sites. */}
        <Meta name="referrer" content="strict-origin-when-cross-origin" />
        <LinkTag rel="manifest" href={`/api/${locale}/manifest`} />
        {/* Sync cookie → localStorage before next-themes reads it, preventing theme flash */}
        {SITE.theme !== "device" && (
          <Script
            id="theme-sync"
            dangerouslySetInnerHTML={{
              __html: `(function(){try{var m=document.cookie.match(/(?:^|;\\s*)theme_v2=(light|dark|system)/);if(m)localStorage.setItem('theme_v2',m[1]);}catch(e){}})();`,
            }}
          />
        )}
        {sessionCookie && (
          <Script
            id="time-zone"
            dangerouslySetInnerHTML={{ __html: TIME_ZONE_SCRIPT }}
          />
        )}
        {/* Static pages are one HTML for everyone: restore the visitor's
            session chrome and document markers before first paint. */}
        <Script
          id="document-hints"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: DOCUMENT_HINTS_SCRIPT }}
        />
        <Script
          id="form-submit-queue"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: FORM_SUBMIT_QUEUE_SCRIPT }}
        />
      </Head>
      <Body>
        <RootProviders
          locale={locale}
          theme={theme}
          availability={availability}
          disabledModules={disabledModules}
          reportWebVitals={reportWebVitals}
        >
          {emailNotice ? (
            <SessionEmailBanner
              key={emailNotice.user.id + emailNotice.email}
              {...emailNotice}
              locale={locale}
            />
          ) : (
            !sessionCookie && <HintedSessionNotice locale={locale} />
          )}
          <Outlet>{children}</Outlet>
        </RootProviders>
        <Scripts />
        {structuredData && (
          <JsonLd id="structured-data" data={structuredData} />
        )}
      </Body>
    </Html>
  );
}

export default async function RootLayoutServer({
  children,
  params,
}: RootLayoutProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data}>{children}</TanstackPage>;
}
