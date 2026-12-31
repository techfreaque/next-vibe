/**
 * Payment-method choice for a plan purchase (Card, Crypto).
 *
 * Shared by the buy page and the "Move my plan" card, so both offer the same
 * choice with the same availability rules. `allowStripe=false` hides the old
 * Stripe card option (the switch never goes back to it).
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

import { resolveCheckoutMethodVisibility } from "@/payment/checkout/card-access";
import { PaymentMethodDialog } from "@/payment/checkout/payment-method-dialog";
import type { PaymentProviderValue } from "@/payment/enum";

import { scopedTranslation } from "../i18n";

interface PlanProviderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: CountryLanguage;
  /** Providers open for new checkouts; undefined = unknown (all offered). */
  checkoutProviders: readonly (typeof PaymentProviderValue)[] | undefined;
  nowPaymentsAcceptsCards: boolean;
  /** True when card payments are blocked on the viewer's account. */
  cardPaymentsBlocked?: boolean;
  cryptoMinUsd: number;
  /** The plan and its price, shown above the methods. */
  summary?: string;
  /** US list price of the plan being bought (crypto floor check). */
  amountUsd: number;
  allowStripe?: boolean;
  /** The buyer tapped "Pay with crypto": no list of methods. */
  cryptoOnly?: boolean;
  /** Offer UPI: the visitor is in India and buys a monthly plan. */
  upiAvailable?: boolean;
  /** prefillEmail: NOWPayments "fill in my email" box; true for card picks. */
  onSelect: (
    provider: typeof PaymentProviderValue,
    prefillEmail: boolean,
    payOnce?: boolean,
  ) => void;
}

export function PlanProviderDialog({
  open,
  onOpenChange,
  locale,
  checkoutProviders,
  nowPaymentsAcceptsCards,
  cardPaymentsBlocked = false,
  cryptoMinUsd,
  summary,
  amountUsd,
  allowStripe = true,
  cryptoOnly = false,
  upiAvailable = false,
  onSelect,
}: PlanProviderDialogProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);

  const visibility = resolveCheckoutMethodVisibility({
    checkoutProviders,
    nowPaymentsAcceptsCards,
    cardPaymentsBlocked,
    allowStripe,
  });

  return (
    <PaymentMethodDialog
      open={open}
      onOpenChange={onOpenChange}
      locale={locale}
      visibility={visibility}
      cryptoOnly={cryptoOnly}
      upiAvailable={upiAvailable}
      summary={summary}
      amountUsd={amountUsd}
      cryptoMinUsd={cryptoMinUsd}
      belowMinimumNotice={t("buy.provider.cryptoAmountTooLow")}
      onSelect={onSelect}
    />
  );
}
