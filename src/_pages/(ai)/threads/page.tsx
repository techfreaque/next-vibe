/**
 * Threads Root Page
 * Shows all folders - redirects to first folder
 */

export const dynamic = "force-dynamic";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { UserRole } from "next-vibe/identity/roles/enum";
import { UserDetailLevel } from "next-vibe/identity/user/enum";
import { UserRepository } from "next-vibe/identity/user/repository";
import { createEndpointLogger } from "next-vibe/logger/server";
import { redirect } from "next-vibe/ui/lib/redirect";
import type { JSX } from "react";

interface ThreadsRootPageProps {
  params: Promise<{
    locale: CountryLanguage;
  }>;
  /** Prefill links (mails, model pages) must survive the redirect. */
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

/** Query params the chat page reads on arrival (see use-query-prefill). */
const FORWARDED_PARAMS = ["q", "model", "skill", "ref"] as const;

export interface ThreadsRootPageData {
  locale: CountryLanguage;
}

export async function tanstackLoader({
  params,
  searchParams,
}: ThreadsRootPageProps): Promise<never> {
  const { locale } = await params;
  const logger = createEndpointLogger(false, locale);
  const userResponse = await UserRepository.getUserByAuth(
    {
      detailLevel: UserDetailLevel.MINIMAL,
      roles: [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN],
    },
    locale,
    logger,
  );
  const user = userResponse.success ? userResponse.data : undefined;
  const folder = user?.isPublic ? "incognito" : "private";
  const incoming = (await searchParams) ?? {};
  const forwarded = new URLSearchParams();
  for (const key of FORWARDED_PARAMS) {
    const value = incoming[key];
    const first = Array.isArray(value) ? value[0] : value;
    if (first) {
      forwarded.set(key, first);
    }
  }
  const query = forwarded.size > 0 ? `?${forwarded.toString()}` : "";
  redirect(`/${locale}/threads/${folder}/new${query}`);
}

export function TanstackPage(): JSX.Element | null {
  return null;
}

export default async function ThreadsRootPage({
  params,
  searchParams,
}: ThreadsRootPageProps): Promise<never> {
  return tanstackLoader({ params, searchParams });
}
