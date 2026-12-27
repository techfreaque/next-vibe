"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import { Button } from "next-vibe/ui/components/button";
import { Container } from "next-vibe/ui/components/container";
import { Div } from "next-vibe/ui/components/div";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { Link } from "next-vibe/ui/components/link";
import { H1 } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useRouter, useSearchParams } from "next-vibe/ui/hooks/use-navigation";
import type { JSX } from "react";
import { useEffect } from "react";

import { CreditsTabHeaderContent } from "@/credits/credits-tab-header";
import type { CreditsGetResponseOutput } from "@/credits/definition";
import type { LowCreditPackNudgeData } from "@/credits/low-credit-pack-nudge-threshold";
import { CreditsOverview } from "@/credits/widget";
import { CryptoUnderpaymentNotice } from "@/payment/checkout/crypto-underpayment-notice";
import type { NowPaymentsUnderpayment } from "@/payment/providers/nowpayments/payment-record";
import { CheckoutRetry } from "@/subscription/checkout-retry";
import { CheckoutReturnSuccess } from "@/subscription/checkout-return-success";

import { scopedTranslation as storyScopedTranslation } from "../../story/_components/i18n";
import { scopedTranslation } from "../i18n";
import { PurchaseSuccessView } from "./purchase-success";

interface Props {
  locale: CountryLanguage;
  user: JwtPayloadType;
  initialCredits: CreditsGetResponseOutput | null;
  packNudge: LowCreditPackNudgeData | null;
  underpayments: NowPaymentsUnderpayment[];
}

interface PaymentReturn {
  paymentStatus: string | null;
  paymentType: "subscription" | "credits";
  checkoutProvider: "whop" | null;
  providerReturnStatus: "failed" | "canceled" | null;
  providerPaymentId: string | null;
  whopSubscription: boolean;
}

/** What the payment provider's return URL says about this checkout. */
function usePaymentReturn(): PaymentReturn {
  const searchParams = useSearchParams();
  // Whop returns a payment reference and checkout status. The checkout can
  // complete while the payment itself still needs to clear.
  const whopStatus = searchParams.get("status");
  const paymentParam = searchParams.get("payment");
  const providerPaymentId =
    searchParams.get("payment_id") ??
    searchParams.getAll("payment").find((value) => value.startsWith("pay_")) ??
    null;
  const providerReturnStatus =
    whopStatus === "error"
      ? "failed"
      : whopStatus === "failed" || whopStatus === "canceled"
        ? whopStatus
        : null;
  const hasProviderPaymentReference = providerPaymentId !== null;
  const checkoutProvider =
    providerReturnStatus || hasProviderPaymentReference ? "whop" : null;
  const paymentStatus =
    providerReturnStatus !== null
      ? "canceled"
      : whopStatus === "success" && hasProviderPaymentReference
        ? "success"
        : paymentParam;
  const paymentType =
    searchParams.get("type") === "credits" ? "credits" : "subscription";
  return {
    paymentStatus,
    paymentType,
    checkoutProvider,
    providerReturnStatus,
    providerPaymentId,
    whopSubscription:
      paymentType === "subscription" &&
      (checkoutProvider === "whop" || searchParams.get("provider") === "whop"),
  };
}

function PaymentResultBanner({
  locale,
  user,
  paymentReturn,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  paymentReturn: PaymentReturn;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: storyT } = storyScopedTranslation.scopedT(locale);
  const {
    paymentStatus,
    paymentType,
    checkoutProvider,
    providerReturnStatus,
    providerPaymentId,
    whopSubscription,
  } = paymentReturn;
  const hasProviderPaymentReference = providerPaymentId !== null;
  const logger = useLogger();

  // A canceled checkout is a user-visible dead end in the purchase funnel -
  // report it so abandoned/failed checkouts show up in the error log.
  useEffect(() => {
    if (paymentStatus === "canceled") {
      logger.warn("Checkout returned canceled", {
        component: "PaymentResultBanner",
        operation: "checkoutReturn",
        paymentStatus,
        paymentType,
        checkoutProvider,
        providerReturnStatus,
        hasProviderPaymentReference,
      });
    }
  }, [
    logger,
    paymentStatus,
    paymentType,
    checkoutProvider,
    providerReturnStatus,
    hasProviderPaymentReference,
  ]);

  if (paymentStatus !== "success") {
    if (user.isPublic) {
      return null;
    }
    // Declined, canceled, or back without paying: our own retry screen
    // (it also shows for an unfinished checkout without any URL status).
    return (
      <CheckoutRetry
        locale={locale}
        user={user}
        logger={logger}
        returnStatus={
          paymentStatus === "canceled"
            ? providerReturnStatus === "failed"
              ? "failed"
              : "canceled"
            : null
        }
        returnKind={paymentType}
        returnPaymentId={providerPaymentId}
      />
    );
  }

  // Our risk review may hold the card payment for a few seconds: confirm
  // first, never claim credits were added before it is captured.
  return (
    <CheckoutReturnSuccess
      locale={locale}
      user={user}
      logger={logger}
      paymentId={providerPaymentId}
      whopSubscription={whopSubscription}
      success={
        <Alert variant="success" icon={CheckCircle} className="mx-4 mb-4">
          <Div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Div className="min-w-0">
              <AlertTitle>{t("subscription.payment.success.title")}</AlertTitle>
              <AlertDescription>
                {t(`subscription.payment.success.${paymentType}`)}
              </AlertDescription>
            </Div>
            <Button
              asChild
              className="h-auto min-h-9 w-full shrink-0 whitespace-normal sm:w-auto"
            >
              <Link href={`/${locale}/threads/private/new`}>
                {storyT("nav.goToApp")}
              </Link>
            </Button>
          </Div>
        </Alert>
      }
    />
  );
}

export function OverviewPageClient({
  locale,
  user,
  initialCredits,
  packNudge,
  underpayments,
}: Props): JSX.Element {
  const logger = useLogger();
  const router = useRouter();
  const { t } = scopedTranslation.scopedT(locale);
  const paymentReturn = usePaymentReturn();
  const partialReturn =
    paymentReturn.paymentStatus === "partial" ||
    underpayments.some(({ returnedCheckout }) => returnedCheckout);
  const underpaymentNotice = !user.isPublic && (
    <CryptoUnderpaymentNotice
      locale={locale}
      underpayments={underpayments}
      partialReturn={partialReturn}
    />
  );

  // A buyer back from a successful checkout gets the purchase view, not
  // the billing-management page (no renewal or cancel control right after
  // paying). Held, voided or unconfirmed payments still show their states.
  if (
    paymentReturn.paymentStatus === "success" &&
    !partialReturn &&
    !user.isPublic
  ) {
    return (
      <Container className="max-w-2xl px-0 py-4 sm:px-2 sm:py-8">
        {underpaymentNotice}
        <CheckoutReturnSuccess
          locale={locale}
          user={user}
          logger={logger}
          paymentId={paymentReturn.providerPaymentId}
          whopSubscription={paymentReturn.whopSubscription}
          success={
            <PurchaseSuccessView
              locale={locale}
              user={user}
              logger={logger}
              paymentType={paymentReturn.paymentType}
              initialCredits={initialCredits}
            />
          }
        />
      </Container>
    );
  }

  return (
    <Container className="max-w-6xl px-0 py-4 sm:px-2 sm:py-8 lg:px-2">
      <H1 className="mx-4 mb-4 text-2xl font-semibold">
        {t("meta.overview.heading")}
      </H1>
      {underpaymentNotice}
      {!partialReturn && (
        <PaymentResultBanner
          locale={locale}
          user={user}
          paymentReturn={paymentReturn}
        />
      )}
      <CreditsOverview
        user={user}
        locale={locale}
        header={
          <CreditsTabHeaderContent
            activeTab="overview"
            initialBalance={initialCredits ?? undefined}
            packNudge={packNudge}
            user={user}
            locale={locale}
            logger={logger}
            onTabChange={(tab) => router.push(`/${locale}/subscription/${tab}`)}
          />
        }
      />
    </Container>
  );
}
