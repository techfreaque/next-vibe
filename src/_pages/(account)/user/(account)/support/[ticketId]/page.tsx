/**
 * One support ticket: /[locale]/user/support/T-42, the link in every ticket
 * mail. Customers get their conversation; support (admins) get the support
 * view with notes, status and reply. "?token=" (support reply mails) opens
 * the ticket without the requester's session.
 */

export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { canonicalPageUrl } from "next-vibe/core/i18n/core/metadata";
import { decodeSegment } from "next-vibe/core/utils/decode-segment";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import type { JSX } from "react";

import { translations as configTranslations } from "@/env/i18n/en";

import { scopedTranslation as pageT } from "../i18n";
import {
  SupportTicketPageClient,
  type SupportTicketPageData,
} from "./page-client";

interface SupportTicketPageProps {
  params: Promise<{ locale: CountryLanguage; ticketId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
}: SupportTicketPageProps): Promise<Metadata> {
  const { locale, ticketId } = await params;
  const { t } = pageT.scopedT(locale);
  const ticketRef = decodeSegment(ticketId);
  return {
    title: t("ticketMetaTitle", {
      ticketRef,
      appName: configTranslations.appName,
    }),
    alternates: {
      canonical: canonicalPageUrl(
        locale,
        `user/support/${encodeURIComponent(ticketRef)}`,
      ),
    },
    robots: { index: false, follow: false },
  };
}

export async function tanstackLoader({
  params,
  searchParams,
}: SupportTicketPageProps): Promise<SupportTicketPageData> {
  const { locale, ticketId } = await params;
  const query = await searchParams;
  const logger = createEndpointLogger(false, locale);
  const user = await AuthRepository.getAuthMinimalUser(
    [UserRole.CUSTOMER, UserRole.PUBLIC, UserRole.ADMIN],
    { platform: Platform.NEXT_PAGE, locale },
    logger,
  );
  const isAdmin = !user.isPublic && user.roles.includes(UserRole.ADMIN);
  return {
    locale,
    ticketId: decodeSegment(ticketId),
    token: typeof query["token"] === "string" ? query["token"] : "",
    user,
    isAdmin,
    platform: Platform.NEXT_PAGE,
  };
}

export function TanstackPage(data: SupportTicketPageData): JSX.Element {
  return <SupportTicketPageClient {...data} />;
}

export default async function SupportTicketPage({
  params,
  searchParams,
}: SupportTicketPageProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params, searchParams });
  return <TanstackPage {...data} />;
}
