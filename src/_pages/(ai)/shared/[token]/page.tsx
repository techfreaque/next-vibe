/**
 * Public share link access route
 * Handles accessing threads via share tokens
 * URL format: /{locale}/shared/{token}
 */

export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { requirePublicFolderConsent } from "next-vibe/agent/chat/permissions/public-access";
import { scopedTranslation as shareLinksScopedTranslation } from "next-vibe/agent/chat/threads/[threadId]/share-links/i18n";
import { ShareLinksRepository } from "next-vibe/agent/chat/threads/[threadId]/share-links/repository";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { NOINDEX_FOLLOW_ROBOTS } from "next-vibe/core/i18n/core/metadata";
import { scopedTranslation } from "next-vibe/core/i18n/shared";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserRole } from "next-vibe/identity/roles/enum";
import { UserDetailLevel } from "next-vibe/identity/user/enum";
import { UserRepository } from "next-vibe/identity/user/repository";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { headers } from "next-vibe/ui/lib/headers";
import { notFound } from "next-vibe/ui/lib/not-found";
import { redirect } from "next-vibe/ui/lib/redirect";
import type { JSX } from "react";

interface SharedTokenPageProps {
  params: Promise<{
    locale: CountryLanguage;
    token: string;
  }>;
}

type SharedTokenPageState =
  | { kind: "userError"; errorTitle: string; errorMessage: string }
  | { kind: "shareLinkError"; errorTitle: string; errorMessage: string };

export interface SharedTokenPageData {
  locale: CountryLanguage;
  state: SharedTokenPageState;
}

/** A share link is for the people who got it, never for a search engine. */
export function generateMetadata(): Metadata {
  return { robots: NOINDEX_FOLLOW_ROBOTS };
}

export async function tanstackLoader({
  params,
}: SharedTokenPageProps): Promise<SharedTokenPageData> {
  const { locale, token } = await params;
  const logger = createEndpointLogger(false, locale);
  const { t } = scopedTranslation.scopedT(locale);
  const { t: shareLinksT } = shareLinksScopedTranslation.scopedT(locale);

  // Get current user (could be public or authenticated)
  const userResponse = await UserRepository.getUserByAuth(
    {
      detailLevel: UserDetailLevel.MINIMAL,
      roles: [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN],
    },
    locale,
    logger,
  );

  const user = userResponse.success ? userResponse.data : undefined;
  if (!user) {
    return {
      locale,
      state: {
        kind: "userError",
        errorTitle: t("error.title"),
        errorMessage: t("error.message"),
      },
    };
  }

  const opened = await ShareLinksRepository.open(
    token,
    user,
    // The dev server hands out its own read-only type.
    new Headers([...(await headers()).entries()]),
    shareLinksT,
    logger,
  );
  if (!opened.success) {
    if (opened.errorType === ErrorResponseTypes.NOT_FOUND) {
      notFound();
    }
    return {
      locale,
      state: {
        kind: "shareLinkError",
        errorTitle: t("error.title"),
        errorMessage: opened.message,
      },
    };
  }
  const { threadId, ownerId, needsSignIn } = opened.data;

  const access = await requirePublicFolderConsent(
    DefaultFolderId.SHARED,
    user,
    logger,
    locale,
    ownerId,
  );
  if (!access.success) {
    return {
      locale,
      state: {
        kind: "shareLinkError",
        errorTitle: t("error.title"),
        errorMessage: access.message,
      },
    };
  }

  if (needsSignIn) {
    const returnUrl = encodeURIComponent(`/${locale}/shared/${token}`);
    redirect(`/${locale}/user/login?callbackUrl=${returnUrl}`);
  }

  return redirect(`/${locale}/threads/${DefaultFolderId.SHARED}/${threadId}`);
}

export function TanstackPage({ state }: SharedTokenPageData): JSX.Element {
  return (
    <Div className="flex items-center justify-center min-h-screen p-4">
      <Div className="max-w-md text-center">
        <P className="text-lg font-semibold mb-2">{state.errorTitle}</P>
        <P className="text-sm text-muted-foreground">{state.errorMessage}</P>
      </Div>
    </Div>
  );
}

export default async function SharedTokenPage({
  params,
}: SharedTokenPageProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
