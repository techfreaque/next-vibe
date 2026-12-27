"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Div } from "next-vibe/ui/components/div";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { scopedTranslation as checkoutScopedTranslation } from "@/payment/checkout/i18n";

import { useSubscription } from "./hooks";
import { useCheckoutRefresh } from "./use-checkout-refresh";

/** Poll cadence while a held payment is being confirmed. */
export const CONFIRMING_POLL_MS = 2_000;
/** When to show the email fallback while continuing to check status. */
const CONFIRMING_SLOW_MS = 2 * 60 * 1_000;

export interface CheckoutConfirmingProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
}

/** Show the current confirmation state until checkout settles. */
export function CheckoutConfirming({
  locale,
  user,
  logger,
}: CheckoutConfirmingProps): JSX.Element {
  const { t } = checkoutScopedTranslation.scopedT(locale);
  const subscription = useSubscription(logger, user);
  const refetch = subscription.read?.refetch;
  const [timedOut, setTimedOut] = useState(false);
  const [startedAt] = useState(Date.now);
  const pollCount = useRef(0);
  const reported = useRef(false);
  const onRefetched = useCallback((): void => {
    pollCount.current += 1;
    if (Date.now() - startedAt >= CONFIRMING_SLOW_MS) {
      setTimedOut(true);
    }
  }, [startedAt]);
  useCheckoutRefresh(refetch, CONFIRMING_POLL_MS, onRefetched);

  useEffect(() => {
    // Report only after a visible read leaves this waiting state mounted.
    if (!timedOut || reported.current) {
      return;
    }
    reported.current = true;
    logger.warn("Held card payment still unconfirmed after polling", {
      component: "CheckoutConfirming",
      operation: "confirmPoll",
      maxMs: CONFIRMING_SLOW_MS,
      pollCount: pollCount.current,
      elapsedMs: Date.now() - startedAt,
    });
  }, [logger, startedAt, timedOut]);

  return (
    <Div
      aria-live="polite"
      data-testid="checkout-confirming"
      data-timed-out={timedOut ? "true" : "false"}
      className="mx-4 mb-4 flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-4 sm:p-5"
    >
      {timedOut ? (
        <Loader2 className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
      ) : (
        <Loader2 className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-primary" />
      )}
      <Div className="flex min-w-0 flex-col gap-1">
        <Span className="text-base font-semibold">
          {t("retry.confirmingTitle")}
        </Span>
        <Span className="text-sm text-muted-foreground">
          {timedOut ? t("retry.confirmingSlow") : t("retry.confirmingBody")}
        </Span>
      </Div>
    </Div>
  );
}
