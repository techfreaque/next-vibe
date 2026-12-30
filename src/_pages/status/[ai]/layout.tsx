/**
 * Navbar and footer of the public site: a visitor from a search has to see
 * whose page this is. The list on /status keeps its own frame.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX, ReactNode } from "react";

import {
  type SiteLayoutData,
  tanstackLoader as siteLayoutLoader,
  TanstackPage as SiteLayoutPage,
} from "../../story/layout";

export type AiStatusLayoutData = SiteLayoutData;

export async function tanstackLoader({
  params,
}: {
  params: Promise<{ locale: CountryLanguage }>;
}): Promise<Omit<AiStatusLayoutData, "children">> {
  return siteLayoutLoader({ params });
}

export function TanstackPage(props: AiStatusLayoutData): JSX.Element {
  return <SiteLayoutPage {...props} />;
}

export default async function AiStatusLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: CountryLanguage }>;
}): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data}>{children}</TanstackPage>;
}
