"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Clock } from "next-vibe/ui/components/icons/Clock";
import { P } from "next-vibe/ui/components/typography";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import type { JSX } from "react";
import { useEffect } from "react";

import { scopedTranslation } from "@/payment/checkout/i18n";
import { PaymentProvider } from "@/payment/enum";
import { navigateToCheckout } from "@/payment/utils/redirect";

import definition from "./create/definition";
import type { SubscriptionGetResponseOutput } from "./definition";
import { useSubscription } from "./hooks";
import { useCheckoutRefresh } from "./use-checkout-refresh";

type UnpaidCheckout = NonNullable<
  SubscriptionGetResponseOutput["unpaidCheckout"]
>;

export function CheckoutProcessing({
  checkout,
  cardAvailable,
  locale,
  user,
  logger,
}: {
  checkout: Pick<UnpaidCheckout, "kind" | "paymentId" | "bankDebit">;
  cardAvailable: boolean;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const refetch = useSubscription(logger, user).read?.refetch;
  useCheckoutRefresh(refetch, 5_000);

  const { create } = useEndpoint(definition, {}, logger, user);
  const response = create?.response;
  useEffect(() => {
    if (response?.success) {
      navigateToCheckout(response.data.checkoutUrl, locale, logger);
    }
  }, [response, locale, logger]);

  return (
    <Alert variant="info" icon={Clock} className="mx-4 mb-4">
      <AlertTitle>{t("processing.title")}</AlertTitle>
      <AlertDescription>
        <P>
          {t(checkout.bankDebit ? "processing.bank" : "processing.delayed")}{" "}
          {t(
            checkout.kind === "subscription"
              ? "processing.plan"
              : "processing.credits",
          )}
        </P>
        {checkout.bankDebit && <P>{t("processing.bankAlreadyPending")}</P>}
        {!checkout.bankDebit && cardAvailable && checkout.paymentId && (
          <>
            <P className="mt-2">{t("processing.switchHelp")}</P>
            <Button
              type="button"
              variant="outline"
              className="mt-2"
              disabled={create?.isSubmitting || response?.success === true}
              onClick={() => {
                create?.form?.setValue("pendingPaymentId", checkout.paymentId);
                create?.form?.setValue("provider", PaymentProvider.WHOP);
                void create?.onSubmit?.();
              }}
            >
              {t("processing.switchCard")}
            </Button>
            {response?.success === false && (
              <Div className="mt-2 text-destructive" role="alert">
                {t("processing.switchError")}
              </Div>
            )}
          </>
        )}
      </AlertDescription>
    </Alert>
  );
}
