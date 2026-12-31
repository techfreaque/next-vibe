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
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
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
import { Label } from "next-vibe/ui/components/label";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { Switch } from "next-vibe/ui/components/switch";
import { H3, P } from "next-vibe/ui/components/typography";
import { getElementById } from "next-vibe/ui/lib/dom";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import {
  useViewerDay,
  useViewerTimeZone,
} from "next-vibe/unified-ui/hooks/viewer-time-zone";
import type { JSX } from "react";
import { useEffect, useState } from "react";

import { scopedTranslation as accountTranslation } from "@/credits/account/i18n";
import { isCardPaymentsBlockedError } from "@/payment/checkout/card-access";
import { CardPaymentsBlockedNotice } from "@/payment/checkout/card-blocked-notice";
import {
  PAGE_DIALOG,
  PAGE_DIALOG_HEADER,
} from "@/payment/checkout/dialog-class";
import { PaymentProvider } from "@/payment/enum";
import { navigateToCheckout } from "@/payment/utils/redirect";
import { usePriceLocale } from "@/products/account-currency";
import { scopedTranslation as productsScopedTranslation } from "@/products/i18n";
import {
  formatPriceLabel,
  getSubscriptionTiers,
  getTierProductForPlan,
  type SubscriptionTier,
  type SubscriptionTierProductId,
} from "@/products/repository-client";
import { authPageHref } from "@/user/public/login/callback-url";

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
import { formatPlannedChange, formatPlanPrice } from "../planned-change-format";
import type { PlannedChange } from "../planned-change-schema";
import updateDefinitions from "../update/definition";
import { refreshAfterTierChange } from "../update/refresh";
import {
  NowTerms,
  PlanChangeConfirmation,
  PlanTimingOptions,
} from "./plan-timing";
import { scopedTranslation as plansPageTranslation } from "./plans-page/i18n";
import { PageError } from "./plans-page/page-error";
import { UsageHint } from "./plans-page/plan-fit";
import { planRowId, PlanRows } from "./plans-page/plan-rows";

export type PlanInterval =
  | typeof BillingInterval.MONTHLY
  | typeof BillingInterval.YEARLY;

interface PlanPickerProps {
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  state: PlanOfferState;
  subscription: SubscriptionGetResponseOutput | undefined;
  modelCount?: number;
  /** Non-subscribers: open checkout for the picked plan. */
  onStart?: (
    plan: typeof SubscriptionPlanValue,
    interval: PlanInterval,
  ) => void;
  /** Pay the next days of a plan that was paid once and ends soon. */
  onPayAgain?: (plan: typeof SubscriptionPlanValue) => void;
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
  /** Another plan is picked, its button is the main one now. */
  onChoice?: (chosen: boolean) => void;
  /** Checkout error to show under the action. */
  startError?: JSX.Element | null;
  /** Rows of one block instead of cards, for the credits pages. */
  rows?: boolean;
}

type ChangeResult =
  | { kind: "idle" }
  | { kind: "done"; message: string }
  | { kind: "error"; message: string };

export function PlanPicker({
  locale,
  user,
  logger,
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
  onChoice,
  startError,
  rows = false,
}: PlanPickerProps): JSX.Element {
  const viewerDay = useViewerDay(locale);
  const { timeZone } = useViewerTimeZone();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: productsT } = productsScopedTranslation.scopedT(locale);
  const { t: pageT } = plansPageTranslation.scopedT(locale);
  const { t: accountT } = accountTranslation.scopedT(locale);
  const update = useApiMutation(updateDefinitions.PUT, logger, user);
  const quoteChange = useApiMutation(updateDefinitions.PUT, logger, user);

  const tiers = getSubscriptionTiers(
    usePriceLocale(locale, subscription?.accountCurrency),
  );
  const canScheduleWhop =
    subscription?.provider === PaymentProvider.WHOP &&
    subscription.status === SubscriptionStatus.ACTIVE &&
    !subscription.oneTime &&
    !subscription.cancelAtPeriodEnd &&
    !subscription.cancelAt &&
    !cardPaymentsBlocked &&
    (state.changePath === "checkout" || state.changePath === "yearlyAtRenewal");
  // A yearly plan can't change today, but it can be booked for the renewal.
  const blockedReason = canScheduleWhop
    ? null
    : changeBlockedReason(state.changePath);
  const canChoosePlan =
    state.mode !== "topUp" || state.canSwitchTier || canScheduleWhop;
  // On the credits pages a member picks the plan to move to: nothing is
  // chosen for them, and no pick (null) means the plan they have.
  const ownFirst = rows && state.currentTier !== null;
  const [picked, setPicked] = useState<SubscriptionTierProductId | null>(() =>
    subscription?.canPayAgain && state.currentTier
      ? state.currentTier
      : ownFirst
        ? null
        : getDefaultPickedTier(tiers, state.currentTier),
  );
  const [interval, setBillingInterval] = useState<PlanInterval>(
    state.currentInterval ?? BillingInterval.MONTHLY,
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [quotedChange, setPlannedQuote] = useState<PlannedChange>();
  const [quoteError, setQuoteError] = useState<string>();
  const [result, setResult] = useState<ChangeResult>({ kind: "idle" });
  // Checkout path: the browser is leaving for the card checkout.
  const [redirecting, setRedirecting] = useState(false);

  const eligibleTiers = tiers.filter((entry) => {
    if (!state.currentTier || entry.productId === state.currentTier) {
      return true;
    }
    return planChangeStartsNow(entry.productId, state.currentTier)
      ? canScheduleWhop
      : state.canSwitchTier || canScheduleWhop;
  });
  const tier =
    eligibleTiers.find(
      (entry) =>
        entry.productId === (picked ?? (ownFirst ? state.currentTier : null)),
    ) ??
    eligibleTiers[0] ??
    tiers[0];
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
  const checkoutPrice = formatPlanPrice(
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
    ? viewerDay(new Date(subscription.currentPeriodEnd))
    : "";
  // On a button or in a row the year goes without saying: one line stays one.
  const dayOnly = (day: Date): string =>
    new Intl.DateTimeFormat(toIntlLocale(locale), {
      day: "numeric",
      month: "long",
      timeZone,
    }).format(day);
  const renewalDay = subscription?.currentPeriodEnd
    ? dayOnly(new Date(subscription.currentPeriodEnd))
    : "";
  const currentTierData = state.currentTier
    ? tiers.find((entry) => entry.productId === state.currentTier)
    : undefined;

  // The change this member has asked for already: its row says when, and the
  // button takes it back instead of offering it again.
  const planned = subscription?.plannedChange;
  const plannedTier = planned ? getTierProductForPlan(planned.plan) : null;
  const plannedDate = planned ? dayOnly(new Date(planned.at)) : "";
  const isPlanned =
    planned !== undefined &&
    tier.productId === plannedTier &&
    effectiveInterval === state.currentInterval;
  const endDay =
    subscription?.cancelAtPeriodEnd || subscription?.cancelAt
      ? (subscription.cancelAt ?? subscription.currentPeriodEnd)
      : null;

  const viaCheckout = state.changePath === "checkout";
  const cancelBeforeInterval =
    viaCheckout &&
    changeKind === "interval" &&
    Boolean(subscription?.plannedChange);
  // Checkout path: upgrades start today, everything else at period end.
  const checkoutStartsNow =
    viaCheckout && state.currentTier
      ? planChangeStartsNow(state.currentTier, tier.productId)
      : false;
  const isDowngrade =
    state.currentTier !== null &&
    planChangeStartsNow(tier.productId, state.currentTier);
  const isUpgrade =
    state.currentTier !== null &&
    planChangeStartsNow(state.currentTier, tier.productId);
  // These changes only exist as a booking for the renewal: without a quote
  // there is nothing to confirm.
  const renewalOnly = isDowngrade || state.changePath === "yearlyAtRenewal";
  const busy = update.isPending || redirecting;

  const openConfirmation = async (
    target: SubscriptionTier,
    targetInterval: PlanInterval,
  ): Promise<void> => {
    if (quoteChange.isPending) {
      return;
    }
    setPicked(target.productId);
    setBillingInterval(targetInterval);
    setPlannedQuote(undefined);
    setQuoteError(undefined);
    setConfirmOpen(true);
    if (!canScheduleWhop || targetInterval !== state.currentInterval) {
      return;
    }
    const response = await quoteChange.mutateAsync({
      requestData: {
        plan: target.planId,
        billingInterval: targetInterval,
        changeAction: "quote",
      },
    });
    if (response.success) {
      setPlannedQuote(response.data.plannedChange);
    } else {
      setQuoteError(response.message);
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
              ...formatPlannedChange(
                response.data.plannedChange,
                locale,
                formatPlanPrice,
                timeZone,
              ),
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

  const cancelPlanned = async (): Promise<void> => {
    if (!planned || !state.currentInterval) {
      return;
    }
    setResult({ kind: "idle" });
    const response = await update.mutateAsync({
      requestData: {
        plan: planned.plan,
        billingInterval: state.currentInterval,
        changeAction: "cancel",
        quoteKey: planned.quoteKey,
      },
    });
    if (!response.success) {
      setResult({ kind: "error", message: response.message });
      return;
    }
    setPicked(ownFirst ? null : picked);
    setResult({ kind: "done", message: response.data.message });
    await refreshAfterTierChange(logger);
  };

  // With a change on its way their own plan is a choice again: keeping it.
  const canPickOwn = subscription?.canPayAgain === true || Boolean(planned);
  const pickTier = (productId: SubscriptionTierProductId): void => {
    setResult({ kind: "idle" });
    setPicked(
      ownFirst && productId === state.currentTier && !canPickOwn
        ? null
        : productId,
    );
    if (
      state.currentInterval !== null &&
      state.currentTier !== null &&
      (planChangeStartsNow(productId, state.currentTier) ||
        (ownFirst && productId === state.currentTier))
    ) {
      setBillingInterval(state.currentInterval);
    }
  };
  const canSwitchInterval =
    sellsYearly &&
    !isDowngrade &&
    canChoosePlan &&
    (state.mode !== "topUp" || state.canSwitchTier);
  const saving =
    tier.yearlyPrice === null ? 0 : tier.price * 12 - tier.yearlyPrice;
  const listed = eligibleTiers.length > 0 ? eligibleTiers : tiers;
  const keepsPlan =
    rows &&
    planned !== undefined &&
    picked !== null &&
    picked === state.currentTier &&
    changeKind === "current";
  // Nothing to say under the rows while the member's own plan is the pick.
  const hasBar =
    keepsPlan ||
    result.kind !== "idle" ||
    (canSwitchInterval && saving > 0) ||
    paidOnce ||
    changeKind !== "current" ||
    blockedReason !== null;

  // Another billing period for the plan they have is a choice too.
  const shownPick =
    picked ?? (ownFirst && changeKind === "interval" ? tier.productId : null);

  const choiceOpen =
    keepsPlan ||
    (shownPick !== null &&
      changeKind !== null &&
      changeKind !== "current" &&
      blockedReason === null);

  useEffect(() => onChoice?.(choiceOpen), [onChoice, choiceOpen]);

  // The bar comes up over the lower edge: the picked row moves above it (its
  // scroll margin is the height of the bar).
  useEffect(() => {
    if (rows && choiceOpen && shownPick) {
      getElementById(planRowId(shownPick))?.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [rows, choiceOpen, shownPick]);

  const action = (
    <PlanAction
      locale={locale}
      blocked={blockedReason}
      state={state}
      changeKind={changeKind}
      planName={planName}
      label={
        rows && isUpgrade
          ? pageT(isYearly ? "upgradeYear" : "upgradeMonth", {
              plan: planName,
              price: priceLabel,
            })
          : rows && changeKind === "interval"
            ? pageT(isYearly ? "switchYear" : "switchMonth", {
                plan: planName,
                price: priceLabel,
              })
            : undefined
      }
      plain={rows}
      offerPath={`/${locale}/subscription/buy?offer=${tier.productId}&interval=${isYearly ? "year" : "month"}`}
      startPending={startPending}
      cardPaymentsBlocked={cardPaymentsBlocked}
      cryptoAvailable={cryptoAvailable}
      onStart={(): void => onStart?.(tier.planId, effectiveInterval)}
      payAgain={
        subscription?.canPayAgain && !cardPaymentsBlocked && onPayAgain
          ? {
              date: renewalDate,
              onSelect: (): void => onPayAgain(tier.planId),
            }
          : null
      }
      onChange={(): void => {
        void openConfirmation(tier, effectiveInterval);
      }}
    />
  );

  return (
    <Div data-testid="plan-picker" className="@container flex flex-col gap-4">
      <Div className="flex flex-col gap-0.5">
        <H3 className="m-0 text-2xl font-semibold tracking-tight md:text-3xl">
          {state.mode === "topUp"
            ? // Paid once: nothing to change to before it ends.
              rows && listed.length < 2
              ? pageT("yourPlan")
              : t("tiers.changeHeading")
            : t("tiers.heading")}
        </H3>
        {rows && (
          <UsageHint
            locale={locale}
            tiers={tiers}
            current={currentTierData}
            className="mt-1"
          />
        )}
        {/* The row itself says which plan is theirs. */}
        {!rows && (
          <P className="m-0 text-base text-muted-foreground">
            {state.mode === "topUp" && currentTierData
              ? t("tiers.changeSubheading", {
                  plan: productsT(currentTierData.name),
                  credits: currentTierData.creditsLabel,
                })
              : !modelCount
                ? null
                : t("tiers.subheading", { modelCount })}
          </P>
        )}
      </Div>

      {rows ? (
        // Clipped, not hidden: hidden would hold the sticky bar in place.
        <Div className="overflow-clip rounded-xl border bg-card">
          <PlanRows
            locale={locale}
            tiers={listed}
            value={shownPick}
            onChange={ownFirst && listed.length < 2 ? undefined : pickTier}
            yearly={isYearly}
            current={state.currentTier}
            currentYearly={state.currentInterval === BillingInterval.YEARLY}
            currentOpen={canPickOwn}
            ends={endDay ? dayOnly(new Date(endDay)) : null}
            next={
              plannedTier ? { productId: plannedTier, date: plannedDate } : null
            }
          />
          <Div
            className={cn(
              "flex flex-col gap-3 border-t bg-card px-4 py-3 sm:gap-4 sm:px-7 sm:py-6 md:flex-row md:items-center md:justify-between",
              // The button, and what it answered, come into view by themselves.
              (choiceOpen || result.kind !== "idle") && "sticky bottom-0 z-10",
              !hasBar && "hidden",
            )}
          >
            <Div className="flex min-w-0 flex-col gap-1.5 text-[15px] text-muted-foreground empty:hidden">
              {canSwitchInterval && saving > 0 && (
                <Div className="flex items-center gap-3">
                  <Switch
                    id="change-yearly"
                    checked={isYearly}
                    onCheckedChange={(yearly) => {
                      setResult({ kind: "idle" });
                      setBillingInterval(
                        yearly
                          ? BillingInterval.YEARLY
                          : BillingInterval.MONTHLY,
                      );
                    }}
                  />
                  <Label
                    htmlFor="change-yearly"
                    className="cursor-pointer text-[15px] font-normal text-foreground sm:text-base"
                  >
                    {pageT("yearly", {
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
              {paidOnce && (
                <Span data-testid="paid-once-status">
                  {t("payOnce.status", { date: renewalDate })}
                </Span>
              )}
            </Div>
            <Div
              className={cn(
                "flex flex-col gap-2 empty:hidden",
                // A reason reads on from the left, a button stands on the right.
                blockedReason === null && "md:ml-auto md:min-w-80 md:max-w-md",
              )}
            >
              {/* What went wrong stands right above the button it is about. */}
              {startError}
              {result.kind === "error" && (
                <PageError message={result.message} />
              )}
              {result.kind === "done" && (
                <PlanChangeConfirmation message={result.message} plain />
              )}
              {isPlanned && isDowngrade ? null : isDowngrade &&
                canScheduleWhop &&
                state.currentInterval ? (
                <Button
                  type="button"
                  size="lg"
                  className="h-auto min-h-12 w-full whitespace-normal text-balance px-3 text-[15px] sm:text-base"
                  data-testid={`plan-downgrade-${tier.productId}`}
                  onClick={() => {
                    if (state.currentInterval !== null) {
                      void openConfirmation(tier, state.currentInterval);
                    }
                  }}
                >
                  {pageT("switchOn", { plan: planName, date: renewalDay })}
                </Button>
              ) : (
                action
              )}
              {(isPlanned || keepsPlan) && (
                <Button
                  type="button"
                  size="lg"
                  // Beside "upgrade now" it is the second choice.
                  variant={isDowngrade || keepsPlan ? "default" : "outline"}
                  className="h-12 w-full px-3 text-[15px] sm:text-base"
                  data-testid="plan-cancel-change"
                  disabled={busy}
                  onClick={() => void cancelPlanned()}
                >
                  {keepsPlan
                    ? pageT("member.keep", { plan: planName })
                    : t("tiers.timing.cancel")}
                </Button>
              )}
            </Div>
          </Div>
        </Div>
      ) : (
        <>
          <Div className="grid grid-cols-2 gap-2.5 @md:gap-3 @3xl:grid-cols-4">
            {listed.map((entry) => {
              const smaller =
                state.currentTier !== null &&
                planChangeStartsNow(entry.productId, state.currentTier);
              const name = productsT(entry.name);
              const entryYearly = smaller
                ? state.currentInterval === BillingInterval.YEARLY
                : isYearly;
              const offerDowngrade =
                smaller && canScheduleWhop && state.currentInterval !== null;
              return (
                <Div
                  key={entry.productId}
                  className="flex min-w-0 flex-col gap-2"
                >
                  <TierCard
                    tier={entry}
                    name={name}
                    selected={entry.productId === tier.productId}
                    badge={
                      entry.productId === state.currentTier
                        ? { label: t("tiers.current"), tone: "current" }
                        : !state.currentTier &&
                            entry.productId === RECOMMENDED_TIER
                          ? {
                              label: t("tiers.recommended"),
                              tone: "recommended",
                            }
                          : null
                    }
                    yearly={entryYearly}
                    periodLabel={
                      entryYearly && entry.yearlyPriceLabel !== null
                        ? t("tiers.perYear")
                        : t("tiers.perMonth")
                    }
                    creditsUnit={t("tiers.creditsPerMonth")}
                    onSelect={(): void => pickTier(entry.productId)}
                  />
                  {offerDowngrade && state.currentInterval !== null && (
                    <Button
                      type="button"
                      variant="outline"
                      className="h-auto min-h-9 whitespace-normal"
                      data-testid={`plan-downgrade-${entry.productId}`}
                      onClick={() => {
                        if (state.currentInterval !== null) {
                          void openConfirmation(entry, state.currentInterval);
                        }
                      }}
                    >
                      {t("tiers.confirm.downgradeTo", { plan: name })}
                    </Button>
                  )}
                </Div>
              );
            })}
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
                {!paidOnceMonth &&
                  modelCount !== undefined &&
                  modelCount > 0 && (
                    <Span className="text-[15px] text-muted-foreground">
                      {t("tiers.pickedNote", { modelCount })}
                    </Span>
                  )}
                {upiAvailable && !isYearly && state.mode === "plans" && (
                  <Span
                    className="text-[15px] text-muted-foreground"
                    data-testid="upi-note"
                  >
                    {t("payOnce.note", { days: ONE_TIME_PLAN_DAYS })}
                  </Span>
                )}
                {paidOnce && (
                  <Span
                    className="text-[15px] text-muted-foreground"
                    data-testid="paid-once-status"
                  >
                    {t("payOnce.status", { date: renewalDate })}
                  </Span>
                )}
              </Div>
              {canSwitchInterval && (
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
                <Span className="text-[15px] text-muted-foreground">
                  {periodLabel}
                </Span>
              </Div>
              {!isDowngrade && action}
            </Div>
          </Div>
        </>
      )}

      {!rows && startError}
      {!rows && result.kind === "done" && (
        <PlanChangeConfirmation message={result.message} />
      )}
      {!rows && result.kind === "error" && (
        <Div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <Span className="break-words">{result.message}</Span>
        </Div>
      )}

      {state.mode === "plans" &&
        (!cardPaymentsBlocked ? (
          <Div className="flex items-start gap-2 px-1 text-[15px] text-muted-foreground">
            <Info className="mt-px h-3.5 w-3.5 shrink-0" />
            <Span>
              {t("quickCheckout.secure")} {t("tiers.cryptoHint")}
            </Span>
          </Div>
        ) : cryptoAvailable ? (
          <Div className="flex items-start gap-2 px-1 text-[15px] text-muted-foreground">
            <Info className="mt-px h-3.5 w-3.5 shrink-0" />
            <Span>{t("tiers.cryptoHint")}</Span>
          </Div>
        ) : null)}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className={PAGE_DIALOG}>
          <DialogHeader className={PAGE_DIALOG_HEADER}>
            <DialogTitle className="text-xl">
              {isDowngrade
                ? t("tiers.confirm.downgradeTitle", { plan: planName })
                : changeKind === "upgrade"
                  ? t("tiers.confirm.upgradeTitle", { plan: planName })
                  : changeKind === "downgrade"
                    ? t("tiers.confirm.downgradeTitle", { plan: planName })
                    : t("tiers.confirm.intervalTitle")}
            </DialogTitle>
            <DialogDescription className="text-base">
              {quoteChange.isPending ? (
                t("tiers.timing.checking")
              ) : plannedQuote ? (
                t(
                  isDowngrade
                    ? "tiers.timing.downgradeHeading"
                    : "tiers.timing.heading",
                )
              ) : cancelBeforeInterval ? (
                t("tiers.timing.cancelBeforeInterval")
              ) : checkoutStartsNow && changeKind !== "interval" ? (
                <NowTerms
                  price={checkoutPrice}
                  credits={tier.creditsLabel}
                  locale={locale}
                  interval={effectiveInterval}
                  replacesSchedule={Boolean(subscription?.plannedChange)}
                />
              ) : renewalOnly ? (
                t(
                  !quoteError
                    ? "tiers.timing.notPossible"
                    : isDowngrade
                      ? "tiers.timing.downgradeHeading"
                      : "tiers.timing.heading",
                )
              ) : viaCheckout ? (
                t(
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
              ) : changeKind === "upgrade" ? (
                t("tiers.confirm.upgradeBody", {
                  price: tier.priceLabel,
                  credits: tier.creditsLabel,
                })
              ) : changeKind === "downgrade" ? (
                t("tiers.confirm.downgradeBody", {
                  date: renewalDate,
                  price: tier.priceLabel,
                  credits: tier.creditsLabel,
                })
              ) : (
                t("tiers.confirm.intervalBody", {
                  plan: planName,
                  price: priceLabel,
                  period: periodLabel,
                  credits: tier.creditsLabel,
                })
              )}
            </DialogDescription>
          </DialogHeader>
          {plannedQuote && (
            <PlanTimingOptions
              change={plannedQuote}
              credits={tier.creditsLabel}
              locale={locale}
              interval={effectiveInterval}
              replacesSchedule={Boolean(subscription?.plannedChange)}
              nowPrice={checkoutPrice}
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
          {renewalOnly && quoteError && !quoteChange.isPending && (
            <PageError message={quoteError} />
          )}
          <DialogFooter className="gap-2 sm:space-x-0">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={(): void => setConfirmOpen(false)}
            >
              {t(
                plannedQuote || renewalOnly
                  ? "tiers.timing.keepCurrent"
                  : "tiers.confirm.cancel",
              )}
            </Button>
            {renewalOnly &&
              !plannedQuote &&
              !quoteChange.isPending &&
              (quoteError ? (
                <Button
                  type="button"
                  data-testid="plan-quote-again"
                  onClick={(): void => {
                    void openConfirmation(tier, effectiveInterval);
                  }}
                >
                  {pageT("tryAgain")}
                </Button>
              ) : (
                // The way that works: end this plan, then pick the other one.
                <Button asChild>
                  <Link href={`/${locale}/subscription/overview`}>
                    {accountT("cancel")}
                  </Link>
                </Button>
              ))}
            {!plannedQuote && !renewalOnly && !cancelBeforeInterval && (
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
        <Span className="text-lg font-semibold text-foreground">{name}</Span>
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
        <Span className="text-[15px] text-muted-foreground">{periodLabel}</Span>
      </Span>
      <Span className="flex flex-col border-t border-border/60 pt-2.5">
        <Span className="text-base font-semibold tabular-nums">
          {tier.creditsLabel}
        </Span>
        <Span className="text-[15px] text-muted-foreground">{creditsUnit}</Span>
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
  /** Why this plan can't change here, as a text key; null = it can. */
  blocked: ReturnType<typeof changeBlockedReason>;
  state: PlanOfferState;
  changeKind: TierChangeKind | null;
  planName: string;
  /** Says what the change costs; left out for the short standard text. */
  label?: string;
  /** On the credits pages the row says "your plan", not the button. */
  plain?: boolean;
  offerPath: string;
  startPending: boolean;
  cardPaymentsBlocked: boolean;
  cryptoAvailable: boolean;
  onStart: () => void;
  /** Set when the current plan was paid once and ends soon. */
  payAgain: { date: string; onSelect: () => void } | null;
  onChange: () => void;
}

/** The one button under the picker, per viewer state. */
function PlanAction({
  locale,
  state,
  blocked,
  changeKind,
  planName,
  label: givenLabel,
  plain = false,
  offerPath,
  startPending,
  cardPaymentsBlocked,
  cryptoAvailable,
  onStart,
  payAgain,
  onChange,
}: PlanActionProps): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: pageT } = plansPageTranslation.scopedT(locale);
  const buttonClass = plain
    ? "h-auto min-h-12 w-full whitespace-normal px-3 text-[15px] sm:text-base"
    : "h-11 w-full md:w-auto md:min-w-48";

  if (state.mode === "guest") {
    return (
      <Div className="flex flex-col gap-2 md:items-end">
        <Span className="text-[15px] text-muted-foreground">
          {t("tiers.signInHint")}
        </Span>
        <Div className="flex w-full gap-2 md:w-auto">
          <Button variant="outline" asChild className="h-11 flex-1">
            <Link href={authPageHref(locale, "login", offerPath)}>
              {t("buy.login")}
            </Link>
          </Button>
          <Button asChild className="h-11 flex-1">
            <Link href={authPageHref(locale, "signup", offerPath)}>
              {t("buy.signup")}
            </Link>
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
        <Span className="max-w-sm text-[15px] text-muted-foreground md:text-right">
          {t("payOnce.payAgainHint", {
            days: ONE_TIME_PLAN_DAYS,
            date: payAgain.date,
          })}
        </Span>
      </Div>
    );
  }

  if (blocked) {
    if (plain && blocked === "errors.tierChange.oneTime") {
      // The line above has said that it was paid once.
      return <Span className="text-[15px]">{pageT("afterPaidOnce")}</Span>;
    }
    if (
      cardPaymentsBlocked &&
      blocked === "errors.tierChange.cardUnavailable"
    ) {
      // The credits page has said that cards are off, above.
      if (plain) {
        return (
          <Span className="text-[15px]" data-testid="plan-change-blocked">
            {pageT("changeNeedsCard")}
          </Span>
        );
      }
      return (
        <CardPaymentsBlockedNotice
          locale={locale}
          cryptoAvailable={cryptoAvailable}
          className="max-w-sm"
        />
      );
    }
    // Never a dead button: say why, and what works instead.
    if (plain) {
      return (
        <Span className="text-[15px]" data-testid="plan-change-blocked">
          {t(blocked)}
        </Span>
      );
    }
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
    if (plain) {
      return null;
    }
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
      variant={changeKind === "upgrade" || plain ? "default" : "outline"}
      data-testid="plan-change"
      onClick={onChange}
      className={buttonClass}
    >
      {changeKind === "upgrade" && !plain && <ArrowUp className="h-4 w-4" />}
      {givenLabel ?? label}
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
