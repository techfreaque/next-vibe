"use client";

/** The payment provider's own page: card, receipts, invoices. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { assignUrl, getCurrentOrigin } from "next-vibe/ui/lib/location";
import type { JSX } from "react";
import { useState } from "react";

import { scopedTranslation as pageTranslation } from "@/_pages/(shop)/subscription/i18n";
import { PaymentProvider } from "@/payment/enum";
import { useCustomerPortal } from "@/payment/portal/hooks";
import { PageError } from "@/subscription/create/plans-page/page-error";
import type { SubscriptionGetResponseOutput } from "@/subscription/definition";

import { scopedTranslation as accountTranslation } from "./i18n";

/** Opens the provider's own page for payment method, invoices and cancelling. */
export function useManageSubscription({
  locale,
  user,
  logger,
  subscription,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  subscription: SubscriptionGetResponseOutput;
}): { manage: () => Promise<void>; note: JSX.Element | null } {
  const { t } = pageTranslation.scopedT(locale);
  const portal = useCustomerPortal(logger, user);
  // Said beside the button, not in a window of the browser.
  const [answer, setAnswer] = useState<{ text: string; failed: boolean }>();
  const manage = async (): Promise<void> => {
    setAnswer(undefined);
    if (subscription.provider === PaymentProvider.NOWPAYMENTS) {
      setAnswer({
        text: t("subscription.manage.nowpayments.info"),
        failed: false,
      });
      return;
    }

    portal.create.setValue(
      "returnUrl",
      `${getCurrentOrigin()}/${locale}/subscription`,
    );
    await portal.create.submitForm({
      onSuccess: ({ responseData }) => {
        if (responseData.customerPortalUrl) {
          assignUrl(responseData.customerPortalUrl);
        }
      },
      onError: ({ error }) => {
        setAnswer({
          text: error.message ?? t("subscription.manage.portal.error"),
          failed: true,
        });
      },
    });
  };
  return {
    manage,
    note: !answer ? null : answer.failed ? (
      <PageError message={answer.text} />
    ) : (
      <P aria-live="polite" className="m-0 text-[15px] leading-normal">
        {answer.text}
      </P>
    ),
  };
}

/** Card, receipts and invoices, on the payment provider's own page. */
export function ManageBillingButton({
  locale,
  user,
  logger,
  subscription,
  label,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  subscription: SubscriptionGetResponseOutput;
  /** Where the provider's page does something else. */
  label?: string;
}): JSX.Element {
  const { t } = accountTranslation.scopedT(locale);
  const { manage, note } = useManageSubscription({
    locale,
    user,
    logger,
    subscription,
  });
  return (
    <Div className="flex w-full flex-col items-start gap-2 sm:w-auto">
      {note}
      <Button
        type="button"
        variant="outline"
        className="h-auto min-h-11 w-full whitespace-normal px-5 text-base sm:w-auto"
        onClick={manage}
      >
        {label ?? t("invoices")}
      </Button>
    </Div>
  );
}
