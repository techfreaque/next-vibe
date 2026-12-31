import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX, ReactNode } from "react";

import { LoginPresentationProvider } from "@/user/public/login/presentation-context";

import { AccountPage } from "../../_components/account-page";
import { scopedTranslation } from "../../cloud/i18n";

const LEGAL_PATHS = { terms: "terms", privacy: "privacy" };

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
      <LoginPresentationProvider
        intro={scopedTranslation.scopedT(locale).t("account.intro")}
        accountOnly
        legalPaths={LEGAL_PATHS}
      >
        {children}
      </LoginPresentationProvider>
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
