export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  metadataGenerator,
  NOINDEX_FOLLOW_ROBOTS,
} from "next-vibe/core/i18n/core/metadata";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { UserRepository } from "next-vibe/identity/user/repository";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { redirect } from "next-vibe/ui/lib/redirect";
import type { JSX } from "react";

import { configScopedTranslation } from "@/env/i18n";
import { signedInPath } from "@/user/public/login/account-start";
import ResetPasswordForm from "@/user/public/reset-password/request/page-form";

import { scopedTranslation as pageT } from "./i18n";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export interface ResetPasswordPageData {
  locale: CountryLanguage;
  user: JWTPublicPayloadType | null;
  errorMessage: string | null;
  platform: Platform;
}

/**
 * Generate metadata for the Reset Password page with translations
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = pageT.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  return metadataGenerator(locale, {
    path: "user/reset-password",
    title: t("meta.passwordReset.title", { appName }),
    description: t("meta.passwordReset.description", { appName }),
    category: t("meta.passwordReset.category"),
    image:
      "https://images.unsplash.com/photo-1563013544-824ae1b704d3?q=80&w=1200&h=630&auto=format&fit=crop",
    imageAlt: t("meta.passwordReset.imageAlt"),
    keywords: [t("meta.passwordReset.keywords", { appName })],
    additionalMetadata: {
      // Auth form: crawlable (every nav bar links it), never indexed.
      robots: NOINDEX_FOLLOW_ROBOTS,
      openGraph: {
        title: t("meta.passwordReset.title", { appName }),
        description: t("meta.passwordReset.description", { appName }),
        url: `${envClient.NEXT_PUBLIC_APP_URL}/${locale}/user/reset-password`,
        type: "website",
        images: [
          {
            url: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?q=80&w=1200&h=630&auto=format&fit=crop",
            width: 1200,
            height: 630,
            alt: t("meta.passwordReset.imageAlt"),
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: t("meta.passwordReset.title", { appName }),
        description: t("meta.passwordReset.description", { appName }),
        images: [
          "https://images.unsplash.com/photo-1563013544-824ae1b704d3?q=80&w=1200&h=630&auto=format&fit=crop",
        ],
      },
    },
  });
}

export async function tanstackLoader({
  params,
}: Props): Promise<ResetPasswordPageData> {
  const { locale } = await params;
  const { t } = pageT.scopedT(locale);

  const logger = createEndpointLogger(false, locale);
  // PUBLIC must be allowed: logged-out visitors and verified crawlers land here,
  // and a CUSTOMER-only lookup refuses them with "Public user is not allowed".
  const verifiedUserResponse = await UserRepository.getUserByAuth(
    { roles: [UserRole.PUBLIC, UserRole.CUSTOMER] },
    locale,
    logger,
  );
  const user = verifiedUserResponse.success
    ? verifiedUserResponse.data
    : undefined;

  // Redirect to dashboard if already authenticated
  if (user && !user.isPublic) {
    redirect(`/${locale}${signedInPath()}`);
  }

  if (!user) {
    return {
      locale,
      user: null,
      errorMessage: verifiedUserResponse.success
        ? t("errors.unknown")
        : verifiedUserResponse.message,
      platform: Platform.NEXT_PAGE,
    };
  }

  return { locale, user, errorMessage: null, platform: Platform.NEXT_PAGE };
}

export function TanstackPage({
  locale,
  user,
  errorMessage,
  platform,
}: ResetPasswordPageData): JSX.Element {
  const { t } = pageT.scopedT(locale);

  if (errorMessage ?? !user) {
    return <Div>{errorMessage ?? t("errors.unknown")}</Div>;
  }

  return (
    <Div className="w-full">
      <ResetPasswordForm locale={locale} user={user} platform={platform} />
    </Div>
  );
}

export default async function ResetPasswordPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
