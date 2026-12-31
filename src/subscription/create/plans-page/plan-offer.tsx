"use client";

/**
 * The offer for people without a plan: four plans as rows of one block, one
 * pay button. Plans differ in nothing but the amount, so that is all it says.
 */

import { useProviderAvailability } from "next-vibe/agent/availability/env-availability-store";
import { getAvailableChatModelCount } from "next-vibe/agent/models/all-models";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EarlyTaps } from "next-vibe/ui/components/early-taps";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Label } from "next-vibe/ui/components/label";
import { Link } from "next-vibe/ui/components/link";
import { Switch } from "next-vibe/ui/components/switch";
import { H1, P } from "next-vibe/ui/components/typography";
import { useSearchParams } from "next-vibe/ui/hooks/use-navigation";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useViewerDay } from "next-vibe/unified-ui/hooks/viewer-time-zone";
import type { JSX } from "react";
import { useState } from "react";

import { cryptoAmountUsd } from "@/payment/checkout/crypto-coins";
import { scopedTranslation as checkoutTranslation } from "@/payment/checkout/i18n";
import { usePriceLocale } from "@/products/account-currency";
import { FREE_CREDIT_SIGNED_IN_TOTAL } from "@/products/constants";
import { scopedTranslation as productTranslation } from "@/products/i18n";
import {
  formatPriceLabel,
  getSubscriptionTiers,
  getTierProductForPlan,
  type SubscriptionTier,
  type SubscriptionTierProductId,
} from "@/products/repository-client";

import type { SubscriptionGetResponseOutput } from "../../definition";
import { BillingInterval, type SubscriptionPlanValue } from "../../enum";
import { scopedTranslation as subscriptionTranslation } from "../../i18n";
import { planNameOf } from "../../keep-plan-offer";
import { planOfferAuthHref, readPlanOffer } from "../../plan-offer-link";
import type { PlanInterval } from "../plan-picker";
import type { CheckoutMethod } from "../use-plan-checkout";
import { scopedTranslation } from "./i18n";
import { UsageHint, useFittingTier } from "./plan-fit";
import { type CryptoOnly, PlanQuestions } from "./plan-questions";
import { PlanRows } from "./plan-rows";

export function PlanOffer({
  locale,
  heading,
  guest,
  lineAbove = false,
  former,
  resume = null,
  busy = false,
  cardUnavailable = false,
  cardNotice = null,
  cryptoAccount,
  cryptoMinUsd = 0,
  cryptoAvailable = false,
  upiAvailable = false,
  onCheckout,
  error = null,
  tryAgain = false,
}: {
  locale: CountryLanguage;
  /** Page title, where the default one is taken by another page. */
  heading?: string;
  /** Guests get a sign-up link that keeps the choice, never a checkout. */
  guest: boolean;
  /** The balance stands right above. */
  lineAbove?: boolean;
  /** The plan this account had before: offered again first. */
  former?: SubscriptionGetResponseOutput;
  /** A checkout that was opened and not paid: its plan is picked already. */
  resume?: {
    planId: string;
    interval: PlanInterval;
    /** The payment was refused: the notice above says so. */
    failed: boolean;
  } | null;
  busy?: boolean;
  cardUnavailable?: boolean;
  /** Why there is no card payment, said once, under the button. */
  cardNotice?: JSX.Element | null;
  /** What this account can buy while its cards are off. */
  cryptoAccount?: CryptoOnly;
  cryptoMinUsd?: number;
  cryptoAvailable?: boolean;
  upiAvailable?: boolean;
  onCheckout?: (
    plan: typeof SubscriptionPlanValue,
    interval: PlanInterval,
    method: CheckoutMethod,
  ) => void;
  error?: JSX.Element | null;
  /** The last try broke off, nothing was refused: the button says so. */
  tryAgain?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const viewerDay = useViewerDay(locale);
  const { t: subscriptionT } = subscriptionTranslation.scopedT(locale);
  const { t: productT } = productTranslation.scopedT(locale);
  const { t: checkoutT } = checkoutTranslation.scopedT(locale);
  const modelCount = getAvailableChatModelCount(
    false,
    useProviderAvailability(),
  );
  const tiers = getSubscriptionTiers(
    usePriceLocale(locale, former?.accountCurrency),
  );
  const offer = readPlanOffer(useSearchParams(), locale);

  const [pickedTier, setPickedTier] = useState<SubscriptionTierProductId>();
  const [pickedYearly, setPickedYearly] = useState<boolean>();
  const formerProduct = former?.plan
    ? getTierProductForPlan(former.plan)
    : null;
  const formerName = former && planNameOf(former, locale);
  const formerEnd = former?.endedAt ?? former?.currentPeriodEnd;
  const yearly =
    pickedYearly ?? (offer ?? resume)?.interval === BillingInterval.YEARLY;
  // Without a card the choice starts at the first plan crypto can pay.
  const cryptoOnly = cardUnavailable && cryptoAvailable;
  const cryptoPays = (entry: SubscriptionTier): boolean =>
    cryptoAvailable &&
    cryptoAmountUsd(entry.productId, yearly ? "year" : "month") >= cryptoMinUsd;
  // The floor is a dollar amount: said as the first plan price that clears it,
  // in the currency of the page.
  const firstCrypto = tiers.find(
    (entry) =>
      cryptoAmountUsd(entry.productId, yearly ? "year" : "month") >=
      cryptoMinUsd,
  );
  const cryptoStart =
    (yearly ? firstCrypto?.yearlyPriceLabel : null) ??
    firstCrypto?.priceLabel ??
    "";
  const fitting = useFittingTier(tiers);
  const start =
    tiers.find((entry) => entry.productId === offer?.tier.productId) ??
    tiers.find((entry) => entry.planId === resume?.planId) ??
    tiers.find((entry) => entry.productId === formerProduct) ??
    fitting ??
    tiers[0];
  const tier =
    tiers.find((entry) => entry.productId === pickedTier) ??
    (cryptoOnly && !cryptoPays(start) ? tiers.find(cryptoPays) : undefined) ??
    start;
  const interval = yearly ? BillingInterval.YEARLY : BillingInterval.MONTHLY;
  const planName = productT(tier.name);

  const price =
    yearly && tier.yearlyPriceLabel ? tier.yearlyPriceLabel : tier.priceLabel;
  const saving =
    tier.yearlyPrice === null ? 0 : tier.price * 12 - tier.yearlyPrice;
  const resuming =
    !cryptoOnly &&
    resume?.failed === false &&
    resume.planId === tier.planId &&
    resume.interval === interval;
  const resumeTier =
    resume?.failed === false
      ? tiers.find((entry) => entry.planId === resume.planId)
      : undefined;
  const resumeYearly = resume?.interval === BillingInterval.YEARLY;
  const cta = t(yearly ? "buyYear" : "buyMonth", { plan: planName, price });
  const upi = upiAvailable && !yearly;
  const crypto = cryptoPays(tier);
  const authOffer = { productId: tier.productId, interval };

  return (
    <Div id="billing-offers" className="scroll-mt-20">
      <Div
        className={cn(
          guest && !lineAbove ? "pt-5" : "pt-2",
          "sm:pt-10 md:pt-16",
        )}
      >
        <H1 className="m-0 max-w-4xl text-[28px] font-semibold leading-tight tracking-tight text-balance sm:text-4xl md:text-6xl md:leading-[1.05]">
          {heading ?? t("title")}
        </H1>
        <P className="m-0 mt-2 max-w-4xl text-[15px] text-muted-foreground sm:mt-4 sm:text-lg md:mt-5 md:text-xl">
          {resumeTier
            ? `${checkoutT("retry.pendingItem", {
                item: `${productT(resumeTier.name)}, ${
                  (resumeYearly ? resumeTier.yearlyPriceLabel : null) ??
                  resumeTier.priceLabel
                } ${t(resumeYearly ? "perYear" : "perMonth")}`,
              })}. ${checkoutT("retry.nothingCharged")}`
            : formerName && formerEnd
              ? t("member.endedOn", {
                  plan: formerName,
                  date: viewerDay(new Date(formerEnd)),
                })
              : t("subtitle", { count: modelCount })}
        </P>
      </Div>

      <UsageHint locale={locale} tiers={tiers} className="mt-4 sm:mt-6" />
      <EarlyTaps>
        <Div className="mt-4 overflow-hidden rounded-xl border bg-card sm:mt-6">
          <PlanRows
            locale={locale}
            tiers={tiers}
            value={tier.productId}
            onChange={setPickedTier}
            yearly={yearly}
          />

          <Div className="flex flex-col gap-3 border-t px-4 py-3 sm:gap-6 sm:px-7 sm:py-6 md:flex-row md:items-center md:justify-between">
            <Div className="order-2 flex min-w-0 flex-col gap-3 md:order-1">
              {saving > 0 && (
                <Div className="flex items-center gap-3">
                  <Switch
                    id="plan-yearly"
                    checked={yearly}
                    onCheckedChange={setPickedYearly}
                  />
                  <Label
                    htmlFor="plan-yearly"
                    className="cursor-pointer text-[15px] font-normal sm:text-base"
                  >
                    {t("yearly", {
                      price: tier.yearlyPriceLabel ?? "",
                      regular: formatPriceLabel(
                        tier.price * 12,
                        tier.currency,
                        locale,
                      ),
                    })}
                  </Label>
                </Div>
              )}
            </Div>
            <Div className="order-1 flex flex-col gap-2 md:order-2 md:min-w-80 md:max-w-md">
              {error}
              {guest ? (
                <Div data-testid="plan-start">
                  <Button
                    asChild
                    size="lg"
                    className="h-12 w-full px-3 text-[15px] sm:text-base"
                  >
                    <Link href={planOfferAuthHref(locale, "signup", authOffer)}>
                      {cta}
                    </Link>
                  </Button>
                </Div>
              ) : (
                <Button
                  type="button"
                  size="lg"
                  data-testid="plan-start"
                  className="h-12 w-full px-3 text-[15px] sm:text-base"
                  disabled={busy || (cardUnavailable && !crypto)}
                  onClick={() =>
                    onCheckout?.(
                      tier.planId,
                      interval,
                      cryptoOnly ? "crypto" : "card",
                    )
                  }
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  {busy
                    ? t("opening")
                    : tryAgain
                      ? t("tryAgain")
                      : resuming
                        ? checkoutT("retry.resumeCheckout")
                        : cryptoOnly && crypto
                          ? t("cryptoPlan", { plan: planName, price })
                          : cta}
                </Button>
              )}
            </Div>
          </Div>
        </Div>

        {cryptoOnly && !crypto && cryptoStart && (
          <P className="m-0 mt-4 text-[15px]" data-testid="crypto-minimum">
            {t("cryptoPlanMin", {
              price: cryptoStart,
            })}
          </P>
        )}
        {cardNotice && <Div className="mt-4">{cardNotice}</Div>}
        <Div className="mt-5 flex flex-col gap-2 text-[15px] leading-normal text-muted-foreground">
          {!cryptoOnly && (
            <P className="m-0 leading-normal">
              {t(guest ? "nextGuest" : "next")}
            </P>
          )}
          <P className="m-0 leading-normal">
            {t(yearly ? "renewsYear" : "renewsMonth")}
          </P>
          <Div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <Link
              href={`/${locale}/subscription/prices`}
              className="py-1 text-foreground underline underline-offset-4"
            >
              {t("links.prices")}
            </Link>
            {guest ? (
              <>
                <Link
                  href={planOfferAuthHref(locale, "login", authOffer)}
                  className="py-1 text-foreground underline underline-offset-4"
                >
                  {t("login")}
                </Link>
                <Link
                  href={`/${locale}/user/signup`}
                  className="py-1 text-foreground underline underline-offset-4"
                >
                  {t("startFree", { credits: FREE_CREDIT_SIGNED_IN_TOTAL })}
                </Link>
              </>
            ) : (
              !cryptoOnly &&
              (crypto || upi) && (
                <Button
                  type="button"
                  variant="link"
                  className="h-auto px-0 py-1 text-[15px] font-normal text-foreground underline"
                  disabled={busy}
                  onClick={() =>
                    onCheckout?.(
                      tier.planId,
                      interval,
                      upi ? "other" : "crypto",
                    )
                  }
                >
                  {t(upi ? "upi" : "crypto")}
                </Button>
              )
            )}
          </Div>
        </Div>
      </EarlyTaps>

      <PlanQuestions locale={locale} cryptoOnly={cryptoAccount} />
      <Div className="mt-16 flex flex-wrap gap-x-8 gap-y-2 border-t pt-8 text-base">
        <Link
          href={`/${locale}/help`}
          className="py-1 underline underline-offset-4"
        >
          {subscriptionT("tiers.faq.more")}
        </Link>
      </Div>
    </Div>
  );
}
