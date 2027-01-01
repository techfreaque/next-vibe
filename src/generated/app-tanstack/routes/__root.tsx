/// <reference types="vite/client" />
// import "next-vibe/ui/tanstack/global-css";

import { TanstackPage as RootLayout } from "@root-layout/layout";
import { rootViewport } from "@root-layout/layout-viewport";
import { createRootRoute, ErrorComponent, Outlet } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  resolvePageHead,
  viewportToHead,
} from "next-vibe/platforms/web/frameworks/tanstack-start/page-head";
import { Body } from "next-vibe/ui/components/body";
import { Head } from "next-vibe/ui/components/head";
import { Html } from "next-vibe/ui/components/html";
import { Scripts } from "next-vibe/ui/components/scripts";
import globalsUrl from "next-vibe/ui/globals.css?url";
import fontsUrl from "next-vibe/ui/tanstack/fonts/fonts.css?url";

import { SITE } from "@/generated/site/pages";

import { runPageLoader } from "../nextjs-compat-wrapper";

const loadLayout = createServerFn({ method: "GET" })
  .validator((data: { locale: string }) => data)
  .handler(async ({ data }) =>
    runPageLoader(async () => {
      const { generateMetadata, tanstackLoader } = await import(
        "@root-layout/layout"
      );
      const params = Promise.resolve({
        locale: data.locale as CountryLanguage,
      });
      const [layout, head] = await Promise.all([
        tanstackLoader({ params }),
        resolvePageHead([() => generateMetadata({ params })]),
      ]);
      return { layout, titles: head.meta.filter((tag) => "title" in tag) };
    }),
  );

export const Route = createRootRoute({
  staleTime: 0,
  loader: ({ location }) => {
    const locale = location.pathname.split("/")[1] ?? "";
    return loadLayout({ data: { locale } });
  },
  // Page-specific title/description/canonical/hreflang/OG/robots come from
  // each generated page route's head() (resolved from generateMetadata). The
  // layout's title stands in when a page reports "not found" and has no head.
  head: ({ loaderData }) => ({
    meta: [
      { charSet: "utf-8" },
      ...viewportToHead(rootViewport),
      ...(loaderData?.titles ?? []),
    ],
    links: [
      { rel: "stylesheet", href: globalsUrl },
      // Google's Inter/Noto files with next/font's @font-face rules: text
      // renders exactly as in the Next.js build.
      { rel: "stylesheet", href: fontsUrl },
      { rel: "icon", href: SITE.images.icon, type: "image/svg+xml" },
      { rel: "icon", href: SITE.images.iconFallback, sizes: "any" },
      { rel: "apple-touch-icon", href: SITE.images.touchIcon, sizes: "180x180" },
    ],
  }),
  errorComponent: ErrorComponent,
  shellComponent: function ShellComponent({ children }) {
    const loaded = Route.useLoaderData();
    if (loaded) {
      return <RootLayout {...loaded.layout}>{children}</RootLayout>;
    }

    // The router still renders its error or not-found child if the loader failed.
    return (
      <Html>
        <Head>{null}</Head>
        <Body>
          {children}
          <Scripts />
        </Body>
      </Html>
    );
  },
  component: () => <Outlet />,
});
