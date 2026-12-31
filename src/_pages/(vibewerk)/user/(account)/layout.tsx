import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX, ReactNode } from "react";

import { SiteFrame } from "../../_components/frame";

interface LocaleParams {
  params: Promise<{ locale: CountryLanguage }>;
}

export interface AccountLayoutData {
  locale: CountryLanguage;
  children?: ReactNode;
}

export async function tanstackLoader({
  params,
}: LocaleParams): Promise<Omit<AccountLayoutData, "children">> {
  return { locale: (await params).locale };
}

export function TanstackPage({
  locale,
  children,
}: AccountLayoutData): JSX.Element {
  return <SiteFrame locale={locale}>{children}</SiteFrame>;
}

export default async function AccountLayout({
  children,
  params,
}: { children: ReactNode } & LocaleParams): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data}>{children}</TanstackPage>;
}
