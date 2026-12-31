"use client";

/**
 * "How do you want to pay?": one list for plans and credit packs. With
 * `cryptoOnly` the buyer already chose crypto and only that step shows.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { CreditCard } from "next-vibe/ui/components/icons/CreditCard";
import { Smartphone } from "next-vibe/ui/components/icons/Smartphone";
import type { JSX } from "react";

import { scopedTranslation as purchaseTranslation } from "@/credits/purchase/i18n";
import { PaymentProvider, type PaymentProviderValue } from "@/payment/enum";
import { scopedTranslation as plansPageTranslation } from "@/subscription/create/plans-page/i18n";
import { ONE_TIME_PLAN_DAYS } from "@/subscription/one-time-plan";

import type { CheckoutMethodVisibility } from "./card-access";
import { CardPaymentsBlockedNotice } from "./card-blocked-notice";
import { CryptoCheckoutOption } from "./crypto-checkout-option";
import { PAGE_DIALOG, PAGE_DIALOG_HEADER } from "./dialog-class";
import { scopedTranslation } from "./i18n";
import { PaymentMethodRow } from "./payment-method-row";

export function PaymentMethodDialog({
  open,
  onOpenChange,
  locale,
  visibility,
  cryptoOnly = false,
  upiAvailable = false,
  summary,
  amountUsd,
  cryptoMinUsd,
  belowMinimumNotice,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: CountryLanguage;
  visibility: CheckoutMethodVisibility;
  cryptoOnly?: boolean;
  /** Offer UPI: the visitor is in India and buys a monthly plan. */
  upiAvailable?: boolean;
  /** What is being bought and its price, the last look before paying. */
  summary?: string;
  /** US list price of what is being bought (crypto floor check). */
  amountUsd: number;
  cryptoMinUsd: number;
  /** Why crypto is switched off for a small amount. */
  belowMinimumNotice: string;
  /** prefillEmail: the crypto step's email box; true for card picks. */
  onSelect: (
    provider: typeof PaymentProviderValue,
    prefillEmail: boolean,
    payOnce?: boolean,
  ) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: pageT } = plansPageTranslation.scopedT(locale);
  const { t: purchaseT } = purchaseTranslation.scopedT(locale);
  const direct = cryptoOnly && visibility.showCryptoOption;
  // One card row: Whop takes the card whenever it is open.
  const cardProvider = visibility.showWhopOption
    ? PaymentProvider.WHOP
    : visibility.showStripeOption && !visibility.showCardPausedNotice
      ? PaymentProvider.STRIPE
      : null;
  const crypto = visibility.showCryptoOption && (
    <CryptoCheckoutOption
      locale={locale}
      direct={direct}
      amountUsd={amountUsd}
      minimumUsd={cryptoMinUsd}
      acceptsCards={visibility.cryptoAcceptsCards}
      title={
        visibility.cryptoAcceptsCards
          ? t("availability.nowpaymentsCardLabel")
          : purchaseT("post.provider.nowpayments")
      }
      description={
        visibility.cryptoAcceptsCards
          ? t("availability.nowpaymentsCardDescription")
          : purchaseT("post.provider.nowpaymentsDescription")
      }
      belowMinimumNotice={belowMinimumNotice}
      onSelect={(prefillEmail) =>
        onSelect(PaymentProvider.NOWPAYMENTS, prefillEmail)
      }
    />
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent startOnDialog className={PAGE_DIALOG}>
        <DialogHeader className={PAGE_DIALOG_HEADER}>
          <DialogTitle className="text-xl">
            {pageT(direct ? "crypto" : "method")}
          </DialogTitle>
          {summary && (
            <Div
              data-testid="payment-summary"
              className="text-base font-medium text-foreground"
            >
              {summary}
            </Div>
          )}
          <DialogDescription className="text-[15px] leading-snug">
            {t("guardianConsent")}
          </DialogDescription>
        </DialogHeader>
        {direct ? (
          crypto
        ) : (
          <>
            {visibility.cardPaymentsBlocked && (
              <CardPaymentsBlockedNotice
                locale={locale}
                cryptoAvailable={visibility.showCryptoOption}
              />
            )}
            {visibility.showCardPausedNotice && (
              <Div
                data-testid="card-checkout-paused"
                className="text-[15px] leading-snug"
              >
                {t("availability.cardPaused")}
              </Div>
            )}
            <Div className="divide-y overflow-hidden rounded-xl border empty:hidden">
              {visibility.showWhopOption && upiAvailable && (
                <PaymentMethodRow
                  icon={Smartphone}
                  data-testid="upi-option"
                  title={t("availability.upiLabel")}
                  description={t("availability.upiDescription", {
                    days: ONE_TIME_PLAN_DAYS,
                  })}
                  onSelect={() => onSelect(PaymentProvider.WHOP, true, true)}
                />
              )}
              {cardProvider && (
                <PaymentMethodRow
                  icon={CreditCard}
                  data-testid={
                    cardProvider === PaymentProvider.WHOP
                      ? "whop-card-option"
                      : "stripe-card-option"
                  }
                  title={t("availability.whopCardLabel")}
                  description={
                    cardProvider === PaymentProvider.STRIPE
                      ? purchaseT("post.provider.stripeDescription")
                      : t(
                          upiAvailable
                            ? "availability.cardRenewsDescription"
                            : "availability.whopCardDescription",
                        )
                  }
                  onSelect={() => onSelect(cardProvider, true)}
                />
              )}
              {crypto}
            </Div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
