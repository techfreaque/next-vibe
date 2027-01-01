export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { JSX } from "react";

import type { CancellationAnswerGetResponseOutput } from "@/subscription/cancel/answer/definition";
import { scopedTranslation } from "@/subscription/cancel/answer/i18n";
import { isCancellationToken } from "@/subscription/cancel/answer/link";
import {
  type AskedReason,
  reasonFromKey,
} from "@/subscription/cancel/answer/reasons";
import { CancellationAnswerRepository } from "@/subscription/cancel/answer/repository";
import type { SubscriptionGetResponseOutput } from "@/subscription/definition";

import { loadInitialSubscription, subscriptionLoader } from "../shared-loader";
import { CanceledPageClient } from "./page-client";

interface PageProps {
  params: Promise<{ locale: CountryLanguage }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: scopedTranslation.scopedT(locale).t("page.metaTitle"),
    robots: { index: false, follow: false },
    // The mail link carries its key in the address.
    referrer: "no-referrer",
  };
}

export interface CanceledPageData {
  locale: CountryLanguage;
  user: JwtPayloadType;
  cancellation: CancellationAnswerGetResponseOutput["cancellation"] | null;
  link: { id: string; token: string } | null;
  picked: AskedReason | null;
  initialSubscription: SubscriptionGetResponseOutput | null;
}

export async function tanstackLoader({
  params,
  searchParams,
}: PageProps): Promise<CanceledPageData> {
  const { locale } = await params;
  const query = await searchParams;
  const param = (name: string): string | undefined => {
    const value = query[name];
    return typeof value === "string" ? value : undefined;
  };
  const id = param("id");
  const token = param("token");
  const { user } = await subscriptionLoader({ locale, searchParams: query });
  const link =
    id && token && isCancellationToken(id, token) ? { id, token } : null;
  const [answer, initialSubscription] = await Promise.all([
    CancellationAnswerRepository.read(
      link ?? {},
      user,
      createEndpointLogger(false, locale),
      locale,
    ),
    loadInitialSubscription(user, locale),
  ]);
  return {
    locale,
    user,
    cancellation: answer.success ? answer.data.cancellation : null,
    link,
    picked: (link && reasonFromKey(param("reason"))) ?? null,
    initialSubscription,
  };
}

export function TanstackPage(props: CanceledPageData): JSX.Element {
  return <CanceledPageClient {...props} />;
}

export default async function CanceledPage({
  params,
  searchParams,
}: PageProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params, searchParams });
  return <TanstackPage {...data} />;
}
