export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

import { loadOperatorPage, type OperatorPageData } from "../context";
import { OperatorModerationPageClient } from "./page-client";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export async function tanstackLoader({
  params,
}: Props): Promise<OperatorPageData> {
  return loadOperatorPage((await params).locale);
}

export const TanstackPage = OperatorModerationPageClient;

export default async function OperatorModerationPage(
  props: Props,
): Promise<JSX.Element> {
  return <TanstackPage {...await tanstackLoader(props)} />;
}
