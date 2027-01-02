export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { coreEnv } from "next-vibe/core/env";
import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  metadataGenerator,
  NOINDEX_FOLLOW_ROBOTS,
} from "next-vibe/core/i18n/core/metadata";
import { isWebsiteOn } from "next-vibe/core/installation-modules/store.server";
import { Environment } from "next-vibe/env/env-util";
import { scopedTranslation as authTranslation } from "next-vibe/identity/auth/i18n";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { identityEnv } from "next-vibe/identity/env";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  SESSION_IDLE_LOGIN_PARAM,
  SESSION_IDLE_LOGIN_VALUE,
} from "next-vibe/identity/session/idle";
import { isInstallerManagedLocalCopy } from "next-vibe/identity/setup-state";
import { UserRepository } from "next-vibe/identity/user/repository";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { Alert, AlertDescription } from "next-vibe/ui/components/alert";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { redirect } from "next-vibe/ui/lib/redirect";
import type { JSX } from "react";

import { configScopedTranslation } from "@/env/i18n";
import { DEV_SEED_PASSWORD, DEV_SEED_USERS } from "@/user/dev-seed-users";
import { signedInPath } from "@/user/public/login/account-start";
import { safeCallbackPath } from "@/user/public/login/callback-url";
import { scopedTranslation as loginScopedTranslation } from "@/user/public/login/i18n";
import { LoginForm } from "@/user/public/login/page-form";
import type { LoginOptions } from "@/user/public/login/repository";
import { LoginRepository } from "@/user/public/login/repository";

import { scopedTranslation as pageT } from "./i18n";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
  searchParams: Promise<{
    callbackUrl?: string;
    email?: string;
    [SESSION_IDLE_LOGIN_PARAM]?: string;
  }>;
}

export interface LoginPageData {
  locale: CountryLanguage;
  /** Same-site path to land on after login (e.g. the referral page). */
  callbackUrl: string | undefined;
  /** Email to prefill (the desktop installer opens the page with the admin email). */
  prefillEmail: string;
  sessionExpired: boolean;
  /** Installer-managed local copies and installations without a website have no sign-up. */
  hideSignUp: boolean;
  user: JwtPayloadType | null;
  loginOptions: LoginOptions | null;
  errorMessage: string | null;
  devSeedPassword: string | null;
  devSeedUsers: typeof DEV_SEED_USERS | null;
  platform: Platform;
}

/**
 * Generate metadata for the Login page with translations
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = pageT.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  return metadataGenerator(locale, {
    path: "user/login",
    title: t("meta.title", { appName }),
    description: t("meta.description", { appName }),
    category: t("meta.category"),
    image:
      "https://images.unsplash.com/photo-1611926653458-09294b3142bf?q=80&w=1200&h=630&auto=format&fit=crop",
    imageAlt: t("meta.imageAlt"),
    keywords: [t("meta.keywords", { appName })],
    additionalMetadata: {
      // Auth form: crawlable (every nav bar links it), never indexed.
      robots: NOINDEX_FOLLOW_ROBOTS,
      openGraph: {
        title: t("meta.ogTitle", { appName }),
        description: t("meta.ogDescription", { appName }),
        url: `${envClient.NEXT_PUBLIC_APP_URL}/${locale}/user/login`,
        type: "website",
        images: [
          {
            url: "https://images.unsplash.com/photo-1611926653458-09294b3142bf?q=80&w=1200&h=630&auto=format&fit=crop",
            width: 1200,
            height: 630,
            alt: t("meta.imageAlt"),
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: t("meta.twitterTitle", { appName }),
        description: t("meta.twitterDescription"),
        images: [
          "https://images.unsplash.com/photo-1611926653458-09294b3142bf?q=80&w=1200&h=630&auto=format&fit=crop",
        ],
      },
    },
  });
}

export async function tanstackLoader({
  params,
  searchParams,
}: Props): Promise<LoginPageData> {
  const { locale } = await params;
  const search = await searchParams;
  const { callbackUrl: rawCallbackUrl, email: rawEmail } = search;
  const sessionExpired =
    search[SESSION_IDLE_LOGIN_PARAM] === SESSION_IDLE_LOGIN_VALUE;
  const prefillEmail =
    typeof rawEmail === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)
      ? rawEmail.slice(0, 254)
      : "";
  // Same-site paths only: a raw value was an open redirect after login.
  const callbackUrl = safeCallbackPath(rawCallbackUrl) ?? undefined;
  const { t } = pageT.scopedT(locale);
  const { t: loginT } = loginScopedTranslation.scopedT(locale);
  const logger = createEndpointLogger(false, locale);
  const hideSignUp =
    isInstallerManagedLocalCopy({
      nodeEnv: coreEnv.NODE_ENV,
      vibeMode: coreEnv.NEXT_PUBLIC_VIBE_MODE,
      setupState: identityEnv.VIBE_SETUP_STATE,
      devQuickLogin: identityEnv.VIBE_DEV_QUICK_LOGIN,
    }) || !(await isWebsiteOn());

  // Check if user is already logged in using repository-first pattern
  // Allow both PUBLIC and CUSTOMER roles for login page
  const verifiedUserResponse = await UserRepository.getUserByAuth(
    { roles: [UserRole.PUBLIC, UserRole.CUSTOMER] },
    locale,
    logger,
  );

  // Redirect if already authenticated (not public)
  if (
    verifiedUserResponse.success &&
    verifiedUserResponse.data &&
    !verifiedUserResponse.data.isPublic
  ) {
    const userId = verifiedUserResponse.data.id;
    if (userId) {
      if (callbackUrl) {
        redirect(callbackUrl);
      }
      redirect(`/${locale}${signedInPath()}`);
    }
  }

  // Get login options
  const loginOptionsResponse = await LoginRepository.getLoginOptions(
    logger,
    loginT,
  );
  if (!loginOptionsResponse.success) {
    return {
      locale,
      callbackUrl,
      prefillEmail,
      sessionExpired,
      hideSignUp,
      user: null,
      loginOptions: null,
      errorMessage: loginOptionsResponse.message,
      devSeedPassword: null,
      devSeedUsers: null,
      platform: Platform.NEXT_PAGE,
    };
  }
  if (!verifiedUserResponse.success) {
    return {
      locale,
      callbackUrl,
      prefillEmail,
      sessionExpired,
      hideSignUp,
      user: null,
      loginOptions: loginOptionsResponse.data,
      errorMessage: t("errors.failedToLoadBrowserIdentity"),
      devSeedPassword: null,
      devSeedUsers: null,
      platform: Platform.NEXT_PAGE,
    };
  }

  // Seeded quick-login only on dev servers that keep it on (an installed copy
  // sets VIBE_DEV_QUICK_LOGIN=false and signs in with its own admin login).
  const quickLogin =
    coreEnv.NODE_ENV === Environment.DEVELOPMENT &&
    identityEnv.VIBE_DEV_QUICK_LOGIN;
  const devSeedPassword = quickLogin ? DEV_SEED_PASSWORD : null;
  const devSeedUsers = quickLogin ? DEV_SEED_USERS : null;

  return {
    locale,
    callbackUrl,
    prefillEmail,
    sessionExpired,
    hideSignUp,
    user: verifiedUserResponse.data,
    loginOptions: loginOptionsResponse.data,
    errorMessage: null,
    devSeedPassword,
    devSeedUsers,
    platform: Platform.NEXT_PAGE,
  };
}

export function TanstackPage({
  locale,
  callbackUrl,
  prefillEmail,
  sessionExpired,
  hideSignUp,
  user,
  loginOptions,
  errorMessage,
  devSeedPassword,
  devSeedUsers,
  platform,
}: LoginPageData): JSX.Element {
  const { t } = pageT.scopedT(locale);

  if (errorMessage || !loginOptions || !user) {
    return <Div>{errorMessage ?? t("errors.failedToLoadBrowserIdentity")}</Div>;
  }

  return (
    <Div className="w-full">
      {sessionExpired && (
        <Alert className="mb-4">
          <AlertDescription>
            {authTranslation.scopedT(locale).t("errors.idleSession")}
          </AlertDescription>
        </Alert>
      )}
      {prefillEmail && (
        <Div className="mb-6 rounded-xl border border-primary/30 bg-primary/5 p-4">
          <P className="font-semibold text-foreground">
            {t("installer.title")}
          </P>
          <P className="mt-1 text-sm text-muted-foreground">
            {t("installer.body")}
          </P>
        </Div>
      )}
      <LoginForm
        locale={locale}
        callbackUrl={callbackUrl}
        prefillEmail={prefillEmail}
        hideSignUp={hideSignUp}
        user={user}
        devSeedPassword={devSeedPassword}
        devSeedUsers={devSeedUsers}
        platform={platform}
      />
    </Div>
  );
}

/**
 * Login Page Component
 */
export default async function LoginPage({
  params,
  searchParams,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params, searchParams });
  return <TanstackPage {...data} />;
}
