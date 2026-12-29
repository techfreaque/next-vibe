"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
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
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import type { JSX } from "react";
import { useState } from "react";

import { navigateToCheckout } from "@/payment/utils/redirect";
import { scopedTranslation as productsScopedTranslation } from "@/products/i18n";
import {
  getSubscriptionTiers,
  getTierProductForPlan,
} from "@/products/repository-client";

import type { SubscriptionGetResponseOutput } from "../definition";
import { BillingInterval, SubscriptionStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import { planChangeStartsNow } from "../plan-offers";
import {
  estimateCheckoutRenewalDate,
  formatPlannedChange,
} from "../planned-change-format";
import type { PlannedChange } from "../planned-change-schema";
import updateDefinitions from "../update/definition";
import { refreshAfterTierChange } from "../update/refresh";

export function PlanTimingOptions({
  change,
  credits,
  locale,
  nowPrice,
  interval,
  replacesSchedule,
  downgradeFrom,
  periodLabel = "",
  busy,
  onNow,
  onSchedule,
}: {
  change: PlannedChange;
  credits: string;
  locale: CountryLanguage;
  nowPrice: string;
  interval: string;
  replacesSchedule?: boolean;
  downgradeFrom?: string;
  periodLabel?: string;
  busy: boolean;
  onNow?: () => void;
  onSchedule: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { date, price } = formatPlannedChange(change, locale);
  return (
    <Div className="grid gap-2" data-testid="plan-timing-options">
      {onNow && (
        <Div className="flex flex-col gap-2 rounded-lg border p-3">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onNow}
          >
            {t("tiers.timing.now")}
          </Button>
          <P className="m-0 text-sm text-muted-foreground">
            {t("tiers.timing.nowBody", { price: nowPrice, credits })}{" "}
            {t("tiers.timing.nextAfterCheckout", {
              price: nowPrice,
              date: estimateCheckoutRenewalDate(interval, locale),
            })}
            {replacesSchedule && ` ${t("tiers.timing.replacesSchedule")}`}
          </P>
        </Div>
      )}
      <Div className="flex flex-col gap-2 rounded-lg border p-3">
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={onSchedule}
        >
          {t(
            downgradeFrom
              ? "tiers.confirm.downgradeAt"
              : onNow
                ? "tiers.timing.laterUpgrade"
                : "tiers.timing.later",
            { date },
          )}
        </Button>
        <P className="m-0 text-sm text-muted-foreground">
          {downgradeFrom
            ? t("tiers.confirm.downgradeAtBody", {
                price,
                period: periodLabel,
                date,
                credits,
                previousCredits: downgradeFrom,
              })
            : t("tiers.timing.laterBody", { price, date, credits })}
        </P>
      </Div>
    </Div>
  );
}

export function PlanChangeConfirmation({
  message,
}: {
  message: string;
}): JSX.Element {
  return (
    <Div
      aria-live="polite"
      data-testid="plan-change-result"
      className="flex items-start gap-2 rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm"
    >
      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-success" />
      <Span>{message}</Span>
    </Div>
  );
}

function PlannedChangeSummary({
  change,
  name,
  locale,
  busy,
  onNow,
  onCancel,
}: {
  change: PlannedChange;
  name: string;
  locale: CountryLanguage;
  busy: boolean;
  onNow?: () => void;
  onCancel: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div
      data-testid="planned-plan-change"
      className="mt-4 flex flex-col gap-2 rounded-lg border p-4"
    >
      <P className="m-0 text-sm font-medium">
        {t("tiers.timing.planned", {
          plan: name,
          ...formatPlannedChange(change, locale),
        })}
      </P>
      <Div className="flex flex-wrap gap-2">
        {onNow && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={onNow}
          >
            {t("tiers.timing.nowInstead")}
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={onCancel}
        >
          {t("tiers.timing.cancel")}
        </Button>
      </Div>
    </Div>
  );
}

interface PlannedSubscriptionChangeProps {
  subscription: SubscriptionGetResponseOutput;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
}

export function PlannedSubscriptionChange(
  props: PlannedSubscriptionChangeProps,
): JSX.Element | null {
  return props.subscription.plannedChange ? (
    <PlannedChangeControls {...props} />
  ) : null;
}

function PlannedChangeControls({
  subscription,
  locale,
  user,
  logger,
}: PlannedSubscriptionChangeProps): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: productsT } = productsScopedTranslation.scopedT(locale);
  const { billingInterval } = subscription;
  const planChange = useApiMutation(updateDefinitions.PUT, logger, user);
  const [confirmImmediate, setConfirmImmediate] = useState(false);
  const [changeMessage, setChangeMessage] = useState<{
    text: string;
    error: boolean;
  }>();

  if (
    !billingInterval ||
    subscription.status === SubscriptionStatus.CANCELED ||
    subscription.cancelAtPeriodEnd ||
    subscription.cancelAt
  ) {
    return null;
  }
  const tierProduct = subscription.plan
    ? getTierProductForPlan(subscription.plan)
    : null;
  const planned = subscription.plannedChange;
  const plannedTier = planned ? getTierProductForPlan(planned.plan) : undefined;
  const plannedProduct = plannedTier
    ? getSubscriptionTiers(locale).find(
        (entry) => entry.productId === plannedTier,
      )
    : undefined;
  const plannedPrice = plannedProduct
    ? formatMoney(plannedProduct.price, plannedProduct.currency, locale)
    : "";
  const canUpgradeNow =
    Boolean(
      plannedTier &&
      tierProduct &&
      planChangeStartsNow(tierProduct, plannedTier),
    ) && billingInterval === BillingInterval.MONTHLY;
  const changePlan = async (
    changeAction: "cancel" | "nowInstead",
  ): Promise<void> => {
    if (!planned) {
      return;
    }
    setChangeMessage(undefined);
    const response = await planChange.mutateAsync({
      requestData: {
        plan: planned.plan,
        billingInterval,
        changeAction,
        quoteKey: planned.quoteKey,
      },
    });
    if (response.success && response.data.checkoutUrl) {
      navigateToCheckout(response.data.checkoutUrl, locale, logger);
      return;
    }
    setConfirmImmediate(false);
    setChangeMessage({
      text: response.success ? response.data.message : response.message,
      error: !response.success,
    });
    if (response.success) {
      await refreshAfterTierChange(logger);
    }
  };
  return (
    <>
      {planned && plannedProduct && (
        <PlannedChangeSummary
          change={planned}
          name={productsT(plannedProduct.name)}
          locale={locale}
          busy={planChange.isPending}
          onNow={canUpgradeNow ? () => setConfirmImmediate(true) : undefined}
          onCancel={() => {
            void changePlan("cancel");
          }}
        />
      )}
      {plannedProduct && (
        <Dialog open={confirmImmediate} onOpenChange={setConfirmImmediate}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("tiers.timing.nowInstead")}</DialogTitle>
              <DialogDescription>
                {t("tiers.timing.nowBody", {
                  price: plannedPrice,
                  credits: plannedProduct.creditsLabel,
                })}{" "}
                {t("tiers.timing.nextAfterCheckout", {
                  price: plannedPrice,
                  date: estimateCheckoutRenewalDate(billingInterval, locale),
                })}{" "}
                {t("tiers.timing.replacesSchedule")}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirmImmediate(false)}
              >
                {t("tiers.confirm.cancel")}
              </Button>
              <Button
                type="button"
                disabled={planChange.isPending}
                onClick={() => {
                  void changePlan("nowInstead");
                }}
              >
                {t("tiers.confirm.checkoutButton")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      {changeMessage && (
        <P
          className="mt-2 text-sm"
          role={changeMessage.error ? "alert" : "status"}
        >
          {changeMessage.text}
        </P>
      )}
    </>
  );
}
