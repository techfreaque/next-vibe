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
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useRouter, useSearchParams } from "next-vibe/ui/hooks/use-navigation";
import type { JSX, ReactNode } from "react";
import { useEffect, useState } from "react";

import { scopedTranslation as storyScopedTranslation } from "@/_pages/(unbottled)/story/_components/i18n";
import { AccountOverview } from "@/credits/account/account-overview";
import { GuestBalanceLine } from "@/credits/account/guest-balance-line";
import { CreditsTabHeaderContent } from "@/credits/credits-tab-header";
import type { CreditsGetResponseOutput } from "@/credits/definition";
import { FreeCreditsStatus } from "@/credits/enum";
import type { CreditsHistoryGetResponseOutput } from "@/credits/history/definition";
import type { LowCreditPackNudgeData } from "@/credits/low-credit-pack-nudge-threshold";
import { CryptoUnderpaymentNotice } from "@/payment/checkout/crypto-underpayment-notice";
import type { NowPaymentsUnderpayment } from "@/payment/providers/nowpayments/payment-record";
import { CheckoutRetry } from "@/subscription/checkout-retry";
import { CheckoutReturnSuccess } from "@/subscription/checkout-return-success";
import { PlanOffer } from "@/subscription/create/plans-page/plan-offer";
import type { SubscriptionGetResponseOutput } from "@/subscription/definition";
import { useSubscription } from "@/subscription/hooks";

import { SubscriptionFrame } from "../_components/frame";
import { scopedTranslation } from "../i18n";
import { PurchaseSuccessView } from "./purchase-success";

interface Props {
  locale: CountryLanguage;
  user: JwtPayloadType;
  initialCredits: CreditsGetResponseOutput | null;
  initialSubscription: SubscriptionGetResponseOutput | null;
  initialHistory: CreditsHistoryGetResponseOutput | null;
  usedThisMonth: number | null;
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
        compact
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
        <Alert variant="success" icon={CheckCircle} className="mb-4">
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
  initialSubscription,
  initialHistory,
  usedThisMonth,
  packNudge,
  underpayments,
}: Props): JSX.Element {
  const logger = useLogger();
  const router = useRouter();
  const { t } = scopedTranslation.scopedT(locale);
  const addressReturn = usePaymentReturn();
  // A reopened return address whose payment was refunded since is no return:
  // its subscription never becomes active, so confirming would not end.
  const refunded = useSubscription(logger, user).read?.data?.refundedPaymentIds;
  const paymentReturn: PaymentReturn =
    addressReturn.providerPaymentId !== null &&
    refunded?.includes(addressReturn.providerPaymentId)
      ? { ...addressReturn, paymentStatus: null }
      : addressReturn;
  const partialReturn =
    paymentReturn.paymentStatus === "partial" ||
    underpayments.some(({ returnedCheckout }) => returnedCheckout);
  const [againDismissed, setAgainDismissed] = useState(false);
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

  const showReturnNotice =
    !partialReturn && paymentReturn.paymentStatus !== null;
  // What can be tried again waits below the balance. A payment on its way
  // comes first.
  const checkoutNotice = (only: "again" | "running"): ReactNode =>
    !user.isPublic &&
    !showReturnNotice &&
    !(only === "again" && againDismissed) && (
      <CheckoutRetry
        locale={locale}
        user={user}
        logger={logger}
        compact
        only={only}
        onDismiss={() => setAgainDismissed(only === "again")}
        cardNoticeShown
        emailFirst={
          initialCredits?.freeStatus === FreeCreditsStatus.VERIFY_EMAIL
        }
      />
    );
  return (
    <SubscriptionFrame
      locale={locale}
      active="overview"
      returnNotice={showReturnNotice}
      subscription={initialSubscription}
    >
      {(showReturnNotice || underpayments.length > 0) && (
        <Div className="pt-6 empty:hidden">
          {underpaymentNotice && (
            <Div className="-mx-4 empty:hidden">{underpaymentNotice}</Div>
          )}
          {showReturnNotice && (
            <PaymentResultBanner
              locale={locale}
              user={user}
              paymentReturn={paymentReturn}
            />
          )}
        </Div>
      )}
      <Div className="pt-6 empty:hidden">{checkoutNotice("running")}</Div>
      {/* Visitors come for the price: the offer first, then how it works. */}
      {user.isPublic && (
        <>
          {initialCredits && (
            <GuestBalanceLine locale={locale} credits={initialCredits} />
          )}
          <PlanOffer
            locale={locale}
            heading={t("meta.overview.heading")}
            guest
            lineAbove={initialCredits !== null}
          />
        </>
      )}
      <CreditsTabHeaderContent
        activeTab="overview"
        initialBalance={initialCredits ?? undefined}
        packNudge={packNudge}
        user={user}
        locale={locale}
        logger={logger}
        onTabChange={(tab) => router.push(`/${locale}/subscription/${tab}`)}
      />
      {!user.isPublic && (
        <AccountOverview
          locale={locale}
          user={user}
          logger={logger}
          initialCredits={initialCredits}
          initialHistory={initialHistory}
          usedThisMonth={usedThisMonth}
          packNudge={packNudge}
          checkoutNotice={checkoutNotice("again")}
        />
      )}
    </SubscriptionFrame>
  );
}
