export const dynamic = "force-dynamic";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { NOINDEX_FOLLOW_ROBOTS } from "next-vibe/core/i18n/core/metadata";
import { authPageHref } from "next-vibe/identity/auth/callback-url";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { notFound } from "next-vibe/ui/lib/not-found";
import { redirect } from "next-vibe/ui/lib/redirect";
import type { JSX } from "react";

import attachmentDownload from "@/documents/attachment/[attachmentId]/download/definition";
import { attachmentPath } from "@/documents/attachment/shared/attachment-path";

import { AttachmentPageClient, type AttachmentPageData } from "./page-client";

interface Props {
  params: Promise<{ locale: CountryLanguage; attachmentId: string }>;
}

export function generateMetadata(): { robots: typeof NOINDEX_FOLLOW_ROBOTS } {
  return { robots: NOINDEX_FOLLOW_ROBOTS };
}

export async function tanstackLoader({
  params,
}: Props): Promise<AttachmentPageData> {
  const { locale, attachmentId } = await params;
  const { allowedRoles, requestUrlPathParamsSchema } = attachmentDownload.GET;
  if (!requestUrlPathParamsSchema.safeParse({ attachmentId }).success) {
    notFound();
  }
  const user = await AuthRepository.getAuthMinimalUser(
    [...allowedRoles, UserRole.PUBLIC],
    { locale, platform: Platform.NEXT_PAGE },
    createEndpointLogger(false, locale),
  );
  if (user.isPublic) {
    redirect(
      authPageHref(locale, "login", attachmentPath(locale, attachmentId)),
    );
  }
  return { locale, attachmentId, user };
}

export function TanstackPage(data: AttachmentPageData): JSX.Element {
  return <AttachmentPageClient {...data} />;
}

export default async function AttachmentPage(
  props: Props,
): Promise<JSX.Element> {
  return <TanstackPage {...await tanstackLoader(props)} />;
}
