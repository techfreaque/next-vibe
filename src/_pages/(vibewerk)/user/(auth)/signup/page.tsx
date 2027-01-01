export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

import {
  type SignUpPageData,
  TanstackPage as SharedSignUpPage,
} from "@/_pages/(account)/user/(auth)/signup/page";

import { accountMetadata } from "../../../_components/account-metadata";
import { withStartPage } from "../../../_components/after-sign-in";
import { SignUp } from "../../_components/sign-up";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
  searchParams: Promise<Record<string, string | undefined>>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return accountMetadata((await params).locale, "signup");
}

export async function tanstackLoader({
  params,
  searchParams,
}: Props): Promise<SignUpPageData> {
  // Loaded here: the browser build of a page has no loaders to import.
  const shared = await import("@/_pages/(account)/user/(auth)/signup/page");
  return shared.tanstackLoader({
    params,
    searchParams: withStartPage(params, searchParams),
  });
}

export function TanstackPage(data: SignUpPageData): JSX.Element {
  const { user } = data;
  return user ? (
    <SignUp {...data} user={user} />
  ) : (
    <SharedSignUpPage {...data} />
  );
}

export default async function SignUpPage(props: Props): Promise<JSX.Element> {
  return <TanstackPage {...await tanstackLoader(props)} />;
}
