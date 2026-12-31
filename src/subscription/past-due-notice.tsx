"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { Bitcoin } from "next-vibe/ui/components/icons/Bitcoin";
import { Coins } from "next-vibe/ui/components/icons/Coins";
import { RefreshCw } from "next-vibe/ui/components/icons/RefreshCw";
import { Link } from "next-vibe/ui/components/link";
import { assignUrl } from "next-vibe/ui/lib/location";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useViewerDay } from "next-vibe/unified-ui/hooks/viewer-time-zone";
import { type JSX, useEffect, useState } from "react";

import { CardPaymentsBlockedNotice } from "@/payment/checkout/card-blocked-notice";

import { PAY_WITH_CRYPTO } from "./create/use-land-on-hash";
import { scopedTranslation } from "./i18n";
import { PROVIDER_SWITCH_ANCHOR } from "./provider-switch/anchor";
import { scopedTranslation as switchScopedTranslation } from "./provider-switch/i18n";

interface SubscriptionPastDueNoticeProps {
  locale: CountryLanguage;
  /** Last day the plan stays live while Stripe retries. */
  gracePeriodEndsAt: string | undefined;
  /** Stripe-hosted page of the failed invoice (approve 3DS / e-mandate, or pay with another card). */
  retryPaymentUrl: string | undefined;
  /** ISO country of the card on file (from Stripe, not IP). */
  cardCountry: string | undefined;
  switchAvailable?: boolean;
  /** True when card payments are blocked on the viewer's account. */
  cardPaymentsBlocked?: boolean;
  /** True when crypto-only NOWPayments checkout is available. */
  cryptoAvailable?: boolean;
  /** Fallback when no open invoice page is known: the provider's billing portal. */
  onUpdatePaymentMethod: () => void | Promise<void>;
  /** On the plans page: stands alone and jumps to the offers further down. */
  onPlansPage?: boolean;
  /** On the Plans tab itself: opens the crypto step of the pack below. */
  onPayCrypto?: () => void;
  /** No cards here: what the smallest pack in crypto brings and costs. */
  cryptoPackLabel?: string;
  /** What the first button answered, right above it. */
  note?: JSX.Element | null;
}

function scheduleGraceExpiry(
  end: number,
  refresh: (now: number) => void,
): ReturnType<typeof setTimeout> {
  return setTimeout(() => refresh(Date.now()), Math.max(0, end - Date.now()));
}

/**
 * Gives past-due subscribers the available renewal and top-up options.
 */
export function SubscriptionPastDueNotice({
  locale,
  gracePeriodEndsAt,
  retryPaymentUrl,
  cardCountry,
  switchAvailable,
  cardPaymentsBlocked = false,
  cryptoAvailable = true,
  onUpdatePaymentMethod,
  onPlansPage = false,
  onPayCrypto,
  cryptoPackLabel,
  note,
}: SubscriptionPastDueNoticeProps): JSX.Element {
  const viewerDay = useViewerDay(locale);
  const { t } = scopedTranslation.scopedT(locale);
  const { t: switchT } = switchScopedTranslation.scopedT(locale);
  const [checkedAt, setCheckedAt] = useState(Date.now);
  const graceEnd = gracePeriodEndsAt ? new Date(gracePeriodEndsAt) : null;
  const graceEndMs = graceEnd?.getTime();
  const liveGrace = graceEnd && graceEnd.getTime() > checkedAt;
  // While the move is offered, crypto renews the plan through it. The buy page
  // only sells packs to a plan in its grace period.
  const buyPage = `/${locale}/subscription/buy`;
  const buyAnchor = liveGrace ? "#pack-card" : "#billing-offers";
  // On the Plans page itself the part is there already; from every other page
  // the link has to name the page as well.
  const buyPath = onPayCrypto
    ? buyAnchor
    : `${buyPage}${onPlansPage ? buyAnchor : ""}`;
  const cryptoPath = switchAvailable
    ? `#${PROVIDER_SWITCH_ANCHOR}`
    : onPlansPage && liveGrace && !onPayCrypto
      ? `${buyPage}?${PAY_WITH_CRYPTO}${buyAnchor}`
      : buyPath;

  useEffect(() => {
    if (graceEndMs === undefined || !Number.isFinite(graceEndMs)) {
      return undefined;
    }
    const timer = scheduleGraceExpiry(graceEndMs, setCheckedAt);
    return (): void => clearTimeout(timer);
  }, [graceEndMs]);

  const handleRetry = async (): Promise<void> => {
    if (retryPaymentUrl) {
      assignUrl(retryPaymentUrl);
      return;
    }
    await onUpdatePaymentMethod();
  };

  const buttonClass = cn(
    "h-auto whitespace-normal",
    onPlansPage ? "min-h-11 px-4 py-2 text-[15px]" : "min-h-9",
  );

  // Without cards the renewal can't be paid here, and both ways to a pack are
  // the same purchase: one button that says so.
  const packOnly =
    onPlansPage &&
    Boolean(liveGrace) &&
    cardPaymentsBlocked &&
    cryptoAvailable &&
    !switchAvailable;
  const cryptoLabel =
    packOnly && cryptoPackLabel
      ? cryptoPackLabel
      : t(
          onPlansPage && liveGrace && !switchAvailable
            ? "pastDue.packCrypto"
            : "pastDue.payCrypto",
        );
  const cryptoVariant = packOnly ? "default" : "outline";
  const cryptoIcon = cn("h-4 w-4 mr-2", !packOnly && "text-orange-500");

  // On a phone the buttons come first and the explanation under them.
  const afterButtons = onPlansPage ? "max-sm:order-last" : undefined;

  return (
    <Div
      role={onPlansPage ? "alert" : undefined}
      data-testid="past-due-notice"
      className={cn(
        "border p-4",
        onPlansPage
          ? "rounded-xl border-destructive/40 bg-destructive/10 sm:p-6"
          : "mt-4 rounded-lg border-warning/30 bg-warning/10",
      )}
    >
      <Div className="flex items-start gap-3">
        <AlertCircle
          className={cn(
            "mt-0.5 h-5 w-5 shrink-0",
            // On a phone the text needs the width: the button stays in view.
            onPlansPage ? "hidden text-destructive sm:block" : "text-warning",
          )}
        />
        <Div
          className={cn(
            "flex min-w-0 flex-1 flex-col gap-2",
            onPlansPage ? "text-base" : "text-sm",
          )}
        >
          <Div
            className={cn(
              "font-semibold",
              onPlansPage ? "text-destructive" : "text-warning",
            )}
          >
            {t(switchAvailable ? "pastDue.renewalPaused" : "pastDue.title")}
          </Div>
          {liveGrace && (
            <Div>
              {t(packOnly ? "pastDue.packOnly" : "pastDue.description", {
                date: viewerDay(graceEnd),
              })}
            </Div>
          )}
          {switchAvailable ? (
            <Div className="text-muted-foreground">
              {switchT("widget.pastDue")}
            </Div>
          ) : (
            // With cards turned off the bank is not the reason.
            !cardPaymentsBlocked && (
              <Div className={cn("text-muted-foreground", afterButtons)}>
                {t("pastDue.reason")}
              </Div>
            )
          )}
          {!cardPaymentsBlocked && !switchAvailable && cardCountry === "IN" && (
            <Div className="text-muted-foreground">
              {t("pastDue.indiaMandate")}
            </Div>
          )}
          {cardPaymentsBlocked && (
            <CardPaymentsBlockedNotice
              locale={locale}
              cryptoAvailable={cryptoAvailable}
              // Part of this box, not a box in the box.
              className={
                onPlansPage
                  ? cn(
                      "rounded-none border-0 bg-transparent p-0 text-[15px]",
                      afterButtons,
                    )
                  : undefined
              }
            />
          )}
          {note}
          <Div className="mt-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {cardPaymentsBlocked ? null : switchAvailable ? (
              <Button asChild size="sm" className={buttonClass}>
                <Link href={`#${PROVIDER_SWITCH_ANCHOR}`}>
                  {switchT("widget.cta")}
                </Link>
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleRetry}
                size="sm"
                className={buttonClass}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                {t("pastDue.retry")}
              </Button>
            )}
            {liveGrace &&
              !packOnly &&
              (!cardPaymentsBlocked || cryptoAvailable) && (
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className={buttonClass}
                >
                  <Link href={buyPath}>
                    <Coins className="h-4 w-4 mr-2" />
                    {t("pastDue.buyPack")}
                  </Link>
                </Button>
              )}
            {onPayCrypto && liveGrace && !switchAvailable && cryptoAvailable ? (
              <Button
                type="button"
                variant={cryptoVariant}
                size="sm"
                className={buttonClass}
                onClick={onPayCrypto}
              >
                <Bitcoin className={cryptoIcon} />
                {cryptoLabel}
              </Button>
            ) : (
              (!cardPaymentsBlocked || cryptoAvailable) && (
                <Button
                  asChild
                  variant={cryptoVariant}
                  size="sm"
                  className={buttonClass}
                >
                  <Link href={cryptoPath}>
                    <Bitcoin className={cryptoIcon} />
                    {cryptoLabel}
                  </Link>
                </Button>
              )
            )}
          </Div>
        </Div>
      </Div>
    </Div>
  );
}
