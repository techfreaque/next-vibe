export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { redirect } from "next-vibe/ui/lib/redirect";
import type { JSX } from "react";

import type { SettingsPageData } from "@/_pages/(account)/user/(account)/settings/page";

import { accountMetadata } from "../../../_components/account-metadata";
import { AccountContent } from "../../../_components/account-page";
import { scopedTranslation } from "../../../cloud/i18n";
import { ProfilePageClient } from "./page-client";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return accountMetadata((await params).locale, "settings");
}

export async function tanstackLoader({
  params,
}: Props): Promise<SettingsPageData> {
  // Loaded here: the browser build of a page has no loaders to import.
  const shared =
    await import("@/_pages/(account)/user/(account)/settings/page");
  const data = await shared.tanstackLoader({ params });
  if (data.user.isPublic) {
    redirect(`/${data.locale}/user/login`);
  }
  return data;
}

export function TanstackPage(data: SettingsPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(data.locale);
  return (
    <AccountContent title={t("account.settings")}>
      <ProfilePageClient {...data} />
    </AccountContent>
  );
}

export default async function ProfilePage({
  params,
}: Props): Promise<JSX.Element> {
  return <TanstackPage {...await tanstackLoader({ params })} />;
}
