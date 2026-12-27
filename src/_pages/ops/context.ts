import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { notFound } from "next-vibe/ui/lib/not-found";

export interface OperatorPageData {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: typeof Platform.NEXT_PAGE;
}

export async function loadOperatorPage(locale: CountryLanguage): Promise<OperatorPageData> {
  const logger = createEndpointLogger(false, locale);
  const platform = Platform.NEXT_PAGE;
  const user = await AuthRepository.getAuthMinimalUser(
    [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN],
    { platform, locale },
    logger,
  );
  if (user.isPublic || !user.roles.includes(UserRole.ADMIN)) {
    return notFound();
  }
  return { locale, user, platform };
}

