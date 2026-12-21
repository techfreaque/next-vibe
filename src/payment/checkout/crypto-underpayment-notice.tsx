"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { Link } from "next-vibe/ui/components/link";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { CREDIT_DECIMAL_PLACES } from "@/credits/precision";

import type { NowPaymentsUnderpayment } from "../providers/nowpayments/payment-record";
import { scopedTranslation } from "./i18n";

export function CryptoUnderpaymentNotice({
  locale,
  underpayments,
  partialReturn,
}: {
  locale: CountryLanguage;
  underpayments: NowPaymentsUnderpayment[];
  partialReturn: boolean;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  if (underpayments.length === 0 && !partialReturn) {
    return null;
  }
  const receivedPartial = underpayments.length > 0;
  const pending = underpayments.some(({ credits }) => credits === undefined);
  const numberFormat = new Intl.NumberFormat(toIntlLocale(locale), {
    maximumFractionDigits: CREDIT_DECIMAL_PLACES,
  });
  return (
    <Alert variant="warning" icon={AlertCircle} className="mx-4 mb-4">
      <AlertTitle>
        {t(
          receivedPartial ? "partialCrypto.title" : "partialCrypto.checkTitle",
        )}
      </AlertTitle>
      <AlertDescription>
        {underpayments.map(
          ({
            paymentId,
            amounts,
            credits,
            fullCredits,
            subscription,
            deferred,
          }) => (
            <P key={paymentId}>
              {t("partialCrypto.reference", { paymentId })}
              {amounts && <> {t("partialCrypto.amounts", amounts)}</>}
              {amounts && <> {t("partialCrypto.shortfall", amounts)}</>}
              {credits !== undefined && (
                <>
                  {" "}
                  {fullCredits === undefined
                    ? t("partialCrypto.credited", {
                        credits: numberFormat.format(credits),
                      })
                    : t(
                        deferred
                          ? "partialCrypto.scheduled"
                          : "partialCrypto.proportional",
                        {
                          credits: numberFormat.format(credits),
                          fullCredits: numberFormat.format(fullCredits),
                        },
                      )}
                </>
              )}
              {subscription && <> {t("partialCrypto.active")}</>}
            </P>
          ),
        )}
        {(pending || !receivedPartial) && (
          <P className="mt-2">
            {t(
              receivedPartial
                ? "partialCrypto.body"
                : "partialCrypto.checkBody",
            )}
          </P>
        )}
        <Link
          href={`/${locale}/user/support`}
          className="font-medium underline underline-offset-4"
        >
          {t(
            underpayments.some(({ fullCredits }) => fullCredits !== undefined)
              ? "partialCrypto.remainderHelp"
              : "partialCrypto.support",
          )}
        </Link>
      </AlertDescription>
    </Alert>
  );
}
