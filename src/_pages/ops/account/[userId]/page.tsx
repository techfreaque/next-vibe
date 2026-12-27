export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { notFound } from "next-vibe/ui/lib/not-found";
import { z } from "zod";

import type { JSX } from "react";

import { loadOperatorPage, type OperatorPageData } from "../../context";
import { OperatorAccountPageClient } from "./page-client";

interface Props {
  params: Promise<{ locale: CountryLanguage; userId: string }>;
}

export async function tanstackLoader({ params }: Props): Promise<OperatorPageData & { userId: string }> {
  const { locale, userId } = await params;
  if (!z.uuid().safeParse(userId).success) {
    return notFound();
  }
  return { ...(await loadOperatorPage(locale)), userId };
}

export const TanstackPage = OperatorAccountPageClient;

export default async function OperatorAccountPage(props: Props): Promise<JSX.Element> {
  return <TanstackPage {...(await tanstackLoader(props))} />;
}
