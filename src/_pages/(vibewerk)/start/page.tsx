/** Signing in ends here: on to the own instance, or to the profile. */

export const dynamic = "force-dynamic";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { redirect } from "next-vibe/ui/lib/redirect";
import type { JSX } from "react";

import { CloudMineRepository } from "../cloud/mine/repository";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export async function tanstackLoader({ params }: Props): Promise<never> {
  const { locale } = await params;
  const user = await AuthRepository.getAuthMinimalUser(
    [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN],
    { platform: Platform.NEXT_PAGE, locale },
    createEndpointLogger(false, locale),
  );
  if (user.isPublic) {
    return redirect(`/${locale}/user/login`);
  }
  // Only the domain stored on the company counts, nothing from the request.
  const target = await CloudMineRepository.readSignInTarget(user.id);
  return redirect(target ?? `/${locale}/user/settings`);
}

export function TanstackPage(): JSX.Element | null {
  return null;
}

export default async function StartPage({ params }: Props): Promise<never> {
  return tanstackLoader({ params });
}
