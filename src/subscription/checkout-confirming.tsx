"use client";

/**
 * Return from a card checkout whose payment our risk review holds for a few
 * seconds (Whop "in review" authorization). Shows a calm "confirming" state
 * and polls the subscription read every 2 s while mounted; the parent swaps
 * it out once `unpaidCheckout` is no longer confirming. After 2 min it stops
 * polling and says we will email the result.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Div } from "next-vibe/ui/components/div";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Span } from "next-vibe/ui/components/span";
import { addDocumentListener, getVisibilityState } from "next-vibe/ui/lib/dom";
import type { JSX } from "react";
import { useEffect, useState } from "react";

import { scopedTranslation as checkoutScopedTranslation } from "@/payment/checkout/i18n";

import { useSubscription } from "./hooks";

/** Poll cadence while a held payment is being confirmed. */
export const CONFIRMING_POLL_MS = 2_000;
/** Stop polling after this; the result then arrives by email. */
export const CONFIRMING_MAX_MS = 2 * 60 * 1_000;

export interface CheckoutConfirmingProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
}

/** The waiting state itself; polls while mounted (capped). */
export function CheckoutConfirming({
  locale,
  user,
  logger,
}: CheckoutConfirmingProps): JSX.Element {
  const { t } = checkoutScopedTranslation.scopedT(locale);
  const subscription = useSubscription(logger, user);
  const refetch = subscription.read?.refetch;
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (!refetch) {
      return undefined;
    }
    const startedAt = Date.now();
    const state = { cancelled: false, pollCount: 0, finalizing: false };

    const triggerRefetch = (): Promise<void> => {
      state.pollCount += 1;
      return Promise.resolve(refetch()).then(
        () => undefined,
        () => undefined,
      );
    };

    const finalizeTimeout = async (): Promise<void> => {
      if (state.finalizing || state.cancelled) {
        return;
      }
      state.finalizing = true;
      clearInterval(interval);
      // Run one final read before giving up: if the tab was hidden during
      // 3DS / bank verification (prod xjN6w617CU68BHhB), timers were throttled
      // and the payment may already have cleared.
      await triggerRefetch();
      if (state.cancelled) {
        return;
      }
      setTimedOut(true);
      logger.warn("Held card payment still unconfirmed after polling", {
        component: "CheckoutConfirming",
        operation: "confirmPoll",
        maxMs: CONFIRMING_MAX_MS,
        pollCount: state.pollCount,
        elapsedMs: Date.now() - startedAt,
      });
    };

    const interval = setInterval(() => {
      if (Date.now() - startedAt >= CONFIRMING_MAX_MS) {
        void finalizeTimeout();
        return;
      }
      if (getVisibilityState() === "visible") {
        void triggerRefetch();
      }
    }, CONFIRMING_POLL_MS);

    const removeVisibilityListener = addDocumentListener(
      "visibilitychange",
      () => {
        if (
          state.cancelled ||
          state.finalizing ||
          getVisibilityState() !== "visible"
        ) {
          return;
        }
        if (Date.now() - startedAt >= CONFIRMING_MAX_MS) {
          void finalizeTimeout();
          return;
        }
        void triggerRefetch();
      },
    );

    return (): void => {
      state.cancelled = true;
      clearInterval(interval);
      removeVisibilityListener();
    };
  }, [refetch, logger]);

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
