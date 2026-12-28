export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { canonicalPageUrl } from "next-vibe/core/i18n/core/metadata";
import type { SetupGetResponseOutput } from "next-vibe/env/settings/setup/definition";
import { scopedTranslation } from "next-vibe/env/settings/setup/i18n";
import { SetupRepository } from "next-vibe/env/settings/setup/repository";
import { SetupToolSurface } from "next-vibe/env/settings/setup/widget";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { redirect } from "next-vibe/ui/lib/redirect";
import type { JSX } from "react";

import { configScopedTranslation } from "@/env/i18n";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

interface SetupPageData {
  locale: CountryLanguage;
  user: JwtPayloadType;
  initialData: SetupGetResponseOutput;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  return {
    title: t("meta.title", { appName: configT("appName") }),
    description: t("meta.description"),
    alternates: { canonical: canonicalPageUrl(locale, "setup") },
    robots: { index: false, follow: false },
  };
}

export async function tanstackLoader({
  params,
}: Props): Promise<SetupPageData> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const logger = createEndpointLogger(false, locale);
  const setup = await SetupRepository.getSetupPage(locale, logger, t);
  if (!setup.success) {
    redirect(`/${locale}`);
  }
  return { locale, ...setup.data };
}

export function TanstackPage(data: SetupPageData): JSX.Element {
  return <SetupToolSurface {...data} platform={Platform.NEXT_PAGE} />;
}

export default async function SetupPage(props: Props): Promise<JSX.Element> {
  return <TanstackPage {...await tanstackLoader(props)} />;
}
