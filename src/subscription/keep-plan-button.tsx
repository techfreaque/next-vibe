"use client";

/**
 * One tap that takes back the cancellation of a plan that still runs. Show it
 * only when the subscription says `canKeep`.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatSimpleDate } from "next-vibe/core/i18n/core/localization-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import type { JSX } from "react";
import { useState } from "react";

import type { SubscriptionGetResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";
import { formatRenewalCharge } from "./planned-change-format";
import updateDefinitions from "./update/definition";
import { refreshAfterTierChange } from "./update/refresh";

export function KeepPlanButton({
  locale,
  user,
  logger,
  subscription,
  planName,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  subscription: SubscriptionGetResponseOutput;
  planName: string;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const keep = useApiMutation(updateDefinitions.PUT, logger, user);
  const [failed, setFailed] = useState(false);
  const { billingInterval, plan, currentPeriodEnd, renewalCharge } =
    subscription;
  if (!plan || !billingInterval || !currentPeriodEnd) {
    return null;
  }
  const date = formatSimpleDate(new Date(currentPeriodEnd), locale);
  const onKeep = async (): Promise<void> => {
    setFailed(false);
    const response = await keep.mutateAsync({
      requestData: { plan, billingInterval, changeAction: "keep" },
    });
    if (response.success) {
      // The reloaded plan takes the notice and this button with it.
      await refreshAfterTierChange(logger);
    } else {
      setFailed(true);
    }
  };
  return (
    <Div className="mt-3 flex flex-col items-start gap-2 text-foreground">
      <Button
        type="button"
        data-testid="plan-keep"
        disabled={keep.isPending}
        onClick={() => void onKeep()}
        className="h-auto min-h-11 w-full whitespace-normal sm:w-auto"
      >
        {t("cancellation.keep.button", { plan: planName })}
      </Button>
      <P className="m-0 text-sm" role={failed ? "alert" : undefined}>
        {failed
          ? t("cancellation.keep.failed", { plan: planName })
          : renewalCharge
            ? t("cancellation.keep.notePrice", {
                date,
                price: formatRenewalCharge(renewalCharge, locale),
              })
            : t("cancellation.keep.note", { date })}
      </P>
    </Div>
  );
}
