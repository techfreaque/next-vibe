export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  metadataGenerator,
  NOINDEX_FOLLOW_ROBOTS,
} from "next-vibe/core/i18n/core/metadata";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { UserRepository } from "next-vibe/identity/user/repository";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { redirect } from "next-vibe/ui/lib/redirect";
import type { JSX } from "react";

import { configScopedTranslation } from "@/env/i18n";
import { signedInPath } from "@/user/public/login/account-start";
import { safeCallbackPath } from "@/user/public/login/callback-url";
import SignUpForm from "@/user/public/signup/page-form";

import { scopedTranslation as pageT } from "./i18n";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
  searchParams?: Promise<Record<string, string | undefined>>;
}

export interface SignUpPageData {
  locale: CountryLanguage;
  user: JwtPayloadType | null;
  initialReferralCode: string | null;
  /** Same-site path to land on after signup (e.g. the referral page). */
  callbackUrl: string | null;
  platform: Platform;
}

/**
 * Generate metadata for the Signup page with translations
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = pageT.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  return metadataGenerator(locale, {
    path: "user/signup",
    title: t("meta.title", { appName }),
    description: t("meta.description", { appName }),
    category: t("meta.category"),
    image:
      "https://images.unsplash.com/photo-1579547945413-497e1b99dac0?q=80&w=1200&h=630&auto=format&fit=crop",
    imageAlt: t("meta.imageAlt", { appName }),
    keywords: [t("meta.keywords", { appName })],
    additionalMetadata: {
      // Auth form: crawlable (every nav bar links it), never indexed.
      robots: NOINDEX_FOLLOW_ROBOTS,
      openGraph: {
        title: t("meta.ogTitle", { appName }),
        description: t("meta.ogDescription", { appName }),
        url: `${envClient.NEXT_PUBLIC_APP_URL}/${locale}/user/signup`,
        type: "website",
        images: [
          {
            url: "https://images.unsplash.com/photo-1579547945413-497e1b99dac0?q=80&w=1200&h=630&auto=format&fit=crop",
            width: 1200,
            height: 630,
            alt: t("meta.imageAlt", { appName }),
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: t("meta.twitterTitle", { appName }),
        description: t("meta.twitterDescription", { appName }),
        images: [
          "https://images.unsplash.com/photo-1579547945413-497e1b99dac0?q=80&w=1200&h=630&auto=format&fit=crop",
        ],
      },
    },
  });
}

export async function tanstackLoader({
  params,
  searchParams,
}: Props): Promise<SignUpPageData> {
  const { locale } = await params;
  const search = searchParams ? await searchParams : {};
  const ref = search["ref"];
  const initialReferralCode =
    typeof ref === "string" && /^[\w-]{1,64}$/.test(ref) ? ref : null;
  const callbackUrl = safeCallbackPath(search["callbackUrl"]);

  const logger = createEndpointLogger(false, locale);
  // PUBLIC must be allowed: guests and verified crawlers (no lead) land here,
  // and a CUSTOMER-only lookup refused them with "Public user is not allowed".
  const user = await UserRepository.getUserByAuth(
    { roles: [UserRole.PUBLIC, UserRole.CUSTOMER] },
    locale,
    logger,
  );

  // Only redirect if user is authenticated and not a public user
  if (user.success && !user.data.isPublic) {
    redirect(callbackUrl ?? `/${locale}${signedInPath()}`);
  }

  if (!user.success) {
    return {
      locale,
      user: null,
      initialReferralCode: null,
      callbackUrl,
      platform: Platform.NEXT_PAGE,
    };
  }

  return {
    locale,
    user: user.data,
    initialReferralCode,
    callbackUrl,
    platform: Platform.NEXT_PAGE,
  };
}

export function TanstackPage({
  locale,
  user,
  initialReferralCode,
  callbackUrl,
  platform,
}: SignUpPageData): JSX.Element {
  const { t } = pageT.scopedT(locale);

  if (!user) {
    return <Div>{t("errors.failedToLoadBrowserIdentity")}</Div>;
  }

  return (
    <SignUpForm
      locale={locale}
      initialReferralCode={initialReferralCode}
      callbackUrl={callbackUrl}
      user={user}
      platform={platform}
    />
  );
}

/**
 * Signup Page Component
 * Fully definition-driven using EndpointsPage
 */
export default async function SignUpPage({
  params,
  searchParams,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params, searchParams });
  return <TanstackPage {...data} />;
}
