"use client";

/**
 * The plan tiers as one picker: four cards (price + monthly credits), one
 * action below. Non-subscribers start the picked plan through checkout;
 * subscribers see their tier marked and move to another one in place
 * (PUT subscription/update) after a confirm that says what gets charged.
 * The bonus credits of higher tiers live only in their numbers; nothing here
 * advertises a percentage.
 *
 * Callers key it by the current tier + interval, so the picker reopens on
 * the right tier once the subscription has loaded.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatSimpleDate } from "next-vibe/core/i18n/core/localization-utils";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { ArrowUp } from "next-vibe/ui/components/icons/ArrowUp";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { Info } from "next-vibe/ui/components/icons/Info";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { H3, P } from "next-vibe/ui/components/typography";
import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import type { JSX } from "react";
import { useState } from "react";

import { isCardPaymentsBlockedError } from "@/payment/checkout/card-access";
import { CardPaymentsBlockedNotice } from "@/payment/checkout/card-blocked-notice";
import { navigateToCheckout } from "@/payment/utils/redirect";
import { PaymentProvider } from "@/payment/enum";
import { scopedTranslation as productsScopedTranslation } from "@/products/i18n";
import {
  getSubscriptionTiers,
  type SubscriptionTier,
  type SubscriptionTierProductId,
} from "@/products/repository-client";

import type { SubscriptionGetResponseOutput } from "../definition";
import {
  BillingInterval,
  type SubscriptionPlanValue,
  SubscriptionStatus,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { ONE_TIME_PLAN_DAYS } from "../one-time-plan";
import {
  getDefaultPickedTier,
  getTierChangeKind,
  type PlanChangePath,
  planChangeStartsNow,
  type PlanOfferState,
  RECOMMENDED_TIER,
  type TierChangeKind,
} from "../plan-offers";
import {
  estimateCheckoutRenewalDate,
  formatPlannedChange,
} from "../planned-change-format";
import type { PlannedChange } from "../planned-change-schema";
import updateDefinitions from "../update/definition";
import { refreshAfterTierChange } from "../update/refresh";
import { CreditExamples } from "./credit-examples";
import { PlanChangeConfirmation, PlanTimingOptions } from "./plan-timing";

export type PlanInterval =
  | typeof BillingInterval.MONTHLY
  | typeof BillingInterval.YEARLY;

interface PlanPickerProps {
  locale: CountryLanguage;
  state: PlanOfferState;
  subscription: SubscriptionGetResponseOutput | undefined;
  modelCount: number;
  /** Non-subscribers: open checkout for the picked plan. */
  onStart: (plan: typeof SubscriptionPlanValue, interval: PlanInterval) => void;
  /** Pay the next days of a plan that was paid once and ends soon. */
  onPayAgain: (plan: typeof SubscriptionPlanValue) => void;
  /** UPI is offered for the monthly plans (visitor in India). */
  upiAvailable?: boolean;
  /** Checkout is opening (keeps the button busy). */
  startPending?: boolean;
  /** True when card checkout is blocked on this account. */
  cardPaymentsBlocked?: boolean;
  /** True when crypto-only checkout is available. */
  cryptoAvailable?: boolean;
  /** Called if a tier-change request hits the typed card-block refusal. */
  onCardPaymentsBlocked?: () => void;
  /** Checkout error to show under the action. */
  startError?: JSX.Element | null;
}

type ChangeResult =
  | { kind: "idle" }
  | { kind: "done"; message: string }
  | { kind: "error"; message: string };

export function PlanPicker({
  locale,
  state,
  subscription,
  modelCount,
  onStart,
  onPayAgain,
  upiAvailable = false,
  startPending = false,
  cardPaymentsBlocked = false,
  cryptoAvailable = true,
  onCardPaymentsBlocked,
  startError,
}: PlanPickerProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: productsT } = productsScopedTranslation.scopedT(locale);
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const update = useApiMutation(updateDefinitions.PUT, logger, user);
  const quoteChange = useApiMutation(updateDefinitions.PUT, logger, user);

  const tiers = getSubscriptionTiers(locale);
  const canScheduleWhop =
    subscription?.provider === PaymentProvider.WHOP &&
    subscription.status === SubscriptionStatus.ACTIVE &&
    !subscription.oneTime &&
    !subscription.cancelAtPeriodEnd &&
    !subscription.cancelAt &&
    !cardPaymentsBlocked &&
    (state.changePath === "checkout" || state.changePath === "yearlyAtRenewal");
  const [picked, setPicked] = useState<SubscriptionTierProductId>(() =>
    subscription?.canPayAgain && state.currentTier
      ? state.currentTier
      : getDefaultPickedTier(tiers, state.currentTier),
  );
  const [interval, setBillingInterval] = useState<PlanInterval>(
    state.currentInterval ?? BillingInterval.MONTHLY,
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [quotedChange, setPlannedQuote] = useState<PlannedChange>();
  const [result, setResult] = useState<ChangeResult>({ kind: "idle" });
  // Checkout path: the browser is leaving for the card checkout.
  const [redirecting, setRedirecting] = useState(false);

  const tier = tiers.find((entry) => entry.productId === picked) ?? tiers[0];
  const plannedQuote =
    quotedChange?.plan === tier.planId ? quotedChange : undefined;
  const paidOnce = subscription?.oneTime === true && state.mode === "topUp";
  const paidOnceMonth =
    paidOnce && state.currentInterval !== BillingInterval.YEARLY;
  // Tiers sold yearly show the monthly / yearly toggle. A plan paid once for
  // 30 days is only ever paid again for 30 days.
  const sellsYearly = tier.yearlyPrice !== null && !paidOnceMonth;
  const effectiveInterval: PlanInterval = sellsYearly
    ? interval
    : BillingInterval.MONTHLY;
  const isYearly = effectiveInterval === BillingInterval.YEARLY;
  const planName = productsT(tier.name);
  const priceLabel =
    isYearly && tier.yearlyPriceLabel ? tier.yearlyPriceLabel : tier.priceLabel;
  const checkoutPrice = formatMoney(
    (isYearly ? tier.yearlyPrice : tier.price) ?? tier.price,
    tier.currency,
    locale,
  );
  const periodLabel = isYearly ? t("tiers.perYear") : t("tiers.perMonth");

  const changeKind: TierChangeKind | null =
    state.currentTier && state.currentInterval
      ? getTierChangeKind({
          currentTier: state.currentTier,
          currentInterval: state.currentInterval,
          targetTier: tier.productId,
          targetInterval: effectiveInterval,
        })
      : null;

  const renewalDate = subscription?.currentPeriodEnd
    ? formatSimpleDate(new Date(subscription.currentPeriodEnd), locale)
    : "";
  const currentTierData = state.currentTier
    ? tiers.find((entry) => entry.productId === state.currentTier)
    : undefined;

  const viaCheckout = state.changePath === "checkout";
  // Checkout path: upgrades start today, everything else at period end.
  const checkoutStartsNow =
    viaCheckout && state.currentTier
      ? planChangeStartsNow(state.currentTier, tier.productId)
      : false;
  const isDowngrade =
    state.currentTier !== null &&
    planChangeStartsNow(tier.productId, state.currentTier);
  const requiresSchedule =
    (viaCheckout && isDowngrade) || state.changePath === "yearlyAtRenewal";
  const cancelBeforeInterval =
    viaCheckout &&
    changeKind === "interval" &&
    Boolean(subscription?.plannedChange);
  const canScheduleSelection =
    canScheduleWhop &&
    tier.productId !== state.currentTier &&
    effectiveInterval === state.currentInterval;
  const busy = update.isPending || redirecting;

  const openConfirmation = async (): Promise<void> => {
    if (quoteChange.isPending) {
      return;
    }
    setPlannedQuote(undefined);
    setConfirmOpen(true);
    if (!canScheduleSelection) {
      return;
    }
    const response = await quoteChange.mutateAsync({
      requestData: {
        plan: tier.planId,
        billingInterval: effectiveInterval,
        changeAction: "quote",
      },
    });
    if (response.success) {
      setPlannedQuote(response.data.plannedChange);
    }
  };

  const applyChange = async (planAtRenewal = false): Promise<void> => {
    setResult({ kind: "idle" });
    // mutateAsync resolves with the ErrorResponseType on failure
    const response = await update.mutateAsync({
      requestData: {
        plan: tier.planId,
        billingInterval: effectiveInterval,
        ...(planAtRenewal && plannedQuote
          ? { changeAction: "schedule", quoteKey: plannedQuote.quoteKey }
          : subscription?.plannedChange && checkoutStartsNow
            ? {
                changeAction: "nowInstead",
                quoteKey: subscription.plannedChange.quoteKey,
              }
            : {}),
      },
    });
    if (response.success && response.data.checkoutUrl) {
      // Keep the dialog busy while the browser leaves for checkout.
      setRedirecting(true);
      navigateToCheckout(response.data.checkoutUrl, locale, logger);
      return;
    }
    setConfirmOpen(false);
    if (response.success) {
      setResult({
        kind: "done",
        message: response.data.plannedChange
          ? t("tiers.timing.planned", {
              plan: planName,
              ...formatPlannedChange(response.data.plannedChange, locale),
            })
          : response.data.message,
      });
      await refreshAfterTierChange(logger);
      return;
    }
    if (isCardPaymentsBlockedError(response)) {
      onCardPaymentsBlocked?.();
      return;
    }
    setResult({ kind: "error", message: response.message });
  };

  return (
    <Div data-testid="plan-picker" className="flex flex-col gap-4">
      <Div className="flex flex-col gap-0.5 px-1">
        <H3 className="m-0 text-lg font-semibold tracking-tight">
          {state.mode === "topUp"
            ? t("tiers.changeHeading")
            : t("tiers.heading")}
        </H3>
        <P className="m-0 text-sm text-muted-foreground">
          {state.mode === "topUp" && currentTierData
            ? t("tiers.changeSubheading", {
                plan: productsT(currentTierData.name),
                credits: currentTierData.creditsLabel,
              })
            : t("tiers.subheading", { modelCount })}
        </P>
      </Div>

      <Div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {tiers.map((entry) => (
          <TierCard
            key={entry.productId}
            tier={entry}
            name={productsT(entry.name)}
            selected={entry.productId === tier.productId}
            badge={
              entry.productId === state.currentTier
                ? { label: t("tiers.current"), tone: "current" }
                : !state.currentTier && entry.productId === RECOMMENDED_TIER
                  ? { label: t("tiers.recommended"), tone: "recommended" }
                  : null
            }
            yearly={isYearly}
            periodLabel={
              entry.yearlyPriceLabel === null
                ? t("tiers.perMonth")
                : periodLabel
            }
            creditsUnit={t("tiers.creditsPerMonth")}
            onSelect={(): void => {
              setResult({ kind: "idle" });
              setPicked(entry.productId);
            }}
          />
        ))}
      </Div>

      {/* The action for the picked tier */}
      <Div className="flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-sm sm:p-5 md:flex-row md:items-center md:justify-between md:gap-6">
        <Div className="flex min-w-0 flex-col gap-3">
          <Div className="flex min-w-0 flex-col gap-0.5">
            <Span className="text-base font-semibold leading-tight">
              {paidOnceMonth
                ? t("payOnce.picked", {
                    plan: planName,
                    credits: tier.creditsLabel,
                    days: ONE_TIME_PLAN_DAYS,
                  })
                : t("tiers.picked", {
                    plan: planName,
                    credits: tier.creditsLabel,
                  })}
            </Span>
            {!paidOnceMonth && (
              <Span className="text-sm text-muted-foreground">
                {t("tiers.pickedNote", { modelCount })}
              </Span>
            )}
            {upiAvailable && !isYearly && state.mode === "plans" && (
              <Span
                className="text-sm text-muted-foreground"
                data-testid="upi-note"
              >
                {t("payOnce.note", { days: ONE_TIME_PLAN_DAYS })}
              </Span>
            )}
            {paidOnce && (
              <Span
                className="text-sm text-muted-foreground"
                data-testid="paid-once-status"
              >
                {t("payOnce.status", { date: renewalDate })}
              </Span>
            )}
          </Div>
          {sellsYearly && (
            <Div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Div className="inline-grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
                {[BillingInterval.MONTHLY, BillingInterval.YEARLY].map(
                  (option) => (
                    <Button
                      key={option}
                      type="button"
                      size="sm"
                      variant={
                        effectiveInterval === option ? "default" : "ghost"
                      }
                      aria-pressed={effectiveInterval === option}
                      onClick={(): void => {
                        setResult({ kind: "idle" });
                        setBillingInterval(option);
                      }}
                      className="h-8 px-4"
                    >
                      {option === BillingInterval.YEARLY
                        ? t("billing.yearly")
                        : t("billing.monthly")}
                    </Button>
                  ),
                )}
              </Div>
            </Div>
          )}
        </Div>

        <Div className="flex shrink-0 flex-col gap-2 md:items-end">
          <Div className="flex items-baseline gap-1 md:justify-end">
            <Span className="text-3xl font-semibold tabular-nums tracking-tight">
              {priceLabel}
            </Span>
            <Span className="text-sm text-muted-foreground">{periodLabel}</Span>
          </Div>
          <PlanAction
            locale={locale}
            state={state}
            changeKind={changeKind}
            planName={planName}
            startPending={startPending}
            cardPaymentsBlocked={cardPaymentsBlocked}
            cryptoAvailable={cryptoAvailable}
            onStart={(): void => onStart(tier.planId, effectiveInterval)}
            payAgain={
              subscription?.canPayAgain && !cardPaymentsBlocked
                ? {
                    date: renewalDate,
                    onSelect: (): void => onPayAgain(tier.planId),
                  }
                : null
            }
            canSchedule={canScheduleSelection}
            onChange={(): void => {
              void openConfirmation();
            }}
          />
        </Div>
      </Div>

      <CreditExamples
        locale={locale}
        monthlyCredits={tier.credits}
        creditsLabel={tier.creditsLabel}
      />

      {state.mode === "plans" &&
        (!cardPaymentsBlocked ? (
          <Div className="flex items-start gap-2 px-1 text-xs text-muted-foreground">
            <Info className="mt-px h-3.5 w-3.5 shrink-0" />
            <Span>
              {t("quickCheckout.secure")} {t("tiers.cryptoHint")}
            </Span>
          </Div>
        ) : cryptoAvailable ? (
          <Div className="flex items-start gap-2 px-1 text-xs text-muted-foreground">
            <Info className="mt-px h-3.5 w-3.5 shrink-0" />
            <Span>{t("tiers.cryptoHint")}</Span>
          </Div>
        ) : null)}
      {startError}
      {result.kind === "done" && (
        <PlanChangeConfirmation message={result.message} />
      )}
      {result.kind === "error" && (
        <Div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <Span className="break-words">{result.message}</Span>
        </Div>
      )}

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isDowngrade
                ? t("tiers.confirm.downgradeTitle", { plan: planName })
                : changeKind === "upgrade"
                  ? t("tiers.confirm.upgradeTitle", { plan: planName })
                  : changeKind === "downgrade"
                    ? t("tiers.confirm.downgradeTitle", { plan: planName })
                    : t("tiers.confirm.intervalTitle")}
            </DialogTitle>
            <DialogDescription>
              {quoteChange.isPending
                ? t("tiers.timing.checking")
                : plannedQuote
                  ? t(
                      isDowngrade
                        ? "tiers.timing.downgradeHeading"
                        : "tiers.timing.heading",
                    )
                  : requiresSchedule
                    ? t("tiers.timing.unavailable")
                    : cancelBeforeInterval
                      ? t("tiers.timing.cancelBeforeInterval")
                      : checkoutStartsNow && changeKind !== "interval"
                        ? t("tiers.timing.nowBody", {
                            price: checkoutPrice,
                            credits: tier.creditsLabel,
                          }) +
                          " " +
                          t("tiers.timing.nextAfterCheckout", {
                            price: checkoutPrice,
                            date: estimateCheckoutRenewalDate(
                              effectiveInterval,
                              locale,
                            ),
                          }) +
                          (subscription?.plannedChange
                            ? ` ${t("tiers.timing.replacesSchedule")}`
                            : "")
                        : viaCheckout
                          ? t(
                              checkoutStartsNow
                                ? "tiers.confirm.checkoutNowBody"
                                : "tiers.confirm.checkoutLaterBody",
                              {
                                plan: planName,
                                price: checkoutPrice,
                                period: periodLabel,
                                credits: tier.creditsLabel,
                                date: renewalDate,
                              },
                            )
                          : changeKind === "upgrade"
                            ? t("tiers.confirm.upgradeBody", {
                                price: tier.priceLabel,
                                credits: tier.creditsLabel,
                              })
                            : changeKind === "downgrade"
                              ? t("tiers.confirm.downgradeBody", {
                                  date: renewalDate,
                                  price: tier.priceLabel,
                                  credits: tier.creditsLabel,
                                })
                              : t("tiers.confirm.intervalBody", {
                                  plan: planName,
                                  price: priceLabel,
                                  period: periodLabel,
                                  credits: tier.creditsLabel,
                                })}
            </DialogDescription>
          </DialogHeader>
          {plannedQuote && (
            <PlanTimingOptions
              change={plannedQuote}
              credits={tier.creditsLabel}
              locale={locale}
              nowPrice={checkoutPrice}
              interval={effectiveInterval}
              replacesSchedule={Boolean(subscription?.plannedChange)}
              downgradeFrom={
                isDowngrade ? currentTierData?.creditsLabel : undefined
              }
              periodLabel={periodLabel}
              busy={busy}
              onNow={
                checkoutStartsNow
                  ? () => {
                      void applyChange();
                    }
                  : undefined
              }
              onSchedule={() => {
                void applyChange(true);
              }}
            />
          )}
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={(): void => setConfirmOpen(false)}
            >
              {t(
                plannedQuote
                  ? "tiers.timing.keepCurrent"
                  : "tiers.confirm.cancel",
              )}
            </Button>
            {!plannedQuote && !requiresSchedule && !cancelBeforeInterval && (
              <Button
                type="button"
                data-testid="plan-change-confirm"
                disabled={busy || quoteChange.isPending}
                onClick={(): void => {
                  void applyChange();
                }}
              >
                {busy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {viaCheckout
                      ? t("quickCheckout.opening")
                      : t("tiers.confirm.working")}
                  </>
                ) : viaCheckout ? (
                  t("tiers.confirm.checkoutButton")
                ) : changeKind === "upgrade" ? (
                  t("tiers.confirm.upgradeButton")
                ) : changeKind === "downgrade" ? (
                  t("tiers.confirm.downgradeButton")
                ) : (
                  t("tiers.confirm.intervalButton")
                )}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Div>
  );
}

interface TierCardProps {
  tier: SubscriptionTier;
  name: string;
  selected: boolean;
  badge: { label: string; tone: "current" | "recommended" } | null;
  yearly: boolean;
  periodLabel: string;
  creditsUnit: string;
  onSelect: () => void;
}

/** One tier: name, price, monthly credits. The whole card is the tap target. */
function TierCard({
  tier,
  name,
  selected,
  badge,
  yearly,
  periodLabel,
  creditsUnit,
  onSelect,
}: TierCardProps): JSX.Element {
  return (
    <Button
      type="button"
      variant="outline"
      size="unset"
      aria-pressed={selected}
      data-testid={`plan-tier-${tier.productId}`}
      onClick={onSelect}
      className={cn(
        "relative h-auto w-full flex-col items-stretch justify-start gap-3 whitespace-normal rounded-xl bg-card p-3.5 text-left font-normal shadow-sm transition-all sm:p-4",
        selected
          ? "border-primary bg-primary/5 ring-2 ring-primary/40 hover:bg-primary/5"
          : "border-border hover:border-primary/50 hover:bg-accent/40",
      )}
    >
      <Span className="flex min-h-6 items-center justify-between gap-2">
        <Span className="text-sm font-semibold text-foreground">{name}</Span>
        <Span
          aria-hidden
          className={cn(
            "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
            selected
              ? "border-primary bg-primary"
              : "border-muted-foreground/40",
          )}
        >
          {selected && (
            <Span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />
          )}
        </Span>
      </Span>
      <Span className="flex items-baseline gap-1">
        <Span className="text-2xl font-semibold tabular-nums tracking-tight text-foreground sm:text-3xl">
          {(yearly ? tier.yearlyPriceLabel : null) ?? tier.priceLabel}
        </Span>
        <Span className="text-xs text-muted-foreground">{periodLabel}</Span>
      </Span>
      <Span className="flex flex-col border-t border-border/60 pt-2.5">
        <Span className="text-base font-semibold tabular-nums text-primary">
          {tier.creditsLabel}
        </Span>
        <Span className="text-xs text-muted-foreground">{creditsUnit}</Span>
      </Span>
      {badge && (
        <Badge
          variant={badge.tone === "current" ? "secondary" : "default"}
          className="absolute -top-2.5 left-3 px-2 py-0 text-[11px] font-semibold"
        >
          {badge.label}
        </Badge>
      )}
    </Button>
  );
}

interface PlanActionProps {
  locale: CountryLanguage;
  state: PlanOfferState;
  changeKind: TierChangeKind | null;
  planName: string;
  startPending: boolean;
  cardPaymentsBlocked: boolean;
  cryptoAvailable: boolean;
  onStart: () => void;
  /** Set when the current plan was paid once and ends soon. */
  payAgain: { date: string; onSelect: () => void } | null;
  canSchedule: boolean;
  onChange: () => void;
}

/** The one button under the picker, per viewer state. */
function PlanAction({
  locale,
  state,
  changeKind,
  planName,
  startPending,
  cardPaymentsBlocked,
  cryptoAvailable,
  onStart,
  payAgain,
  canSchedule,
  onChange,
}: PlanActionProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const buttonClass = "h-11 w-full md:w-auto md:min-w-48";

  if (state.mode === "guest") {
    return (
      <Div className="flex flex-col gap-2 md:items-end">
        <Span className="text-xs text-muted-foreground">
          {t("tiers.signInHint")}
        </Span>
        <Div className="flex w-full gap-2 md:w-auto">
          <Button variant="outline" asChild className="h-11 flex-1">
            <Link href={`/${locale}/user/login`}>{t("buy.login")}</Link>
          </Button>
          <Button asChild className="h-11 flex-1">
            <Link href={`/${locale}/user/signup`}>{t("buy.signup")}</Link>
          </Button>
        </Div>
      </Div>
    );
  }

  if (state.mode === "plans") {
    return (
      <Button
        type="button"
        size="lg"
        data-testid="plan-start"
        disabled={startPending || (cardPaymentsBlocked && !cryptoAvailable)}
        onClick={onStart}
        className={buttonClass}
      >
        {startPending && <Loader2 className="h-4 w-4 animate-spin" />}
        {t("tiers.cta.start", { plan: planName })}
      </Button>
    );
  }

  if (changeKind === "current" && payAgain) {
    return (
      <Div className="flex flex-col gap-2 md:items-end">
        <Button
          type="button"
          size="lg"
          data-testid="plan-pay-again"
          disabled={startPending}
          onClick={payAgain.onSelect}
          className={buttonClass}
        >
          {startPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {t("payOnce.payAgain", { days: ONE_TIME_PLAN_DAYS })}
        </Button>
        <Span className="max-w-sm text-xs text-muted-foreground md:text-right">
          {t("payOnce.payAgainHint", {
            days: ONE_TIME_PLAN_DAYS,
            date: payAgain.date,
          })}
        </Span>
      </Div>
    );
  }

  const blocked = canSchedule ? null : changeBlockedReason(state.changePath);
  if (blocked) {
    if (
      cardPaymentsBlocked &&
      blocked === "errors.tierChange.cardUnavailable"
    ) {
      return (
        <CardPaymentsBlockedNotice
          locale={locale}
          cryptoAvailable={cryptoAvailable}
          className="max-w-sm"
        />
      );
    }
    // Never a dead button: say why, and what works instead.
    return (
      <Div
        data-testid="plan-change-blocked"
        className="flex max-w-sm items-start gap-2 rounded-md border bg-muted/50 px-3 py-2.5 text-sm text-muted-foreground"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <Span>{t(blocked)}</Span>
      </Div>
    );
  }

  if (changeKind === "current" || changeKind === null) {
    return (
      <Div className="flex h-11 items-center justify-center gap-2 rounded-md border border-success/30 bg-success/10 px-4 text-sm font-medium md:justify-end">
        <CheckCircle className="h-4 w-4 text-success" />
        {t("tiers.cta.current")}
      </Div>
    );
  }

  const label =
    changeKind === "upgrade"
      ? t("tiers.cta.upgrade", { plan: planName })
      : changeKind === "downgrade"
        ? t("tiers.cta.downgrade", { plan: planName })
        : state.currentInterval === BillingInterval.MONTHLY
          ? t("tiers.cta.intervalYearly", { plan: planName })
          : t("tiers.cta.intervalMonthly", { plan: planName });

  return (
    <Button
      type="button"
      size="lg"
      variant={changeKind === "upgrade" ? "default" : "outline"}
      data-testid="plan-change"
      onClick={onChange}
      className={buttonClass}
    >
      {changeKind === "upgrade" && <ArrowUp className="h-4 w-4" />}
      {label}
    </Button>
  );
}

/** Why a subscriber can't change tier here, as an i18n key; null = can. */
function changeBlockedReason(
  path: PlanChangePath | null,
):
  | "errors.tierChange.pastDue"
  | "errors.tierChange.notActive"
  | "errors.tierChange.cryptoNotSupported"
  | "errors.tierChange.oneTime"
  | "errors.tierChange.yearlyAtRenewal"
  | "errors.tierChange.cardUnavailable"
  | null {
  switch (path) {
    case "pastDue":
      return "errors.tierChange.pastDue";
    case "notActive":
      return "errors.tierChange.notActive";
    case "crypto":
      return "errors.tierChange.cryptoNotSupported";
    case "oneTime":
      return "errors.tierChange.oneTime";
    case "yearlyAtRenewal":
      return "errors.tierChange.yearlyAtRenewal";
    case "unavailable":
      return "errors.tierChange.cardUnavailable";
    case "inPlace":
    case "checkout":
    case null:
    default:
      return null;
  }
}
