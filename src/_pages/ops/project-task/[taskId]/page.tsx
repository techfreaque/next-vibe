export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { notFound } from "next-vibe/ui/lib/not-found";
import type { JSX } from "react";
import { z } from "zod";

import { loadOperatorPage, type OperatorPageData } from "../../context";
import { OperatorProjectTaskPageClient } from "./page-client";

interface Props {
  params: Promise<{ locale: CountryLanguage; taskId: string }>;
}

export async function tanstackLoader({
  params,
}: Props): Promise<OperatorPageData & { taskId: string }> {
  const { locale, taskId } = await params;
  if (!z.uuid().safeParse(taskId).success) {
    return notFound();
  }
  return { ...(await loadOperatorPage(locale)), taskId };
}

export const TanstackPage = OperatorProjectTaskPageClient;

export default async function OperatorProjectTaskPage(
  props: Props,
): Promise<JSX.Element> {
  return <TanstackPage {...await tanstackLoader(props)} />;
}
