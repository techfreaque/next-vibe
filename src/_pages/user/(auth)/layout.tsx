import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { isWebsiteOn } from "next-vibe/core/installation-modules/store.server";
import { identityEnv } from "next-vibe/identity/env";
import { isInstallerManagedLocalCopy } from "next-vibe/identity/setup-state";
import { PageLayout } from "next-vibe/ui/components/page-layout";
import type { JSX, ReactNode } from "react";

import { AuthShell } from "@/user/public/auth-shell";

export interface AuthLayoutData {
  locale: CountryLanguage;
  hideBackToHome?: boolean;
  hideLegalLinks?: boolean;
  children?: ReactNode;
}

interface LocaleParams {
  params: Promise<{ locale: CountryLanguage }>;
}

export async function tanstackLoader({
  params,
}: LocaleParams): Promise<Omit<AuthLayoutData, "children">> {
  const { locale } = await params;
  const websiteOn = await isWebsiteOn();
  const installerCopy = isInstallerManagedLocalCopy({
    nodeEnv: coreEnv.NODE_ENV,
    vibeMode: coreEnv.NEXT_PUBLIC_VIBE_MODE,
    setupState: identityEnv.VIBE_SETUP_STATE,
    devQuickLogin: identityEnv.VIBE_DEV_QUICK_LOGIN,
  });
  return {
    locale,
    hideBackToHome: installerCopy || !websiteOn,
    hideLegalLinks: !websiteOn,
  };
}

export function TanstackPage({
  children,
  locale,
  hideBackToHome = false,
  hideLegalLinks = false,
}: AuthLayoutData): JSX.Element {
  return (
    <PageLayout scrollable={true}>
      <AuthShell
        locale={locale}
        hideBackToHome={hideBackToHome}
        hideLegalLinks={hideLegalLinks}
      >
        {children}
      </AuthShell>
    </PageLayout>
  );
}

export default async function AuthLayout({
  children,
  params,
}: {
  children: ReactNode;
} & LocaleParams): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data}>{children}</TanstackPage>;
}
