export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

import { generateSubscriptionMetadata } from "../metadata";
import { subscriptionLoader } from "../shared-loader";
import { PricesPageClient } from "./page-client";

interface PageProps {
  params: Promise<{ locale: CountryLanguage }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return generateSubscriptionMetadata(locale, "prices");
}

export interface PricesPageData {
  locale: CountryLanguage;
}

export async function tanstackLoader({
  params,
  searchParams,
}: PageProps): Promise<PricesPageData> {
  const { locale } = await params;
  await subscriptionLoader({
    locale,
    searchParams: await searchParams,
  });
  return { locale };
}

export function TanstackPage({ locale }: PricesPageData): JSX.Element {
  return <PricesPageClient locale={locale} />;
}

export default async function PricesPage({
  params,
  searchParams,
}: PageProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params, searchParams });
  return <TanstackPage {...data} />;
}
