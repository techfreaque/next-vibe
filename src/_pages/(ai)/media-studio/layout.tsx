/**
 * Create pages layout (image, video, music, speech, transcription) - same
 * site chrome (navbar + footer) as the story and model pages.
 */

export const dynamic = "force-dynamic";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX, ReactNode } from "react";

import {
  type SiteLayoutData,
  tanstackLoader as siteLayoutLoader,
  TanstackPage as SiteLayoutPage,
} from "@/_pages/(unbottled)/story/layout";

export type CreateLayoutData = SiteLayoutData;

export async function tanstackLoader({
  params,
}: {
  params: Promise<{ locale: CountryLanguage }>;
}): Promise<Omit<CreateLayoutData, "children">> {
  return siteLayoutLoader({ params });
}

export function TanstackPage(props: CreateLayoutData): JSX.Element {
  return <SiteLayoutPage {...props} />;
}

export default async function CreateLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: CountryLanguage }>;
}): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data}>{children}</TanstackPage>;
}
