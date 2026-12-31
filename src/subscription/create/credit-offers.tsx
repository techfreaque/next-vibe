"use client";

/**
 * The fastest way to more credits, with real prices from the product config.
 * Packs top up a plan (Max, 2026-11-17), so what shows depends on the viewer:
 * - No live plan: the cheapest plans, one tap to card checkout (Stripe), and
 *   a link to every plan on the buy page.
 * - Live plan: a pack (one tap to checkout) and the next tier up, switched in
 *   place after an inline confirm (it charges the prorated difference).
 * Crypto (coin picked on the NOWPayments page, small amounts switched off)
 * lives on the buy page.
 *
 * Used where a signed-in user runs dry: the chat's out-of-credits card and the
 * credits header on the subscription pages. Guests never see this (every
 * checkout needs an account).
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EarlyTaps } from "next-vibe/ui/components/early-taps";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { ArrowUp } from "next-vibe/ui/components/icons/ArrowUp";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { Coins } from "next-vibe/ui/components/icons/Coins";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { RefreshCw } from "next-vibe/ui/components/icons/RefreshCw";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { assignUrl } from "next-vibe/ui/lib/location";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useOptionalWidgetLogger,
  useOptionalWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { executeQuery } from "next-vibe/unified-ui/hooks/query-executor";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useViewerTimeZone } from "next-vibe/unified-ui/hooks/viewer-time-zone";
import type { JSX } from "react";
import { useState } from "react";

import { startOfNextMonth } from "@/credits/account/start-of-next-month";
import purchaseDefinitions from "@/credits/purchase/definition";
import {
  isCardPaymentsBlockedError,
  resolveCheckoutMethodVisibility,
} from "@/payment/checkout/card-access";
import { CardPaymentsBlockedNotice } from "@/payment/checkout/card-blocked-notice";
import { PaymentProvider } from "@/payment/enum";
import { navigateToCheckout } from "@/payment/utils/redirect";
import { usePriceLocale } from "@/products/account-currency";
import {
  FREE_CREDIT_MAX_TOTAL,
  FREE_CREDIT_SIGNED_IN_TOTAL,
} from "@/products/constants";
import { scopedTranslation as productsScopedTranslation } from "@/products/i18n";
import {
  getPricingParams,
  getSubscriptionTiers,
  ProductIds,
  type SubscriptionTier,
  type SubscriptionTierProductId,
} from "@/products/repository-client";

import { rememberChat } from "../chat-return";
import subscriptionDefinitions, {
  type SubscriptionGetResponseOutput,
} from "../definition";
import { BillingInterval, SubscriptionStatus } from "../enum";
import { useSubscription } from "../hooks";
import { scopedTranslation } from "../i18n";
import {
  getCompactTiers,
  getPlanOfferState,
  getUpgradeTier,
} from "../plan-offers";
import { PlanUnknownNotice } from "../plan-unknown-notice";
import { formatPlannedChange, formatPlanPrice } from "../planned-change-format";
import type { PlannedChange } from "../planned-change-schema";
import updateDefinitions from "../update/definition";
import { refreshAfterTierChange } from "../update/refresh";
import subscriptionCreateDefinitions from "./definition";
import { NowTerms, PlanTimingOptions } from "./plan-timing";
import { scopedTranslation as plansPageTranslation } from "./plans-page/i18n";

/** What a free account gets every month. */
const ACCOUNT_CREDITS = {
  monthly: FREE_CREDIT_SIGNED_IN_TOTAL,
  withNewsletter: FREE_CREDIT_MAX_TOTAL,
};

interface CreditRecoveryOffer {
  account: typeof ACCOUNT_CREDITS;
  timeZone: string;
  refill: Date | null;
  next:
    | { kind: "plan"; name: string; price: string }
    | { kind: "pack"; price: string }
    | { kind: "payment" }
    | { kind: "unknown" }
    | null;
}

/** The one purchase or payment action the viewer can take from a credit notice. */
export function useCreditRecoveryOffer(
  locale: CountryLanguage,
  user: JwtPayloadType,
  logger: EndpointLogger,
  isGuest: boolean,
): CreditRecoveryOffer {
  const { timeZone } = useViewerTimeZone();
  const [now] = useState(Date.now);
  const read = useSubscription(logger, user, !isGuest).read;
  const subscription = read?.data;
  const priceLocale = usePriceLocale(locale, subscription?.accountCurrency);
  if (subscription?.status === SubscriptionStatus.PAST_DUE) {
    return {
      account: ACCOUNT_CREDITS,
      timeZone,
      refill: null,
      next: { kind: "payment" },
    };
  }
  const state = getPlanOfferState({ isPublic: isGuest, subscription });
  if (state.mode === "topUp") {
    const renewal =
      subscription?.currentPeriodEnd &&
      !subscription.cancelAtPeriodEnd &&
      !subscription.oneTime &&
      state.changePath !== "crypto"
        ? new Date(subscription.currentPeriodEnd)
        : null;
    return {
      account: ACCOUNT_CREDITS,
      timeZone,
      refill: renewal && renewal.getTime() > now ? renewal : null,
      next: { kind: "pack", price: getPricingParams(priceLocale).packPrice },
    };
  }
  if (isGuest || state.mode === "plans") {
    const starter = getSubscriptionTiers(priceLocale)[0];
    return {
      account: ACCOUNT_CREDITS,
      timeZone,
      refill: startOfNextMonth(),
      next: {
        kind: "plan",
        name: productsScopedTranslation.scopedT(locale).t(starter.name),
        price: starter.priceLabel,
      },
    };
  }
  return {
    account: ACCOUNT_CREDITS,
    timeZone,
    refill: null,
    next: read?.response?.success === false ? { kind: "unknown" } : null,
  };
}

type Pending = "pack" | "upgrade" | SubscriptionTierProductId | null;

type Notice =
  | { kind: "none" }
  | { kind: "error"; message: string }
  | { kind: "done"; message: string };

interface CreditOffersProps {
  locale: CountryLanguage;
  /** Passed by standalone pages rendered outside WidgetContextStoreProvider. */
  user?: JwtPayloadType;
  /** Passed by standalone pages rendered outside WidgetContextStoreProvider. */
  logger?: EndpointLogger;
  /** Calm rows for the credits pages: no icons, one coloured button. */
  plain?: boolean;
  /** Started and not paid: shown next to this, so it is not offered again. */
  waiting?: SubscriptionGetResponseOutput["unpaidCheckout"] | null;
  /** Tiles side by side from this container width up. */
  className?: string;
}

export function CreditOffers({
  locale,
  user: propUser,
  logger: propLogger,
  plain = false,
  waiting = null,
  className,
}: CreditOffersProps): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const { timeZone } = useViewerTimeZone();
  const { t: pageT } = plansPageTranslation.scopedT(locale);
  const { t: productsT } = productsScopedTranslation.scopedT(locale);
  const ctxUser = useOptionalWidgetUser();
  const ctxLogger = useOptionalWidgetLogger();
  const fallbackLogger = useLogger();
  const resolvedUser = propUser ?? ctxUser;
  const user: JwtPayloadType = resolvedUser ?? {
    isPublic: true,
    leadId: "",
    roles: [],
  };
  const logger = propLogger ?? ctxLogger ?? fallbackLogger;
  const subscriptionRead = useSubscription(logger, user).read;
  const priceLocale = usePriceLocale(
    locale,
    subscriptionRead?.data?.accountCurrency,
  );
  const packCheckout = useApiMutation(purchaseDefinitions.POST, logger, user);
  const planCheckout = useApiMutation(
    subscriptionCreateDefinitions.POST,
    logger,
    user,
  );
  const tierChange = useApiMutation(updateDefinitions.PUT, logger, user);
  const quoteChange = useApiMutation(updateDefinitions.PUT, logger, user);
  const [pending, setPending] = useState<Pending>(null);
  const [confirmUpgrade, setConfirmUpgrade] = useState(false);
  const [plannedQuote, setPlannedQuote] = useState<PlannedChange>();
  const [notice, setNotice] = useState<Notice>({ kind: "none" });
  const [cardBlockedFromError, setCardBlockedFromError] = useState(false);

  if (!resolvedUser || resolvedUser.isPublic) {
    return null;
  }
  if (subscriptionRead?.response?.success === false) {
    return (
      <PlanUnknownNotice
        locale={locale}
        user={user}
        logger={logger}
        className={className}
      />
    );
  }
  // Until the plan is known, showing either set would flip under the finger.
  if (!subscriptionRead?.data) {
    return (
      <Div
        data-testid="credit-offers-loading"
        className={cn("flex h-14 items-center justify-center", className)}
      >
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </Div>
    );
  }

  const state = getPlanOfferState({
    isPublic: false,
    subscription: subscriptionRead?.data,
  });
  const pricing = getPricingParams(priceLocale);
  const tiers = getSubscriptionTiers(priceLocale);
  const upgradeTier =
    state.mode === "topUp" && state.currentTier && state.canSwitchTier
      ? getUpgradeTier(tiers, state.currentTier)
      : null;

  const leaveForCheckout = <TData extends { checkoutUrl?: string }>(
    result: ResponseType<TData>,
  ): void => {
    if (result.success && result.data.checkoutUrl) {
      // Keep the spinner up while the browser leaves for checkout.
      void rememberChat(logger);
      navigateToCheckout(result.data.checkoutUrl, locale, logger);
      return;
    }
    setPending(null);
    if (isCardPaymentsBlockedError(result)) {
      setCardBlockedFromError(true);
      setNotice({ kind: "none" });
      return;
    }
    setNotice({
      kind: "error",
      message: result.success ? t("quickCheckout.error") : result.message,
    });
  };

  const cardPaymentsBlocked =
    cardBlockedFromError ||
    subscriptionRead?.data?.cardPaymentsBlocked === true;
  const visibility = resolveCheckoutMethodVisibility({
    checkoutProviders: subscriptionRead?.data?.checkoutProviders,
    nowPaymentsAcceptsCards:
      subscriptionRead?.data?.nowPaymentsAcceptsCards === true,
    cardPaymentsBlocked,
  });
  // Card checkout paused or blocked: quick tiles route to the buy page when
  // crypto is available, or hide when no checkout rail is open.
  const cardProvider = visibility.cardProvider;
  const showOfferTiles = !cardPaymentsBlocked || visibility.showCryptoOption;
  // A page that arrives with its data shows the offers before the payment
  // methods are checked: a tap that early asks for them itself.
  const readCardProvider = async (): Promise<typeof cardProvider> => {
    if (subscriptionRead?.data?.checkoutProviders) {
      return cardProvider;
    }
    const fresh = await executeQuery({
      endpoint: subscriptionDefinitions.GET,
      logger,
      user,
      locale,
      requestData: undefined,
      pathParams: undefined,
    });
    return fresh.success
      ? resolveCheckoutMethodVisibility({
          checkoutProviders: fresh.data.checkoutProviders,
          nowPaymentsAcceptsCards: fresh.data.nowPaymentsAcceptsCards === true,
          cardPaymentsBlocked: fresh.data.cardPaymentsBlocked === true,
        }).cardProvider
      : null;
  };
  const openBuyPage = (pendingKey: Pending): void => {
    setPending(pendingKey);
    void rememberChat(logger);
    assignUrl(`/${locale}/subscription/buy`);
  };

  const buyPack = async (): Promise<void> => {
    setNotice({ kind: "none" });
    setPending("pack");
    const provider = await readCardProvider();
    if (provider === null) {
      openBuyPage("pack");
      return;
    }
    // mutateAsync resolves with the ErrorResponseType on failure
    leaveForCheckout(
      await packCheckout.mutateAsync({
        requestData: {
          quantity: 1,
          productId: ProductIds.CREDIT_PACK,
          provider,
          prefillPaymentEmail: true,
        },
      }),
    );
  };

  const startPlan = async (tier: SubscriptionTier): Promise<void> => {
    setNotice({ kind: "none" });
    setPending(tier.productId);
    const provider = await readCardProvider();
    if (provider === null) {
      openBuyPage(tier.productId);
      return;
    }
    leaveForCheckout(
      await planCheckout.mutateAsync({
        requestData: {
          plan: tier.planId,
          billingInterval: BillingInterval.MONTHLY,
          provider,
          prefillPaymentEmail: true,
          payOnce: false,
        },
      }),
    );
  };

  const openUpgrade = async (tier: SubscriptionTier): Promise<void> => {
    if (quoteChange.isPending) {
      return;
    }
    setNotice({ kind: "none" });
    setPlannedQuote(undefined);
    setConfirmUpgrade(!confirmUpgrade);
    if (
      confirmUpgrade ||
      subscriptionRead?.data?.provider !== PaymentProvider.WHOP
    ) {
      return;
    }
    const result = await quoteChange.mutateAsync({
      requestData: {
        plan: tier.planId,
        billingInterval: state.currentInterval ?? BillingInterval.MONTHLY,
        changeAction: "quote",
      },
    });
    if (result.success) {
      setPlannedQuote(result.data.plannedChange);
    }
  };

  const upgrade = async (
    tier: SubscriptionTier,
    planAtRenewal = false,
  ): Promise<void> => {
    setNotice({ kind: "none" });
    setPending("upgrade");
    const result = await tierChange.mutateAsync({
      requestData: {
        plan: tier.planId,
        // Same interval: an upgrade, never a silent billing change.
        billingInterval: state.currentInterval ?? BillingInterval.MONTHLY,
        ...(planAtRenewal && plannedQuote
          ? { changeAction: "schedule", quoteKey: plannedQuote.quoteKey }
          : subscriptionRead?.data?.plannedChange
            ? {
                changeAction: "nowInstead",
                quoteKey: subscriptionRead.data.plannedChange.quoteKey,
              }
            : {}),
      },
    });
    if (result.success && result.data.checkoutUrl) {
      // Card plan moving through checkout: keep the spinner while leaving.
      void rememberChat(logger);
      navigateToCheckout(result.data.checkoutUrl, locale, logger);
      return;
    }
    setPending(null);
    setConfirmUpgrade(false);
    if (result.success) {
      setNotice({
        kind: "done",
        message: result.data.plannedChange
          ? t("tiers.timing.planned", {
              plan: productsT(tier.name),
              ...formatPlannedChange(
                result.data.plannedChange,
                locale,
                formatPlanPrice,
                timeZone,
              ),
            })
          : result.data.message,
      });
      await refreshAfterTierChange(logger);
      return;
    }
    if (isCardPaymentsBlockedError(result)) {
      setCardBlockedFromError(true);
      setNotice({ kind: "none" });
      return;
    }
    setNotice({ kind: "error", message: result.message });
  };

  const busy = pending !== null;

  const tiles: JSX.Element[] =
    state.mode === "topUp"
      ? [
          <OfferTile
            key="pack"
            testId="credit-offer-pack"
            look={plain ? (waiting ? "row" : "first") : "tile"}
            icon={<Coins className="h-4 w-4" />}
            title={t("quickCheckout.pack.title", {
              credits: pricing.packCredits,
            })}
            note={t("quickCheckout.pack.note")}
            price={pricing.packPrice}
            priceSuffix={null}
            loadingLabel={t("quickCheckout.opening")}
            loading={pending === "pack"}
            disabled={busy}
            ariaLabel={t("quickCheckout.pack.aria", {
              credits: pricing.packCredits,
              price: pricing.packPrice,
            })}
            onSelect={(): void => {
              void buyPack();
            }}
          />,
          ...(upgradeTier
            ? [
                <OfferTile
                  key="upgrade"
                  testId="credit-offer-upgrade"
                  look={plain ? "row" : "tile"}
                  icon={<ArrowUp className="h-4 w-4" />}
                  title={t("quickCheckout.upgrade.title", {
                    plan: productsT(upgradeTier.name),
                  })}
                  note={t("quickCheckout.upgrade.note", {
                    credits: upgradeTier.creditsLabel,
                  })}
                  price={upgradeTier.priceLabel}
                  priceSuffix={t("quickCheckout.plan.perMonth")}
                  loadingLabel={t("quickCheckout.upgrade.working")}
                  loading={pending === "upgrade"}
                  disabled={busy}
                  selected={confirmUpgrade}
                  ariaLabel={t("quickCheckout.upgrade.aria", {
                    plan: productsT(upgradeTier.name),
                    credits: upgradeTier.creditsLabel,
                    price: upgradeTier.priceLabel,
                  })}
                  onSelect={(): void => {
                    void openUpgrade(upgradeTier);
                  }}
                />,
              ]
            : []),
        ]
      : getCompactTiers(tiers)
          .filter(
            (tier) =>
              waiting?.kind !== "subscription" ||
              waiting.planId !== tier.planId ||
              waiting.billingInterval === BillingInterval.YEARLY,
          )
          .map((tier, index) => (
            <OfferTile
              key={tier.productId}
              testId={`credit-offer-tier-${tier.productId}`}
              look={
                plain ? (index === 0 && !waiting ? "first" : "row") : "tile"
              }
              icon={<RefreshCw className="h-4 w-4" />}
              title={t("quickCheckout.plan.title", {
                credits: tier.creditsLabel,
              })}
              note={t("quickCheckout.plan.note", {
                plan: productsT(tier.name),
              })}
              price={tier.priceLabel}
              priceSuffix={t("quickCheckout.plan.perMonth")}
              loadingLabel={t("quickCheckout.opening")}
              loading={pending === tier.productId}
              disabled={busy}
              ariaLabel={t("quickCheckout.plan.aria", {
                plan: productsT(tier.name),
                credits: tier.creditsLabel,
                price: tier.priceLabel,
              })}
              onSelect={(): void => {
                void startPlan(tier);
              }}
            />
          ));

  return (
    <Div
      data-testid="credit-offers"
      className={cn("@container/offers flex flex-col gap-2", className)}
    >
      {cardPaymentsBlocked && (
        <CardPaymentsBlockedNotice
          locale={locale}
          cryptoAvailable={visibility.showCryptoOption}
        />
      )}
      {showOfferTiles && (
        <EarlyTaps
          className={cn(
            plain
              ? "flex flex-col divide-y border-y"
              : "grid grid-cols-1 gap-2",
            !plain && tiles.length > 1 && "@md/offers:grid-cols-2",
          )}
        >
          {tiles}
        </EarlyTaps>
      )}
      {showOfferTiles && confirmUpgrade && upgradeTier && (
        <Div
          data-testid="credit-offer-upgrade-confirm"
          className={cn(
            "flex flex-col gap-2.5",
            plain
              ? "border-b pb-4"
              : "rounded-xl border border-primary/30 bg-primary/5 px-3 py-2.5",
            !plannedQuote &&
              "@md/offers:flex-row @md/offers:items-center @md/offers:justify-between",
          )}
        >
          {plannedQuote ? (
            <PlanTimingOptions
              change={plannedQuote}
              credits={upgradeTier.creditsLabel}
              locale={locale}
              interval={state.currentInterval ?? BillingInterval.MONTHLY}
              replacesSchedule={Boolean(subscriptionRead?.data?.plannedChange)}
              nowPrice={formatPlanPrice(
                upgradeTier.price,
                upgradeTier.currency,
                locale,
              )}
              busy={busy}
              onNow={() => {
                void upgrade(upgradeTier);
              }}
              onSchedule={() => {
                void upgrade(upgradeTier, true);
              }}
            />
          ) : (
            <Span
              className={cn(
                "leading-snug text-foreground",
                plain ? "text-[15px]" : "text-xs",
              )}
            >
              {quoteChange.isPending ? (
                t("tiers.timing.checking")
              ) : state.changePath === "checkout" ? (
                <NowTerms
                  price={formatPlanPrice(
                    upgradeTier.price,
                    upgradeTier.currency,
                    locale,
                  )}
                  credits={upgradeTier.creditsLabel}
                  locale={locale}
                  interval={state.currentInterval ?? BillingInterval.MONTHLY}
                  replacesSchedule={Boolean(
                    subscriptionRead?.data?.plannedChange,
                  )}
                />
              ) : (
                t("quickCheckout.upgrade.confirm")
              )}
            </Span>
          )}
          <Div className="flex shrink-0 gap-2">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={busy}
              onClick={(): void => setConfirmUpgrade(false)}
            >
              {t("quickCheckout.upgrade.cancel")}
            </Button>
            {!plannedQuote && (
              <Button
                type="button"
                size="sm"
                data-testid="credit-offer-upgrade-go"
                disabled={busy || quoteChange.isPending}
                onClick={(): void => {
                  void upgrade(upgradeTier);
                }}
              >
                {pending === "upgrade" && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {t("quickCheckout.upgrade.confirmButton")}
              </Button>
            )}
          </Div>
        </Div>
      )}
      {notice.kind === "error" && (
        <Div
          role="alert"
          className={cn(
            "flex items-start gap-1.5 text-destructive",
            plain ? "text-[15px]" : "text-xs",
          )}
        >
          <AlertCircle className="mt-px h-3.5 w-3.5 flex-shrink-0" />
          <Span className="break-words">{notice.message}</Span>
        </Div>
      )}
      {plain && notice.kind === "error" && visibility.showCryptoOption && (
        <Button
          type="button"
          variant="outline"
          data-testid="credit-offer-crypto"
          className="h-auto min-h-11 w-fit whitespace-normal text-base"
          disabled={busy}
          onClick={(): void => openBuyPage(null)}
        >
          {pageT("crypto")}
        </Button>
      )}
      {notice.kind === "done" && (
        <Div
          aria-live="polite"
          className={cn(
            "flex items-start gap-1.5",
            plain ? "text-[15px]" : "text-xs text-success",
          )}
        >
          <CheckCircle className="mt-px h-3.5 w-3.5 flex-shrink-0" />
          <Span>{notice.message}</Span>
        </Div>
      )}
      <Div
        className={cn(
          "flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-muted-foreground",
          plain ? "pt-1 text-[15px]" : "text-xs",
        )}
      >
        {/* Name only the methods the live card checkout offers. */}
        {cardProvider === PaymentProvider.STRIPE ? (
          <Span>{t("quickCheckout.secure")}</Span>
        ) : cardProvider === PaymentProvider.WHOP ? (
          <Span>{t("quickCheckout.secureCard")}</Span>
        ) : (
          <Span />
        )}
        <Link
          href={`/${locale}/subscription/buy`}
          className="inline-flex items-center gap-1 font-medium text-primary underline-offset-2 hover:underline"
        >
          {state.mode === "topUp"
            ? t("quickCheckout.moreOptions")
            : t("quickCheckout.allPlans")}
          <ArrowRight className="h-3 w-3" />
        </Link>
      </Div>
    </Div>
  );
}

interface OfferTileProps {
  testId: string;
  look: "tile" | "row" | "first";
  icon: JSX.Element;
  title: string;
  note: string;
  price: string;
  priceSuffix: string | null;
  loadingLabel: string;
  loading: boolean;
  disabled: boolean;
  /** Tile is the open step of a two-step action (upgrade confirm). */
  selected?: boolean;
  ariaLabel: string;
  onSelect: () => void;
}

/** One offer: what you get on the left, the price as the tap target's end. */
function OfferTile({
  testId,
  look,
  icon,
  title,
  note,
  price,
  priceSuffix,
  loadingLabel,
  loading,
  disabled,
  selected = false,
  ariaLabel,
  onSelect,
}: OfferTileProps): JSX.Element {
  if (look !== "tile") {
    return (
      <Div className="flex items-center justify-between gap-4 py-3.5">
        <Div className="flex min-w-0 flex-col">
          <Span className="text-base font-medium sm:text-lg">{title}</Span>
          <Span className="text-[15px] leading-snug text-muted-foreground">
            {loading ? loadingLabel : note}
          </Span>
        </Div>
        <Button
          type="button"
          variant={look === "first" ? "default" : "outline"}
          data-testid={testId}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-expanded={selected || undefined}
          onClick={onSelect}
          className="h-11 min-w-28 shrink-0 gap-1 px-4 text-base tabular-nums"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {price}
          {priceSuffix}
        </Button>
      </Div>
    );
  }
  return (
    <Button
      type="button"
      variant="outline"
      size="unset"
      data-testid={testId}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-expanded={selected || undefined}
      onClick={onSelect}
      className={cn(
        "group h-auto min-h-14 w-full justify-between gap-3 rounded-xl bg-background px-3 py-2.5 text-left font-normal transition-colors hover:border-primary/50 hover:bg-primary/5 disabled:opacity-70",
        selected ? "border-primary/60 bg-primary/5" : "border-border",
      )}
    >
      <Span className="flex min-w-0 items-center gap-2.5">
        <Span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
        </Span>
        <Span className="flex min-w-0 flex-col">
          <Span className="truncate text-sm font-semibold leading-tight text-foreground">
            {title}
          </Span>
          <Span className="truncate text-xs leading-snug text-muted-foreground">
            {loading ? loadingLabel : note}
          </Span>
        </Span>
      </Span>
      <Span className="flex flex-shrink-0 items-baseline gap-0.5 rounded-lg bg-primary px-2.5 py-1.5 text-sm font-semibold tabular-nums text-primary-foreground transition-colors group-hover:bg-primary/90">
        {price}
        {priceSuffix && (
          <Span className="text-xs font-medium opacity-80">{priceSuffix}</Span>
        )}
      </Span>
    </Button>
  );
}
