/**
 * Crypto in the payment dialogs (plans, credit packs, retry).
 *
 * As a row it opens its own step: the amount that must arrive, the email box
 * and the button to NOWPayments. With `direct` (someone tapped "Pay with
 * crypto") only that step shows. The row is switched off, with the reason,
 * when the amount is below what every coin accepts (same floor as the server
 * guard). With NOWPayments card payments on no coin floor applies.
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
import { Label } from "next-vibe/ui/components/label";
import { type JSX, useId, useState } from "react";

import { cryptoAcceptsAmount } from "./crypto-coins";
import { scopedTranslation } from "./i18n";
import { PaymentMethodRow } from "./payment-method-row";

interface CryptoCheckoutOptionProps {
  locale: CountryLanguage;
  /** US list price of what is being bought (see cryptoAmountUsd). */
  amountUsd: number;
  /** Crypto floor in USD (see cryptoMinimumUsd). */
  minimumUsd: number;
  /** NOWPayments takes cards too: no coin floor. */
  acceptsCards: boolean;
  title: string;
  description: string | null;
  /** Shown when no coin accepts the amount. */
  belowMinimumNotice: string;
  /** Leave the row out: crypto is already chosen. */
  direct?: boolean;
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
  direct = false,
  onSelect,
}: CryptoCheckoutOptionProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const blocked = !acceptsCards && !cryptoAcceptsAmount(minimumUsd, amountUsd);
  const [picked, setPicked] = useState(false);
  const [prefillEmail, setPrefillEmail] = useState(true);
  const prefillId = useId();
  const expanded = direct || picked;

  return (
    <Div data-testid="crypto-checkout-option">
      {!direct && (
        <PaymentMethodRow
          icon={Bitcoin}
          title={title}
          description={
            blocked ? (
              <Div data-testid="crypto-below-minimum">{belowMinimumNotice}</Div>
            ) : (
              description
            )
          }
          disabled={blocked}
          expanded={expanded && !blocked}
          onSelect={() => setPicked(!picked)}
        />
      )}
      {direct && blocked && (
        <Div
          data-testid="crypto-below-minimum"
          className="text-[15px] text-muted-foreground"
        >
          {belowMinimumNotice}
        </Div>
      )}
      {expanded && !blocked && (
        <Div
          className={direct ? "flex flex-col gap-5" : "flex flex-col gap-5 p-4"}
        >
          <Div className="text-[15px] leading-relaxed text-muted-foreground">
            {t("partialCrypto.sendExact")}
          </Div>
          <Div
            className="flex items-start gap-3"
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
              className="cursor-pointer text-[15px] font-normal leading-snug"
            >
              {t("availability.prefillEmail")}
            </Label>
          </Div>
          <Button
            type="button"
            size="lg"
            className="h-auto min-h-12 w-full whitespace-normal text-base"
            onClick={() => onSelect(prefillEmail)}
          >
            {t("availability.continueToPayment")}
          </Button>
        </Div>
      )}
    </Div>
  );
}
