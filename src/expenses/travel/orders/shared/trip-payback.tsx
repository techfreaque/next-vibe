"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX, ReactNode } from "react";

import { scopedTranslation } from "../../i18n";
import { money } from "../../shared/format";
import type { TripPayback } from "./price";

/** One part of the sum: what it is, how it came about, and the amount. */
function Part({
  title,
  detail,
  warning,
  amount,
  muted = false,
  onOpen,
}: {
  title: string;
  detail?: string;
  /** What is still missing. */
  warning?: string;
  amount: string;
  muted?: boolean;
  onOpen?: () => void;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 items-start justify-between gap-4 py-2 text-sm">
      <Div className="flex min-w-0 flex-col gap-0.5">
        {onOpen ? (
          <Button
            type="button"
            variant="link"
            className="h-auto justify-start p-0 text-left whitespace-normal wrap-anywhere"
            onClick={onOpen}
          >
            {title}
          </Button>
        ) : (
          <Span className="wrap-anywhere">{title}</Span>
        )}
        {detail ? (
          <Span className="text-xs text-muted-foreground">{detail}</Span>
        ) : null}
        {warning ? (
          <Span className="text-xs text-warning">{warning}</Span>
        ) : null}
      </Div>
      <Span
        className={cn(
          "shrink-0 tabular-nums",
          muted && "text-muted-foreground",
        )}
      >
        {amount}
      </Span>
    </Div>
  );
}

/**
 * The answer first: what the traveller gets back. Below it every part it is
 * made of, so that the sum can be checked line by line.
 */
export function TripPaybackView({
  payback,
  currency,
  person,
  cancelled = false,
  companyCar,
  onOpenReceipts,
  children,
}: {
  payback: TripPayback;
  currency: string;
  /** "you" for the own trip, a name for somebody else's, nothing if unknown. */
  person?: { you: true } | { name: string };
  /** A rejected or withdrawn trip pays nothing. */
  cancelled?: boolean;
  companyCar: boolean;
  onOpenReceipts?: () => void;
  /** What can be added to the sum, e.g. a receipt. */
  children?: ReactNode;
}): JSX.Element {
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const { t } = scopedTranslation.scopedT(locale);
  const amount = (cents: number): string => money(cents, currency, intlLocale);
  const day = (iso: string): string =>
    new Intl.DateTimeFormat(intlLocale, {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }).format(new Date(iso));
  const number = new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: 1,
  });

  const { dueCents } = payback;
  const due = amount(Math.abs(dueCents));
  const headline = cancelled
    ? t("payback.cancelled")
    : dueCents < 0
      ? t("payback.giveBack", { amount: due })
      : dueCents === 0
        ? t("payback.nothing")
        : person && "you" in person
          ? t("payback.you", { amount: due })
          : person
            ? t("payback.person", { name: person.name, amount: due })
            : t("payback.someone", { amount: due });

  return (
    <Div className="flex min-w-0 flex-col gap-2">
      <Div className="text-xl leading-snug font-semibold wrap-anywhere @lg:text-2xl">
        {headline}
      </Div>
      <Div className="flex min-w-0 flex-col divide-y rounded-lg border px-4">
        {payback.days.length > 0
          ? payback.days.map((part) => (
              <Part
                key={part.day}
                title={t("payback.day", { day: day(part.day) })}
                detail={[
                  t("payback.hours", { hours: number.format(part.hours) }),
                  part.allowanceCents === 0
                    ? t("payback.tooShort")
                    : part.mealCutCents > 0
                      ? t("payback.mealCut", {
                          allowance: amount(part.allowanceCents),
                          cut: amount(part.mealCutCents),
                        })
                      : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
                amount={amount(part.amountCents)}
              />
            ))
          : payback.perDiemCents > 0 && (
              <Part
                title={t("fields.perDiem")}
                amount={amount(payback.perDiemCents)}
              />
            )}
        {payback.mileageCents > 0 ? (
          <Part
            title={t("fields.mileage")}
            detail={t("payback.perKm", {
              km: number.format(payback.distanceKm),
              rate: amount(
                Math.round(payback.mileageCents / payback.distanceKm),
              ),
            })}
            amount={amount(payback.mileageCents)}
          />
        ) : null}
        {payback.receipts.map((receipt) => (
          <Part
            key={receipt.id}
            title={receipt.description}
            detail={[
              t("payback.receiptOf", { day: day(receipt.expenseDate) }),
              receipt.companyPaid ? t("payback.companyPaid") : "",
            ]
              .filter(Boolean)
              .join(" · ")}
            warning={
              payback.receiptFiles === 0 ? t("payback.noFile") : undefined
            }
            amount={amount(receipt.amountCents)}
            muted={receipt.companyPaid}
            onOpen={onOpenReceipts}
          />
        ))}
        {payback.receiptFiles > 0 &&
        payback.receiptFiles < payback.receipts.length ? (
          <Div className="py-2 text-xs text-warning">
            {t("payback.fewerFiles", {
              receipts: number.format(payback.receipts.length),
              files: number.format(payback.receiptFiles),
            })}
          </Div>
        ) : null}
        {companyCar ? (
          <Div className="py-2 text-xs text-muted-foreground">
            {t("get.companyCarHelp")}
          </Div>
        ) : null}
        {children ? <Div className="py-3">{children}</Div> : null}
        {payback.advanceCents > 0 ? (
          <Part
            title={t("payback.advance")}
            amount={amount(-payback.advanceCents)}
          />
        ) : null}
        <Div className="flex items-baseline justify-between gap-4 py-2.5 text-sm font-semibold">
          <Span>{t(dueCents < 0 ? "payback.owed" : "payback.sum")}</Span>
          <Span className="shrink-0 tabular-nums">{due}</Span>
        </Div>
      </Div>
    </Div>
  );
}
