"use client";

import { useProviderAvailability } from "next-vibe/agent/availability/env-availability-store";
import { getAvailableChatModelCount } from "next-vibe/agent/models/all-models";
import { useTranslation } from "next-vibe/core/i18n/core/client";
import {
  stableIntlLocale,
  toIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";
import { UserRole } from "next-vibe/identity/roles/enum";
import { Button } from "next-vibe/ui/components/button";
import { Card, CardContent } from "next-vibe/ui/components/card";
import { Div } from "next-vibe/ui/components/div";
import { EarlyTaps } from "next-vibe/ui/components/early-taps";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { Coins } from "next-vibe/ui/components/icons/Coins";
import { ExternalLink as ExternalLinkIcon } from "next-vibe/ui/components/icons/ExternalLink";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Lock } from "next-vibe/ui/components/icons/Lock";
import { Minus } from "next-vibe/ui/components/icons/Minus";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Sparkles } from "next-vibe/ui/components/icons/Sparkles";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import { H1, H3, P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useSearchParams } from "next-vibe/ui/hooks/use-navigation";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { executeQuery } from "next-vibe/unified-ui/hooks/query-executor";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";
import { useContext, useEffect, useRef, useState } from "react";

import { scopedTranslation as pageTranslation } from "@/_pages/(shop)/subscription/i18n";
import { PlanAttention } from "@/credits/account/plan-attention";
import { PlanNextDate } from "@/credits/account/plan-next-date";
import { AdminCreditsSection } from "@/credits/admin-credits-section";
import { InitialCreditBalanceContext } from "@/credits/balance-context";
import { CreditsTabHeader } from "@/credits/credits-tab-header";
import { FreeCreditsStatus } from "@/credits/enum";
import purchaseDefinitions from "@/credits/purchase/definition";
import { scopedTranslation as purchaseScopedTranslation } from "@/credits/purchase/i18n";
import {
  isCardPaymentsBlockedError,
  resolveCheckoutMethodVisibility,
} from "@/payment/checkout/card-access";
import { CardPaymentsBlockedNotice } from "@/payment/checkout/card-blocked-notice";
import {
  cryptoAmountUsd,
  minCryptoPacks,
} from "@/payment/checkout/crypto-coins";
import { declineReason } from "@/payment/checkout/decline-reason";
import { scopedTranslation as checkoutScopedTranslation } from "@/payment/checkout/i18n";
import { PaymentMethodDialog } from "@/payment/checkout/payment-method-dialog";
import { PaymentProvider, type PaymentProviderValue } from "@/payment/enum";
import { navigateToCheckout } from "@/payment/utils/redirect";
import { usePriceLocale } from "@/products/account-currency";
import { scopedTranslation as productsTranslation } from "@/products/i18n";
import { ProductIds, productsRepository } from "@/products/platform-products";
import {
  formatPriceLabel,
  getPricingParams,
  getSubscriptionTiers,
} from "@/products/repository-client";

import { CheckoutCardTip } from "../checkout-card-tip";
import { CheckoutRetry, waitingCheckout } from "../checkout-retry";
import subscriptionDefinitions from "../definition";
import { BillingInterval, SubscriptionStatus } from "../enum";
import { useSubscription } from "../hooks";
import { KeepPlanOffer } from "../keep-plan-offer";
import { getPlanOfferState } from "../plan-offers";
import { PlanUnknownNotice } from "../plan-unknown-notice";
import type definition from "./definition";
import { PlanPicker } from "./plan-picker";
import { PlanProviderDialog } from "./plan-provider-dialog";
import { scopedTranslation as plansPageTranslation } from "./plans-page/i18n";
import { PageError, PageFormError } from "./plans-page/page-error";
import { PlanOffer } from "./plans-page/plan-offer";
import { type CryptoOnly, PlanQuestions } from "./plans-page/plan-questions";
import { PlanRows } from "./plans-page/plan-rows";
import { PlansPageContext } from "./plans-page-context";
import { PricingFaq } from "./pricing-faq";
import { useLandOnHash } from "./use-land-on-hash";
import { directCardProvider, usePlanCheckout } from "./use-plan-checkout";

const MIN_QTY = 1;

function formatPrice(price: number, locale: string, currency: string): string {
  return new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "currency",
    currency,
  }).format(price);
}

/** A short label on a phone, where the rest stands right above the button. */
function FitLabel({
  short,
  long,
}: {
  short: string;
  long: string;
}): JSX.Element {
  return (
    <>
      <Span className="sm:hidden">{short}</Span>
      <Span className="hidden sm:inline">{long}</Span>
    </>
  );
}

export function SubscriptionCreateContainer(): JSX.Element {
  const plansPage = useContext(PlansPageContext);
  const initialBalance = useContext(InitialCreditBalanceContext);
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();

  const { locale: currentLocale } = useTranslation();
  const { t: tPurchase } = purchaseScopedTranslation.scopedT(currentLocale);
  const { t: planT } = plansPageTranslation.scopedT(currentLocale);
  const { t: pageT } = pageTranslation.scopedT(currentLocale);
  const { t: tProducts } = productsTranslation.scopedT(currentLocale);
  const { t: tCheckout } = checkoutScopedTranslation.scopedT(currentLocale);

  const isAdmin = !user.isPublic && user.roles.includes(UserRole.ADMIN);
  const isAuthenticated = !user.isPublic;
  const availability = useProviderAvailability();
  const totalModelCount = getAvailableChatModelCount(false, availability);

  const subscriptionEndpoint = useSubscription(logger, user, isAuthenticated);
  const currentSubscription = subscriptionEndpoint.read?.data;

  const offerState = getPlanOfferState({
    isPublic: user.isPublic,
    subscription: currentSubscription,
  });
  const priceLocale = usePriceLocale(
    locale,
    currentSubscription?.accountCurrency,
  );
  const pricing = getPricingParams(priceLocale);
  const wantsCrypto = useSearchParams().get("pay") === "crypto";
  useLandOnHash(Boolean(plansPage) && offerState.mode === "topUp");

  const products = productsRepository.getProducts(priceLocale);
  const packProduct = products[ProductIds.CREDIT_PACK];
  const packPrice = packProduct.price;
  const packCredits = packProduct.credits;

  const [isPackProviderModalOpen, setIsPackProviderModalOpen] = useState(false);
  const [packCryptoOnly, setPackCryptoOnly] = useState(false);
  const checkout = usePlanCheckout({
    locale,
    user,
    logger,
    subscription: currentSubscription,
    refetchSubscription: () => {
      void subscriptionEndpoint.read?.refetch();
    },
  });
  const {
    checkoutProviders,
    nowPaymentsAcceptsCards,
    upiAvailable,
    cryptoMinUsd,
  } = checkout;

  // Purchase credit pack
  const purchaseEndpoint = useEndpoint(purchaseDefinitions, {}, logger, user);
  const packForm = purchaseEndpoint.create?.form;
  const packSubmit = purchaseEndpoint.create?.onSubmit;
  const packResponse = purchaseEndpoint.create?.response;
  const packValue =
    packResponse?.success === true ? packResponse.data : undefined;
  const packIsSubmitting = purchaseEndpoint.create?.isSubmitting ?? false;
  const fewestCryptoPacks = minCryptoPacks(cryptoMinUsd);

  const handlePackBuy = (cryptoOnly = false): void => {
    setPackCryptoOnly(cryptoOnly);
    setIsPackProviderModalOpen(true);
  };

  const handlePackProviderSelect = (
    provider: typeof PaymentProviderValue,
    prefillPaymentEmail: boolean,
  ): void => {
    setIsPackProviderModalOpen(false);
    packForm?.setValue("productId", ProductIds.CREDIT_PACK);
    packForm?.setValue("quantity", packQty);
    packForm?.setValue("provider", provider);
    packForm?.setValue("prefillPaymentEmail", prefillPaymentEmail);
    void packSubmit?.();
  };

  const packBlockedError = isCardPaymentsBlockedError(packResponse);
  const cardPaymentsBlocked = checkout.cardPaymentsBlocked || packBlockedError;
  const packVisibility = resolveCheckoutMethodVisibility({
    checkoutProviders,
    nowPaymentsAcceptsCards,
    cardPaymentsBlocked,
  });

  // No card on this account: the main button is the crypto one, and the
  // quantity starts at what crypto can buy.
  const noCardForPack = cardPaymentsBlocked && packVisibility.showCryptoOption;
  const minPacks =
    noCardForPack && !packVisibility.cryptoAcceptsCards
      ? fewestCryptoPacks
      : MIN_QTY;
  // Started and not paid: this page picks it again instead of offering it
  // twice, once in a box and once in the list.
  const waiting =
    plansPage && !plansPage.returnNotice && !cardPaymentsBlocked
      ? waitingCheckout(currentSubscription)
      : null;
  const refused =
    plansPage && currentSubscription?.unpaidCheckout?.status === "failed"
      ? currentSubscription.unpaidCheckout
      : null;
  const started = waiting ?? refused;
  const resumePlan =
    offerState.mode === "plans" &&
    started?.kind === "subscription" &&
    started.planId &&
    started.billingInterval &&
    !started.payOnce
      ? {
          planId: started.planId,
          interval: started.billingInterval,
          failed: started === refused,
        }
      : null;
  const resumePacks =
    offerState.mode === "topUp" && waiting?.kind === "credits"
      ? (waiting.quantity ?? null)
      : null;
  const [planChosen, setPlanChosen] = useState(false);
  const [packQtyPicked, setPackQtyPicked] = useState(false);
  const packQty = Math.max(
    minPacks,
    (packQtyPicked ? null : resumePacks) ??
      packForm?.watch("quantity") ??
      MIN_QTY,
  );
  const totalPrice = packPrice * packQty;
  const totalCredits = packCredits * packQty;
  const setPackQty = (next: number): void => {
    setPackQtyPicked(true);
    packForm?.setValue("quantity", Math.max(minPacks, next), {
      shouldValidate: true,
    });
  };

  const packCardProvider = directCardProvider(packVisibility);
  // The page arrives before the live check of the payment methods: a tap in
  // between waits for it instead of asking for a method.
  const [packWanted, setPackWanted] = useState(false);
  const methodsPending =
    checkoutProviders === undefined && subscriptionEndpoint.read?.isFetching;
  const buyPack = async (): Promise<void> => {
    let provider = packCardProvider;
    if (methodsPending) {
      setPackWanted(true);
      const fresh = await executeQuery({
        endpoint: subscriptionDefinitions.GET,
        logger,
        user,
        locale,
        requestData: undefined,
        pathParams: undefined,
      });
      setPackWanted(false);
      provider = fresh.success
        ? directCardProvider(
            resolveCheckoutMethodVisibility({
              checkoutProviders: fresh.data.checkoutProviders,
              nowPaymentsAcceptsCards:
                fresh.data.nowPaymentsAcceptsCards === true,
              cardPaymentsBlocked: fresh.data.cardPaymentsBlocked === true,
            }),
          )
        : null;
    }
    if (provider) {
      handlePackProviderSelect(provider, true);
    } else {
      handlePackBuy();
    }
  };
  useEffect(() => {
    if (packValue?.checkoutUrl) {
      navigateToCheckout(packValue.checkoutUrl, locale, logger);
    }
  }, [packValue?.checkoutUrl, locale, logger]);
  const packError =
    packResponse?.success === false && !packBlockedError
      ? packResponse.message
      : null;
  // A pack our security check stopped is likely to be declined again: say so
  // before the tap, and put crypto first.
  const lastCheckout = currentSubscription?.unpaidCheckout;
  const packStopped =
    lastCheckout?.kind === "credits" &&
    lastCheckout.status === "failed" &&
    declineReason(lastCheckout.failureCode) === "reviewVoided";
  const packDeclined =
    packError ?? (packStopped ? tCheckout("retry.reason.other") : null);
  const packCryptoReady =
    packVisibility.showCryptoOption &&
    (packVisibility.cryptoAcceptsCards || packQty >= fewestCryptoPacks);
  // Nothing refused this purchase: the same button does it again.
  const packTryAgain =
    packResponse?.success === false && packResponse.errorType.errorCode >= 500;
  // Crypto stands beside the card then, never in its place: only an account
  // without cards gets it as the main button.
  const packRefused = packStopped || (packError !== null && !packTryAgain);
  const offerCrypto =
    packRefused && packCardProvider !== null && packVisibility.showCryptoOption;
  // One pack can be too little for crypto: the button names what works.
  const cryptoPacks = packCryptoReady ? packQty : fewestCryptoPacks;

  const checkoutRetry =
    isAuthenticated &&
    !plansPage?.returnNotice &&
    (!resumePlan || resumePlan.failed) &&
    resumePacks === null ? (
      <CheckoutRetry
        locale={locale}
        user={user}
        logger={logger}
        compact={Boolean(plansPage)}
        cardNoticeShown={checkout.cardPaymentsBlocked}
        pickedBelow={resumePlan !== null}
        emailFirst={
          initialBalance?.freeStatus === FreeCreditsStatus.VERIFY_EMAIL
        }
      />
    ) : null;

  const failedPaymentOnTop =
    Boolean(plansPage) &&
    currentSubscription?.status === SubscriptionStatus.PAST_DUE;
  // The failed payment on top of the Plans page says it already.
  const noticeOnTop =
    failedPaymentOnTop && currentSubscription?.cardPaymentsBlocked === true;
  const cardBlockedNotice =
    cardPaymentsBlocked && !noticeOnTop ? (
      <CardPaymentsBlockedNotice
        locale={currentLocale}
        cryptoAvailable={packVisibility.showCryptoOption}
      />
    ) : null;

  const cardTip =
    !cardPaymentsBlocked && currentSubscription?.recentCardAuthFailure ? (
      <CheckoutCardTip
        locale={locale}
        cardCountry={currentSubscription.cardCountry}
      />
    ) : null;

  const startError = checkout.checkError ? (
    plansPage ? (
      <PageError message={checkout.checkError} />
    ) : (
      <Div role="alert" className="text-sm text-destructive">
        {checkout.checkError}
      </Div>
    )
  ) : checkout.refusedCard ? null : plansPage ? (
    <PageFormError />
  ) : (
    <FormAlertWidget field={{}} />
  );
  const planPicker = (
    <PlanPicker
      key={`${offerState.currentTier ?? "none"}-${offerState.currentInterval ?? "none"}`}
      locale={locale}
      user={user}
      logger={logger}
      state={offerState}
      subscription={currentSubscription}
      modelCount={totalModelCount}
      onStart={checkout.startPlan}
      rows={Boolean(plansPage)}
      onChoice={setPlanChosen}
      onPayAgain={(plan) =>
        checkout.openPlanCheckout(
          plan,
          BillingInterval.MONTHLY,
          PaymentProvider.WHOP,
          true,
          true,
        )
      }
      upiAvailable={upiAvailable && !cardPaymentsBlocked}
      startPending={checkout.busy}
      cardPaymentsBlocked={cardPaymentsBlocked}
      cryptoAvailable={packVisibility.showCryptoOption}
      onCardPaymentsBlocked={checkout.onCardRefused}
      startError={startError}
    />
  );

  const packDisabled =
    packIsSubmitting ||
    Boolean(packValue?.checkoutUrl) ||
    (cardPaymentsBlocked && !packVisibility.showCryptoOption);
  const dialogPlan = checkout.methodDialog.plan;
  const dialogTier = dialogPlan
    ? getSubscriptionTiers(priceLocale).find(
        ({ planId }) => planId === dialogPlan.plan,
      )
    : undefined;
  const dialogPlanLabel = dialogTier
    ? dialogPlan?.interval === BillingInterval.YEARLY
      ? `${tProducts(dialogTier.name)}, ${dialogTier.yearlyPriceLabel ?? ""} ${planT("perYear")}`
      : `${tProducts(dialogTier.name)}, ${dialogTier.priceLabel} ${planT("perMonth")}`
    : undefined;
  const packTotalLabel = formatPriceLabel(
    totalPrice,
    packProduct.currency,
    locale,
  );
  const cryptoPackLabel = planT("cryptoPacks", {
    credits: (packCredits * cryptoPacks).toLocaleString(toIntlLocale(locale)),
    price: formatPriceLabel(
      packPrice * cryptoPacks,
      packProduct.currency,
      locale,
    ),
  });
  const packBuyLabel = planT("packBuy", {
    credits: totalCredits.toLocaleString(toIntlLocale(locale)),
    price: packTotalLabel,
  });
  // Another amount than the one picked is never offered without saying why.
  const cryptoFrom =
    packVisibility.showCryptoOption && cryptoPacks !== packQty ? (
      <Span data-testid="pack-crypto-from">
        {planT("cryptoFrom", {
          credits: (packCredits * cryptoPacks).toLocaleString(
            toIntlLocale(locale),
          ),
        })}
      </Span>
    ) : null;
  const payPackWithCrypto = (): void => {
    setPackQty(cryptoPacks);
    handlePackBuy(true);
  };
  // "Pay with crypto" on another page leads straight to that step, once the
  // plan and the crypto minimum are known.
  const cryptoOpened = useRef(false);
  const canOpenCrypto =
    wantsCrypto &&
    offerState.mode === "topUp" &&
    packVisibility.showCryptoOption;
  useEffect(() => {
    if (canOpenCrypto && !cryptoOpened.current) {
      cryptoOpened.current = true;
      payPackWithCrypto();
    }
  });
  const packCard = plansPage ? (
    <Div id="pack-card" className="scroll-mt-4">
      {resumePacks !== null && (
        <P data-testid="pack-waiting" className="m-0 mb-4 text-base">
          {`${tCheckout("retry.pendingItem", {
            item: `${tPurchase("post.pack.qtyCredits", {
              count: (packCredits * resumePacks).toLocaleString(
                toIntlLocale(locale),
              ),
            })}, ${formatPriceLabel(
              packPrice * resumePacks,
              packProduct.currency,
              locale,
            )}`,
          })}. ${tCheckout("retry.nothingCharged")}`}
        </P>
      )}
      <Div className="flex flex-col gap-4 border-y py-5 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-8 md:py-6">
        <Div className="flex min-w-0 flex-1 items-baseline justify-between gap-6 md:justify-start">
          <Span className="text-xl font-semibold tracking-tight sm:text-2xl">
            {tPurchase("post.pack.qtyCredits", {
              count: totalCredits.toLocaleString(toIntlLocale(locale)),
            })}
          </Span>
          <Span className="text-xl font-semibold tabular-nums tracking-tight sm:text-2xl">
            {packTotalLabel}
          </Span>
        </Div>
        {packDeclined && (
          <Div
            data-testid="pack-declined"
            className="md:order-first md:basis-full"
          >
            {packError ? (
              <PageError message={packError} />
            ) : (
              <Span className="text-base">{packDeclined}</Span>
            )}
          </Div>
        )}
        <Div
          className={cn(
            "flex items-center gap-3 md:gap-6",
            noCardForPack && "flex-wrap md:flex-nowrap",
          )}
        >
          <Div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="outline"
              className="h-12 w-11 px-0"
              onClick={() => setPackQty(packQty - 1)}
              aria-label={`− ${tPurchase("post.pack.qtyCredits", {
                count: packCredits.toLocaleString(toIntlLocale(locale)),
              })}`}
              disabled={packQty <= minPacks}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <Span
              data-testid="pack-quantity"
              className="w-8 text-center text-lg font-medium tabular-nums"
            >
              {packQty}
            </Span>
            <Button
              type="button"
              variant="outline"
              className="h-12 w-11 px-0"
              onClick={() => setPackQty(packQty + 1)}
              aria-label={`+ ${tPurchase("post.pack.qtyCredits", {
                count: packCredits.toLocaleString(toIntlLocale(locale)),
              })}`}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </Div>
          <Button
            type="button"
            // One main button: keeping a canceled plan, paying the open
            // renewal or the plan just picked comes first.
            variant={
              currentSubscription?.canKeep ||
              planChosen ||
              (failedPaymentOnTop && !cardPaymentsBlocked)
                ? "outline"
                : "default"
            }
            className={cn(
              "h-auto min-h-12 min-w-0 flex-1 whitespace-normal text-balance px-3 text-[15px] leading-tight sm:text-base md:min-w-80",
              noCardForPack && "basis-full md:basis-auto",
            )}
            data-testid="pack-buy"
            onClick={() =>
              noCardForPack ? payPackWithCrypto() : void buyPack()
            }
            disabled={packDisabled || packWanted}
          >
            {(packIsSubmitting || packWanted) && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            {noCardForPack ? (
              cryptoPackLabel
            ) : packTryAgain ? (
              <FitLabel
                short={planT("tryAgain")}
                long={`${planT("tryAgain")}: ${packBuyLabel}`}
              />
            ) : resumePacks === packQty ? (
              tCheckout("retry.resumeCheckout")
            ) : (
              // The number of credits stands right above on a phone.
              <FitLabel
                short={planT("packBuyShort", { price: packTotalLabel })}
                long={packBuyLabel}
              />
            )}
          </Button>
        </Div>
      </Div>
      {packDeclined && offerCrypto && (
        <Button
          type="button"
          variant="outline"
          data-testid="pack-crypto"
          className="mt-4 h-auto min-h-12 w-full whitespace-normal text-balance px-3 text-[15px] sm:text-base md:ml-auto md:flex md:w-80"
          onClick={payPackWithCrypto}
          disabled={packIsSubmitting}
        >
          {cryptoPackLabel}
        </Button>
      )}
      {cardBlockedNotice && <Div className="mt-4">{cardBlockedNotice}</Div>}
      <Div className="mt-3 flex flex-col gap-1 text-[15px] text-muted-foreground">
        <P className="m-0 leading-normal">
          {planT("packNote")} {tCheckout("guardianConsent")}
        </P>
        <Div className="flex flex-wrap items-center gap-x-6">
          {cryptoFrom}
          {packCardProvider &&
            packVisibility.showCryptoOption &&
            !offerCrypto && (
              // One pack is below the crypto minimum: the link names what is enough.
              <Button
                type="button"
                variant="link"
                data-testid="pack-crypto"
                className="h-auto px-0 py-1 text-[15px] font-normal text-foreground underline"
                onClick={payPackWithCrypto}
                disabled={packIsSubmitting}
              >
                {packCryptoReady ? planT("crypto") : cryptoPackLabel}
              </Button>
            )}
          {packValue?.checkoutUrl && (
            <ExternalLink
              href={packValue.checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 text-foreground underline underline-offset-4"
            >
              {tPurchase("post.openCheckout")}
            </ExternalLink>
          )}
        </Div>
      </Div>
    </Div>
  ) : (
    <Card id="pack-card" className="scroll-mt-20 overflow-hidden rounded-xl">
      <CardContent className="flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center md:justify-between md:gap-8">
        <Div className="flex min-w-0 flex-col gap-4">
          <Div className="flex items-start gap-3">
            <Span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Coins className="h-5 w-5" />
            </Span>
            <Div className="flex min-w-0 flex-col gap-0.5">
              <H3 className="m-0 text-lg font-semibold tracking-tight">
                {t("tiers.topUp.heading")}
              </H3>
              <Span className="text-sm text-muted-foreground">
                {t("tiers.topUp.subheading")}
              </Span>
            </Div>
          </Div>
          <Div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <Span className="text-3xl font-semibold tabular-nums tracking-tight">
              {pricing.packPrice}
            </Span>
            <Span className="text-sm text-muted-foreground">
              {tPurchase("post.pack.perPack")}
            </Span>
            <Span className="flex items-center gap-1.5 text-sm font-medium text-primary">
              <Sparkles className="h-4 w-4" />
              {tPurchase("post.pack.features.credits", {
                count: packCredits.toLocaleString(toIntlLocale(locale)),
              })}
            </Span>
          </Div>
        </Div>
        <Div className="flex w-full flex-col gap-3 md:w-80 md:shrink-0">
          <Div className="flex items-center overflow-hidden rounded-lg border border-border">
            <Button
              type="button"
              variant="ghost"
              size="lg"
              className="h-12 w-12 shrink-0 rounded-none border-r border-border px-0"
              onClick={() => setPackQty(packQty - 1)}
              aria-label={`− ${tPurchase("post.pack.qtyCredits", {
                count: packCredits.toLocaleString(toIntlLocale(locale)),
              })}`}
              disabled={packQty <= minPacks}
            >
              <Minus className="h-5 w-5" />
            </Button>
            <Div className="flex h-12 flex-1 select-none flex-col items-center justify-center">
              <Span className="text-xl font-bold tabular-nums leading-tight">
                {packQty}
              </Span>
              <Span className="text-xs text-muted-foreground">
                {tPurchase("post.pack.qtyCredits", {
                  count: totalCredits.toLocaleString(toIntlLocale(locale)),
                })}
              </Span>
            </Div>
            <Button
              type="button"
              variant="ghost"
              size="lg"
              className="h-12 w-12 shrink-0 rounded-none border-l border-border px-0"
              onClick={() => setPackQty(packQty + 1)}
              aria-label={`+ ${tPurchase("post.pack.qtyCredits", {
                count: packCredits.toLocaleString(toIntlLocale(locale)),
              })}`}
            >
              <Plus className="h-5 w-5" />
            </Button>
          </Div>
          <Button
            type="button"
            className="h-11 w-full"
            data-testid="pack-buy"
            onClick={() => handlePackBuy()}
            disabled={packDisabled}
          >
            {packIsSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : null}
            {packQty > 1
              ? tPurchase("post.pack.totalSummary", {
                  totalCredits: totalCredits.toLocaleString(
                    toIntlLocale(locale),
                  ),
                  totalPrice: formatPrice(
                    totalPrice,
                    locale,
                    packProduct.currency,
                  ),
                })
              : tPurchase("post.submit.text")}
          </Button>
          {packError && (
            <Div
              role="alert"
              className="flex items-start gap-1.5 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <Span>{packError}</Span>
            </Div>
          )}
          {packValue?.checkoutUrl && (
            <Button variant="outline" className="w-full" asChild>
              <ExternalLink
                href={packValue.checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2"
              >
                <ExternalLinkIcon className="h-4 w-4" />
                {tPurchase("post.openCheckout")}
              </ExternalLink>
            </Button>
          )}
        </Div>
      </CardContent>
    </Card>
  );

  // The answers below the plans name what this account can really buy.
  const cryptoOnly: CryptoOnly | undefined =
    !user.isPublic && cardPaymentsBlocked
      ? {
          pack: packVisibility.showCryptoOption
            ? {
                credits: (packCredits * fewestCryptoPacks).toLocaleString(
                  toIntlLocale(locale),
                ),
                price: formatPriceLabel(
                  packPrice * fewestCryptoPacks,
                  packProduct.currency,
                  locale,
                ),
              }
            : null,
        }
      : undefined;

  const managedPlan =
    currentSubscription &&
    (offerState.mode === "topUp" ||
      currentSubscription.status === SubscriptionStatus.PAST_DUE)
      ? currentSubscription
      : undefined;

  return (
    <WidgetShell
      className={plansPage ? "gap-0" : "gap-6"}
      padding={plansPage ? "none" : "md"}
      scroll={!plansPage}
    >
      <CreditsTabHeader activeTab="buy" />
      {plansPage && (managedPlan || checkoutRetry) && (
        <Div className="mt-6 mb-3 flex flex-col gap-4 empty:hidden sm:mb-0">
          {managedPlan && (
            <PlanAttention
              locale={locale}
              user={user}
              logger={logger}
              subscription={managedPlan}
              onPayCrypto={payPackWithCrypto}
            />
          )}
          {checkoutRetry}
        </Div>
      )}

      {/* Subscription provider modal */}
      <PlanProviderDialog
        open={checkout.methodDialog.open}
        onOpenChange={checkout.methodDialog.setOpen}
        locale={currentLocale}
        checkoutProviders={checkoutProviders}
        nowPaymentsAcceptsCards={nowPaymentsAcceptsCards}
        cardPaymentsBlocked={cardPaymentsBlocked}
        cryptoOnly={checkout.methodDialog.cryptoOnly}
        cryptoMinUsd={cryptoMinUsd}
        summary={dialogPlanLabel}
        amountUsd={checkout.methodDialog.amountUsd}
        upiAvailable={
          upiAvailable &&
          checkout.methodDialog.plan?.interval === BillingInterval.MONTHLY
        }
        onSelect={checkout.methodDialog.select}
      />

      <PaymentMethodDialog
        open={isPackProviderModalOpen}
        onOpenChange={setIsPackProviderModalOpen}
        locale={currentLocale}
        visibility={packVisibility}
        cryptoOnly={packCryptoOnly}
        summary={`${t("quickCheckout.pack.title", {
          credits: totalCredits.toLocaleString(toIntlLocale(locale)),
        })}, ${packTotalLabel}`}
        amountUsd={cryptoAmountUsd(ProductIds.CREDIT_PACK, "one_time", packQty)}
        cryptoMinUsd={cryptoMinUsd}
        belowMinimumNotice={tPurchase("post.provider.cryptoMinimumDisabled", {
          min: fewestCryptoPacks,
        })}
        onSelect={handlePackProviderSelect}
      />

      {offerState.mode === "unknown" &&
      subscriptionEndpoint.read?.response?.success === false ? (
        plansPage ? (
          // Nothing is sold while the plan is unknown; the prices stay.
          <>
            <H1 className="m-0 pt-6 text-3xl font-semibold tracking-tight text-balance sm:pt-10 md:text-5xl">
              {pageT("subscription.tabs.plans")}
            </H1>
            <PlanUnknownNotice
              locale={locale}
              user={user}
              logger={logger}
              className="mt-5 sm:mt-8"
            />
            <Div
              data-testid="prices-only"
              className="mt-6 divide-y overflow-hidden rounded-xl border bg-card sm:mt-8"
            >
              <PlanRows
                locale={locale}
                tiers={getSubscriptionTiers(priceLocale)}
                value={null}
                yearly={false}
              />
              <Div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 px-3 py-2.5 sm:px-7 sm:py-5">
                <Span className="text-lg font-semibold leading-tight tracking-tight sm:text-2xl">
                  {tPurchase("post.pack.qtyCredits", {
                    count: packCredits.toLocaleString(toIntlLocale(locale)),
                  })}
                </Span>
                <Span className="text-xl font-semibold leading-tight tracking-tight tabular-nums sm:text-3xl">
                  {formatPriceLabel(packPrice, packProduct.currency, locale)}
                </Span>
                <Span className="basis-full text-[15px] leading-snug text-muted-foreground sm:text-lg">
                  {planT("packNote")}
                </Span>
              </Div>
            </Div>
            <PlanQuestions locale={locale} cryptoOnly={cryptoOnly} />
          </>
        ) : (
          <PlanUnknownNotice locale={locale} user={user} logger={logger} />
        )
      ) : offerState.mode === "unknown" ? (
        <Div className="flex flex-col gap-3">
          <Skeleton className="h-6 w-48 rounded-md" />
          <Div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-36 rounded-xl" />
            ))}
          </Div>
        </Div>
      ) : plansPage ? (
        <>
          {cardTip}
          {offerState.mode === "topUp" ? (
            <>
              <H1 className="m-0 pt-6 text-3xl font-semibold tracking-tight text-balance sm:pt-10 md:text-5xl">
                {pageT("buyHeading")}
              </H1>
              {currentSubscription?.plannedChange && (
                <PlanNextDate
                  locale={locale}
                  subscription={currentSubscription}
                  named
                  className="pt-3 font-medium sm:text-lg"
                />
              )}
              {currentSubscription && (
                <KeepPlanOffer
                  locale={locale}
                  user={user}
                  logger={logger}
                  subscription={currentSubscription}
                />
              )}
              <EarlyTaps>
                <Div className="mt-6 sm:mt-10">{packCard}</Div>
                <Div id="change-plan" className="mt-10 scroll-mt-4 md:mt-24">
                  {planPicker}
                </Div>
              </EarlyTaps>
              <PlanQuestions locale={locale} cryptoOnly={cryptoOnly} />
            </>
          ) : (
            <PlanOffer
              locale={locale}
              guest={user.isPublic}
              former={currentSubscription}
              resume={resumePlan}
              busy={checkout.busy}
              cardUnavailable={!user.isPublic && cardPaymentsBlocked}
              cardNotice={cardBlockedNotice}
              cryptoAccount={cryptoOnly}
              cryptoMinUsd={cryptoMinUsd}
              cryptoAvailable={packVisibility.showCryptoOption}
              upiAvailable={upiAvailable && !cardPaymentsBlocked}
              onCheckout={checkout.startPlan}
              error={startError}
              tryAgain={checkout.brokeOff}
            />
          )}
        </>
      ) : offerState.mode === "topUp" ? (
        <>
          <P className="text-sm text-muted-foreground">
            {tCheckout("guardianConsent")}
          </P>
          {checkoutRetry}
          {cardBlockedNotice}
          {cardTip}
          {packCard}
          {planPicker}
        </>
      ) : (
        <>
          <P className="text-sm text-muted-foreground">
            {tCheckout("guardianConsent")}
          </P>
          {checkoutRetry}
          {cardBlockedNotice}
          {cardTip}
          {planPicker}
          <Div
            data-testid="packs-locked"
            className="flex items-start gap-3 rounded-xl border border-dashed border-border px-4 py-3.5"
          >
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <Div className="flex min-w-0 flex-col gap-0.5">
              <Span className="text-sm font-medium">
                {t("tiers.packsLocked.title", {
                  price: pricing.packPrice,
                  credits: pricing.packCredits,
                })}
              </Span>
              <Span className="text-sm text-muted-foreground">
                {t("tiers.packsLocked.body")}
              </Span>
            </Div>
          </Div>
        </>
      )}
      {!plansPage && <PricingFaq locale={locale} />}
      {isAdmin && !user.isPublic && (
        <Div className={plansPage ? "mt-20 md:mt-28" : undefined}>
          <AdminCreditsSection locale={locale} user={user} logger={logger} />
        </Div>
      )}
    </WidgetShell>
  );
}
