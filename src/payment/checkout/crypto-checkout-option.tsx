/**
 * Crypto option of the buy dialogs (plans and credit packs).
 *
 * Selecting this option reveals email prefill before continuing to NOWPayments.
 * Switched off with a notice only when the amount is below what every coin
 * accepts (same floor as the server guard). With NOWPayments card payments on
 * no coin floor applies.
 *
 * The "fill in my email" box (on by default) decides whether the invoice
 * carries the buyer's email for the ChangeNOW payment page; see the privacy
 * policy entry for ChangeNOW.
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { Bitcoin } from "next-vibe/ui/components/icons/Bitcoin";
import { Info } from "next-vibe/ui/components/icons/Info";
import { Label } from "next-vibe/ui/components/label";
import { type JSX, useId, useState } from "react";

import { cryptoAcceptsAmount } from "./crypto-coins";
import { scopedTranslation } from "./i18n";

interface CryptoCheckoutOptionProps {
  locale: CountryLanguage;
  /** US list price of what is being bought (see cryptoAmountUsd). */
  amountUsd: number;
  /** Crypto floor in USD (see cryptoMinimumUsd). */
  minimumUsd: number;
  /** NOWPayments takes cards too: no coin floor. */
  acceptsCards: boolean;
  title: string;
  description: string;
  /** Shown when no coin accepts the amount. */
  belowMinimumNotice: string;
  /** prefillEmail: the buyer kept "fill in my email" ticked. */
  onSelect: (prefillEmail: boolean) => void;
}

export function CryptoCheckoutOption({
  locale,
  amountUsd,
  minimumUsd,
  acceptsCards,
  title,
  description,
  belowMinimumNotice,
  onSelect,
}: CryptoCheckoutOptionProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const blocked = !acceptsCards && !cryptoAcceptsAmount(minimumUsd, amountUsd);
  const [expanded, setExpanded] = useState(false);
  const [prefillEmail, setPrefillEmail] = useState(true);
  const prefillId = useId();

  return (
    <Div className="grid gap-3" data-testid="crypto-checkout-option">
      <Button
        type="button"
        variant="outline"
        className="h-auto p-4 justify-start whitespace-normal"
        aria-expanded={expanded && !blocked}
        onClick={() => setExpanded(!expanded)}
        disabled={blocked}
      >
        <Bitcoin className="h-6 w-6 shrink-0 text-orange-500 mr-3" />
        <Div className="min-w-0 text-left">
          <Div className="font-semibold">{title}</Div>
          <Div className="text-sm text-muted-foreground">{description}</Div>
        </Div>
      </Button>
      {expanded && !blocked && (
        <Div className="grid gap-3">
          <Div className="px-1 text-sm text-muted-foreground">
            {t("partialCrypto.sendExact")}
          </Div>
          <Div
            className="flex items-start gap-2 px-1"
            data-testid="crypto-prefill-email"
          >
            <Checkbox
              id={prefillId}
              checked={prefillEmail}
              onCheckedChange={setPrefillEmail}
              className="mt-0.5"
            />
            <Label
              htmlFor={prefillId}
              className="text-sm font-normal leading-5 text-muted-foreground"
            >
              {t("availability.prefillEmail")}
            </Label>
          </Div>
          <Button type="button" onClick={() => onSelect(prefillEmail)}>
            {t("availability.continueToPayment")}
          </Button>
        </Div>
      )}
      {blocked && (
        <Div
          data-testid="crypto-below-minimum"
          className="flex items-start gap-2 rounded-lg border border-warning/50 bg-warning/15 p-3 text-sm text-warning"
        >
          <Info className="h-4 w-4 mt-0.5 shrink-0" />
          {belowMinimumNotice}
        </Div>
      )}
    </Div>
  );
}
