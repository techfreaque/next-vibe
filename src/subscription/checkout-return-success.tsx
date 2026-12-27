"use client";

/**
 * Provider sent the buyer back with "success". Our risk review may still
 * hold the card payment for a few seconds: show the calm confirming state
 * (polls until resolved), the retry screen when the returned payment failed,
 * otherwise the normal success banner.
 */

import type { ReactNode } from "react";

import { declineReason } from "@/payment/checkout/decline-reason";
import { PaymentProvider } from "@/payment/enum";

import {
  CheckoutConfirming,
  type CheckoutConfirmingProps,
} from "./checkout-confirming";
import { CheckoutProcessing } from "./checkout-processing";
import { CheckoutRetry } from "./checkout-retry";
import { SubscriptionStatus } from "./enum";
import { useSubscription } from "./hooks";

interface CheckoutReturnSuccessProps extends CheckoutConfirmingProps {
  /** Whop `payment` URL param (pay_ id), when the provider sent one. */
  paymentId: string | null;
  whopSubscription?: boolean;
  /** The normal success banner, shown once nothing is held. */
  success: ReactNode;
}

/** Resolve the provider's return with the latest known payment state. */
export function CheckoutReturnSuccess({
  locale,
  user,
  logger,
  paymentId,
  whopSubscription,
  success,
}: CheckoutReturnSuccessProps): ReactNode {
  const subscription = useSubscription(logger, user);
  const data = subscription.read?.data;
  if (user.isPublic) {
    return success;
  }
  // First read still loading: the calm state, never an unconfirmed
  // "credits added".
  if (!data) {
    return subscription.read?.isLoading ? (
      <CheckoutConfirming locale={locale} user={user} logger={logger} />
    ) : (
      success
    );
  }
  const unpaid = data.unpaidCheckout;
  const samePayment =
    !unpaid?.paymentId || !paymentId || unpaid.paymentId === paymentId;
  if (unpaid?.status === "processing" && samePayment) {
    return (
      <CheckoutProcessing
        checkout={unpaid}
        cardAvailable={
          data.checkoutProviders?.includes(PaymentProvider.WHOP) === true
        }
        locale={locale}
        user={user}
        logger={logger}
      />
    );
  }
  if (unpaid?.status === "confirming" && samePayment) {
    return <CheckoutConfirming locale={locale} user={user} logger={logger} />;
  }
  const reason = declineReason(unpaid?.failureCode);
  // The provider can return checkout success before its payment webhook
  // arrives. A terminal failure for that exact payment takes precedence.
  const matchesReturnedPayment =
    paymentId !== null && paymentId === unpaid?.paymentId;
  if (
    unpaid?.status === "failed" &&
    (matchesReturnedPayment ||
      reason === "reviewVoided" ||
      unpaid.bankDebit !== undefined) &&
    samePayment
  ) {
    return (
      <CheckoutRetry
        locale={locale}
        user={user}
        logger={logger}
        returnStatus="failed"
        returnKind={unpaid.kind}
        returnPaymentId={paymentId}
      />
    );
  }
  if (
    whopSubscription &&
    data.status !== SubscriptionStatus.ACTIVE &&
    data.status !== SubscriptionStatus.TRIALING
  ) {
    return <CheckoutConfirming locale={locale} user={user} logger={logger} />;
  }
  return success;
}
