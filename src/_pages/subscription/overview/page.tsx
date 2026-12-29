export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { getAvailableChatModelCount } from "next-vibe/agent/models/all-models";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { createEndpointLogger } from "next-vibe/logger/server";
import { JsonLd, type JsonLdNode } from "next-vibe/ui/components/json-ld";
import { redirect } from "next-vibe/ui/lib/redirect";
import type { JSX } from "react";

import type { CreditsGetResponseOutput } from "@/credits/definition";
import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { resolveBillingLowCreditPackNudge } from "@/credits/low-credit-pack-nudge";
import type { LowCreditPackNudgeData } from "@/credits/low-credit-pack-nudge-threshold";
import { CreditRepository } from "@/credits/repository";
import { PaymentStatus } from "@/payment/enum";
import {
  type NowPaymentsUnderpayment,
  readNowPaymentsUnderpayments,
} from "@/payment/providers/nowpayments/payment-record";
import {
  readWhopLocalCheckout,
  type WhopLocalCheckoutState,
} from "@/payment/providers/whop/local-checkout/state";
import { LOCAL_WHOP_CHECKOUT_PARAM } from "@/payment/providers/whop/local-checkout/urls";
import { WhopLocalCheckoutWait } from "@/payment/providers/whop/local-checkout/widget";
import { buildPricingStructuredData } from "@/seo/page-structured-data";

import { generateSubscriptionMetadata } from "../metadata";
import { subscriptionLoader } from "../shared-loader";
import { OverviewPageClient } from "./page-client";

interface PageProps {
  params: Promise<{ locale: CountryLanguage }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return generateSubscriptionMetadata(locale, "overview");
}

export interface OverviewPageData {
  locale: CountryLanguage;
  user: Awaited<ReturnType<typeof subscriptionLoader>>["user"];
  initialCredits: CreditsGetResponseOutput | null;
  packNudge: LowCreditPackNudgeData | null;
  underpayments: NowPaymentsUnderpayment[];
  /** Service and Offer JSON-LD for the public pricing page. */
  structuredData: JsonLdNode;
}

interface LocalWhopCheckoutPageData {
  locale: CountryLanguage;
  localWhopCheckout: WhopLocalCheckoutState;
}

export async function tanstackLoader({
  params,
  searchParams,
}: PageProps): Promise<OverviewPageData | LocalWhopCheckoutPageData> {
  const { locale } = await params;
  const query = await searchParams;
  const [data, availability] = await Promise.all([
    subscriptionLoader({ locale, searchParams: query }),
    getEnvAvailability(),
  ]);
  const checkoutId = query[LOCAL_WHOP_CHECKOUT_PARAM];
  if (!data.user.isPublic && typeof checkoutId === "string") {
    const localWhopCheckout = await readWhopLocalCheckout(
      data.user.id,
      checkoutId,
    );
    if (localWhopCheckout?.status === PaymentStatus.SUCCEEDED) {
      const completed = new URLSearchParams({
        payment: "success",
        provider: "whop",
        type: localWhopCheckout.type,
      });
      if (localWhopCheckout.paymentId) {
        completed.set("payment_id", localWhopCheckout.paymentId);
      }
      redirect(`/${locale}/subscription/overview?${completed}`);
    }
    if (localWhopCheckout) {
      return { locale, localWhopCheckout };
    }
  }
  const { t } = creditsScopedTranslation.scopedT(locale);
  const logger = createEndpointLogger(false, locale);
  const [balance, underpayments] = await Promise.all([
    CreditRepository.getCreditBalanceForUser(data.user, locale, logger, t),
    data.user.isPublic
      ? []
      : readNowPaymentsUnderpayments(
          data.user.id,
          typeof query.cbtoken === "string" ? query.cbtoken : undefined,
        ).catch((error) => {
          logger.error("Failed to load partial crypto payments", {
            error: parseError(error),
            userId: data.user.id,
          });
          return [];
        }),
  ]);
  const initialCredits = balance.success ? balance.data : null;
  const packNudge = await resolveBillingLowCreditPackNudge({
    user: data.user,
    locale,
    surface: "billing_overview",
    balanceTotal: initialCredits?.total,
    logger,
  });
  return {
    ...data,
    initialCredits,
    packNudge,
    underpayments,
    structuredData: buildPricingStructuredData({
      locale,
      modelCount: getAvailableChatModelCount(false, availability),
    }),
  };
}

export function TanstackPage(
  data: OverviewPageData | LocalWhopCheckoutPageData,
): JSX.Element {
  if ("localWhopCheckout" in data) {
    return (
      <WhopLocalCheckoutWait
        checkout={data.localWhopCheckout}
        locale={data.locale}
      />
    );
  }
  const {
    locale,
    user,
    initialCredits,
    packNudge,
    underpayments,
    structuredData,
  } = data;
  return (
    <>
      <JsonLd id="pricing-structured-data" data={structuredData} />
      <OverviewPageClient
        locale={locale}
        user={user}
        initialCredits={initialCredits}
        packNudge={packNudge}
        underpayments={underpayments}
      />
    </>
  );
}

export default async function OverviewPage({
  params,
  searchParams,
}: PageProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params, searchParams });
  return <TanstackPage {...data} />;
}
