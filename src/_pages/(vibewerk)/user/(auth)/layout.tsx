import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX, ReactNode } from "react";

import { AccountPage } from "../../_components/account-page";
import { AccountPresentation } from "../_components/presentation";

interface LocaleParams {
  params: Promise<{ locale: CountryLanguage }>;
}

export interface AuthLayoutData {
  locale: CountryLanguage;
  children?: ReactNode;
}

export async function tanstackLoader({
  params,
}: LocaleParams): Promise<Omit<AuthLayoutData, "children">> {
  return { locale: (await params).locale };
}

export function TanstackPage({
  locale,
  children,
}: AuthLayoutData): JSX.Element {
  return (
    <AccountPage locale={locale} narrow>
      <AccountPresentation>{children}</AccountPresentation>
    </AccountPage>
  );
}

export default async function AuthLayout({
  children,
  params,
}: { children: ReactNode } & LocaleParams): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data}>{children}</TanstackPage>;
}
