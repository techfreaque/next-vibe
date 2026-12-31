export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

import {
  type LoginPageData,
  TanstackPage as SharedLoginPage,
} from "@/_pages/(account)/user/(auth)/login/page";

import { accountMetadata } from "../../../_components/account-metadata";
import { withStartPage } from "../../../_components/after-sign-in";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
  searchParams: Promise<Record<string, string | undefined>>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return accountMetadata((await params).locale, "login");
}

export async function tanstackLoader({
  params,
  searchParams,
}: Props): Promise<LoginPageData> {
  // Loaded here: the browser build of a page has no loaders to import.
  const shared = await import("@/_pages/(account)/user/(auth)/login/page");
  return shared.tanstackLoader({
    params,
    searchParams: withStartPage(params, searchParams),
  });
}

export function TanstackPage(data: LoginPageData): JSX.Element {
  return <SharedLoginPage {...data} />;
}

export default async function LoginPage(props: Props): Promise<JSX.Element> {
  return <TanstackPage {...await tanstackLoader(props)} />;
}
