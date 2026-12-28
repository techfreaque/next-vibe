export const dynamic = "force-dynamic";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { NOINDEX_FOLLOW_ROBOTS } from "next-vibe/core/i18n/core/metadata";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { LeadSource } from "next-vibe/identity/lead/enum";
import { Platform } from "next-vibe/platforms/platforms";
import { headers } from "next-vibe/ui/lib/headers";
import { redirect } from "next-vibe/ui/lib/redirect";
import type { JSX } from "react";

import { canFollowClickOnServer } from "@/leads/tracking/click-document";
import trackingEndpoints from "@/leads/tracking/definition";
import { LeadTrackingRepository } from "@/leads/tracking/repository";

import TrackPageClient from "@/leads/tracking/click-document/client";

interface TrackPageProps {
  params: Promise<{ locale: CountryLanguage }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export function generateMetadata(): { robots: typeof NOINDEX_FOLLOW_ROBOTS } {
  return { robots: NOINDEX_FOLLOW_ROBOTS };
}

export interface TrackPageData {
  locale: CountryLanguage;
  user: JwtPayloadType;
}

/**
 * Tracking Page - Records click engagement and handles referral codes. The
 * server follows the link itself when it can (click-document.ts); only a mail
 * link fetched without proof of a browser navigation renders the page script.
 */
export async function tanstackLoader({
  params,
  searchParams,
}: TrackPageProps): Promise<TrackPageData> {
  const { locale } = await params;
  const logger = createEndpointLogger(false, locale);
  const user = await AuthRepository.getAuthMinimalUser(
    [UserRole.PUBLIC, UserRole.CUSTOMER],
    { platform: Platform.NEXT_PAGE, locale },
    logger,
  );
  const query = (await searchParams) ?? {};
  const first = (key: string): string | undefined => {
    const value = query[key];
    return (Array.isArray(value) ? value[0] : value) || undefined;
  };
  const click = trackingEndpoints.GET.requestSchema.safeParse({
    leadId: first("leadId"),
    url: first("url") ?? `/${locale}`,
    source: LeadSource.EMAIL_CAMPAIGN,
    campaignId: first("campaignId"),
    ref: first("ref"),
    sig: first("sig"),
  });
  if (
    click.success &&
    canFollowClickOnServer(click.data.leadId, await headers())
  ) {
    const followed = await LeadTrackingRepository.handleClickTracking(
      click.data,
      user,
      locale,
      logger,
    );
    redirect(
      (followed.success ? followed.data.redirectUrl : undefined) ??
        `/${locale}`,
    );
  }
  return { locale, user };
}

export function TanstackPage({ locale, user }: TrackPageData): JSX.Element {
  return <TrackPageClient locale={locale} user={user} />;
}

export default async function TrackPage({
  params,
  searchParams,
}: TrackPageProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params, searchParams });
  return <TanstackPage {...data} />;
}
