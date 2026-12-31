/**
 * Public question pages: same site chrome (navbar and footer) as the story
 * pages. No route config: each page sets its own.
 */

import { refusedPagesOpen } from "next-vibe/agent/refusal-index/answers/preview";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { notFound } from "next-vibe/ui/lib/not-found";
import type { JSX, ReactNode } from "react";

import {
  type SiteLayoutData,
  tanstackLoader as siteLayoutLoader,
  TanstackPage as SiteLayoutPage,
} from "../story/layout";

export type RefusedLayoutData = SiteLayoutData;

export async function tanstackLoader({
  params,
}: {
  params: Promise<{ locale: CountryLanguage }>;
}): Promise<Omit<RefusedLayoutData, "children">> {
  if (!refusedPagesOpen()) {
    notFound();
  }
  return siteLayoutLoader({ params });
}

export function TanstackPage(props: RefusedLayoutData): JSX.Element {
  return <SiteLayoutPage {...props} />;
}

export default async function RefusedLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: CountryLanguage }>;
}): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data}>{children}</TanstackPage>;
}
