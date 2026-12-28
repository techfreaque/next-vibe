/**
 * Card payment on our own page: /[locale]/checkout/[checkoutId]. The buyer
 * never leaves the site, except for the bank's own confirmation.
 */

export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { canonicalPageUrl } from "next-vibe/core/i18n/core/metadata";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { redirect } from "next-vibe/ui/lib/redirect";
import type { JSX } from "react";

import { scopedTranslation } from "@/payment/providers/whop/card-form/i18n";
import { CardFormRepository } from "@/payment/providers/whop/card-form/repository";

import { CheckoutPageClient, type CheckoutPageData } from "./page-client";

interface Props {
  params: Promise<{ locale: CountryLanguage; checkoutId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, checkoutId } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  return {
    title: t("title"),
    alternates: {
      canonical: canonicalPageUrl(
        locale,
        `checkout/${encodeURIComponent(checkoutId)}`,
      ),
    },
    robots: { index: false, follow: false },
  };
}

export async function tanstackLoader({
  params,
}: Props): Promise<CheckoutPageData> {
  const { locale, checkoutId } = await params;
  const user = await AuthRepository.getAuthMinimalUser(
    [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN],
    { platform: Platform.NEXT_PAGE, locale },
    createEndpointLogger(false, locale),
  );
  const checkout = user.isPublic
    ? null
    : await CardFormRepository.read(user.id, checkoutId);
  // Paid, expired or not theirs: the overview shows what is true now.
  if (!checkout) {
    redirect(`/${locale}/subscription/overview`);
  }
  return { locale, checkout, user };
}

export function TanstackPage(data: CheckoutPageData): JSX.Element {
  return <CheckoutPageClient {...data} />;
}

export default async function CheckoutPage({
  params,
}: Props): Promise<JSX.Element> {
  return <TanstackPage {...await tanstackLoader({ params })} />;
}
