"use client";

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { prices } from "../../offer";
import type { CloudCheckResponse } from "../check/definition";
import { useCloudTranslation } from "./widget-parts";

function Line({
  label,
  note,
  value,
  strong = false,
}: {
  label: string;
  note?: string;
  value: string;
  strong?: boolean;
}): JSX.Element {
  return (
    <Div
      className={
        strong
          ? "flex items-baseline justify-between gap-4 border-t pt-3 font-semibold"
          : "flex items-baseline justify-between gap-4 text-sm"
      }
    >
      <Span className="min-w-0">
        {label}
        {note ? <Span className="text-muted-foreground"> ({note})</Span> : null}
      </Span>
      <Span className="shrink-0 tabular-nums">{value}</Span>
    </Div>
  );
}

/** What is due now and what follows, as the first invoice will say it. */
export function CloudOrderSummary({
  check,
}: {
  check: CloudCheckResponse;
}): JSX.Element {
  const t = useCloudTranslation();
  const locale = useWidgetLocale();
  const money = (amount: number): string =>
    formatMoney(amount, check.currency, locale);
  const { taxRate, tax, total } = check;
  return (
    <Div className="flex flex-col gap-3">
      <Line
        label={t("order.setup", { hours: prices.setupHours })}
        note={t("order.once")}
        value={money(check.setup)}
      />
      <Line label={t("order.firstMonth")} value={money(check.monthly)} />
      {taxRate !== null && taxRate > 0 && tax !== null ? (
        <Line
          label={t("order.vat", {
            rate: new Intl.NumberFormat(locale, {
              maximumFractionDigits: 1,
            }).format(taxRate * 100),
          })}
          value={money(tax)}
        />
      ) : null}
      {total === null ? (
        <P className="m-0 text-sm text-muted-foreground">
          {t("order.vatOpen")}
        </P>
      ) : (
        <Line label={t("order.total")} value={money(total)} strong />
      )}
      {check.notice ? (
        <P className="m-0 text-sm text-muted-foreground">{check.notice}</P>
      ) : null}
      <P className="m-0 text-sm text-muted-foreground">
        {t(taxRate === 0 ? "order.later" : "order.laterPlusVat", {
          price: money(check.monthly),
        })}
      </P>
      <P className="m-0 text-sm font-medium">{t("order.starts")}</P>
    </Div>
  );
}
