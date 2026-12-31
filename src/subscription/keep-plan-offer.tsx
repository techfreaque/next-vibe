"use client";

/** A canceled plan that still runs: when it ends, and one tap to keep it. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EarlyTaps } from "next-vibe/ui/components/early-taps";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { P } from "next-vibe/ui/components/typography";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useViewerDay } from "next-vibe/unified-ui/hooks/viewer-time-zone";
import type { JSX } from "react";
import { useState } from "react";

import { scopedTranslation as productsTranslation } from "@/products/i18n";
import {
  getSubscriptionTiers,
  getTierProductForPlan,
} from "@/products/repository-client";

import { scopedTranslation } from "./create/plans-page/i18n";
import { PageError } from "./create/plans-page/page-error";
import type { SubscriptionGetResponseOutput } from "./definition";
import { formatPlanPrice } from "./planned-change-format";
import updateDefinitions from "./update/definition";
import { refreshAfterTierChange } from "./update/refresh";

interface KeepPlanProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  subscription: SubscriptionGetResponseOutput;
}

/** The plan's name as the page shows it. */
export function planNameOf(
  subscription: Pick<SubscriptionGetResponseOutput, "plan">,
  locale: CountryLanguage,
): string | undefined {
  const product = subscription.plan
    ? getTierProductForPlan(subscription.plan)
    : null;
  const tier = getSubscriptionTiers(locale).find(
    ({ productId }) => productId === product,
  );
  return tier && productsTranslation.scopedT(locale).t(tier.name);
}

/** The button and what it leads to. */
export function KeepPlanButton({
  locale,
  user,
  logger,
  subscription,
  primary = false,
}: KeepPlanProps & {
  /** The page's main button, not one of several. */
  primary?: boolean;
}): JSX.Element | null {
  const viewerDay = useViewerDay(locale);
  const { t } = scopedTranslation.scopedT(locale);
  const keep = useApiMutation(updateDefinitions.PUT, logger, user);
  const [failed, setFailed] = useState(false);
  const plan = planNameOf(subscription, locale);
  const {
    billingInterval,
    plan: planId,
    currentPeriodEnd,
    renewalCharge,
  } = subscription;
  if (!plan || !planId || !billingInterval || !currentPeriodEnd) {
    return null;
  }
  const date = viewerDay(new Date(currentPeriodEnd));
  const onKeep = async (): Promise<void> => {
    setFailed(false);
    const response = await keep.mutateAsync({
      requestData: { plan: planId, billingInterval, changeAction: "keep" },
    });
    if (response.success) {
      await refreshAfterTierChange(logger);
    } else {
      setFailed(true);
    }
  };
  return (
    <EarlyTaps className="flex flex-col items-start gap-2">
      {failed && <PageError message={t("member.keepFailed", { plan })} />}
      <Button
        type="button"
        variant={primary ? "default" : "outline"}
        data-testid="plan-keep"
        disabled={keep.isPending}
        onClick={() => void onKeep()}
        className="h-auto min-h-12 w-full whitespace-normal px-6 text-base sm:w-auto"
      >
        {keep.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        {t("member.keep", { plan })}
      </Button>
      <P className="m-0 text-[15px] text-muted-foreground">
        {renewalCharge
          ? t("member.keepNotePrice", {
              date,
              price: formatPlanPrice(
                renewalCharge.amountMinor / 100,
                renewalCharge.currency,
                locale,
              ),
            })
          : t("member.keepNote", { date })}
      </P>
    </EarlyTaps>
  );
}

/** First thing on the Plans page for someone who canceled. */
export function KeepPlanOffer(props: KeepPlanProps): JSX.Element | null {
  const { locale, subscription } = props;
  const viewerDay = useViewerDay(locale);
  const { t } = scopedTranslation.scopedT(locale);
  const plan = planNameOf(subscription, locale);
  // Keeps the answer on the page once the plan runs on.
  const canceled =
    subscription.canKeep === true || subscription.cancelAtPeriodEnd === true;
  const [offered, setOffered] = useState(canceled);
  // Canceled in another tab while this page was open.
  if (canceled && !offered) {
    setOffered(true);
  }
  if (!plan || !offered || !subscription.currentPeriodEnd) {
    return null;
  }
  const ending = subscription.cancelAtPeriodEnd === true;
  const date = viewerDay(new Date(subscription.currentPeriodEnd));
  return (
    <Div
      data-testid="plan-keep-offer"
      aria-live="polite"
      className="flex flex-col gap-3 pt-3"
    >
      {/* A line, not a second title. */}
      <P className="m-0 text-base font-medium leading-normal sm:text-lg">
        {t(ending ? "member.endsOn" : "member.kept", {
          plan,
          date,
        })}
      </P>
      {subscription.canKeep ? (
        <KeepPlanButton {...props} primary />
      ) : (
        ending && (
          <P className="m-0 text-base leading-normal text-muted-foreground">
            {t("member.cantKeepHere", { plan })}
          </P>
        )
      )}
    </Div>
  );
}
