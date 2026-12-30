"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-input";
import { type JSX, useId, useState } from "react";

import { payrollLegLabelKey } from "../enum";
import type { payrollPaymentAmounts } from "../parser";
import { formatCentsDecimal, parseMajorToCents } from "../parser";
import type definition from "./definition";

type PaymentKey = keyof ReturnType<typeof payrollPaymentAmounts>;

export function PayrollPaymentCheck({
  amounts,
  currency,
  canCheck,
  openBank,
}: {
  amounts: ReturnType<typeof payrollPaymentAmounts>;
  currency: string;
  canCheck: boolean;
  openBank?: () => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const id = useId();
  const [checking, setChecking] = useState(false);
  const [paidAmounts, setPaidAmounts] = useState<
    Partial<Record<PaymentKey, number>>
  >({});
  const money = (cents: number): string =>
    formatMoney(formatCentsDecimal(cents), currency, locale);
  const rows = (
    [
      "NET_WAGES_PAYABLE",
      "INCOME_TAX_PAYABLE",
      "SOCIAL_FUND_PAYABLE",
      "HEALTH_FUND_PAYABLE",
      "OTHER_DEDUCTIONS_PAYABLE",
    ] as const
  )
    .filter((key) => amounts[key] > 0)
    .map((key) => {
      const paid = paidAmounts[key];
      const cents = paid === undefined ? null : parseMajorToCents(paid);
      return {
        key,
        label: t(
          key === "NET_WAGES_PAYABLE"
            ? "statement.staffPayment"
            : payrollLegLabelKey(key),
        ),
        due: amounts[key],
        paid,
        valid: paid === undefined || (cents !== null && cents <= amounts[key]),
        open:
          cents !== null && cents <= amounts[key]
            ? amounts[key] - cents
            : undefined,
      };
    });
  const complete =
    rows.length > 0 && rows.every(({ open }) => open !== undefined);

  return (
    <SectionGroup title={t("statement.payments")} className="@3xl:order-2">
      <P className="text-sm text-muted-foreground">
        {t(
          checking
            ? "statement.checkInstructions"
            : "statement.paymentExplanation",
        )}
      </P>
      <Div className="divide-y">
        {rows.map(({ key, label, due, paid, valid, open }) => {
          const fieldId = `${id}-${key}`;
          const errorId = `${fieldId}-error`;
          return (
            <Div key={key} className="flex flex-col gap-2 py-2 text-sm">
              <Div className="flex items-start justify-between gap-3">
                <Span>{label}</Span>
                <Span className="shrink-0 font-medium tabular-nums">
                  {money(due)}
                </Span>
              </Div>
              {checking && (
                <Div className="flex flex-col gap-1">
                  <Label htmlFor={fieldId} className="text-muted-foreground">
                    {t("statement.alreadyPaid", { recipient: label })}
                  </Label>
                  <DecimalInput
                    id={fieldId}
                    value={paid}
                    locale={locale}
                    currency={currency}
                    presentation="money"
                    onChange={(value) =>
                      setPaidAmounts((current) => ({
                        ...current,
                        [key]: value,
                      }))
                    }
                    onClear={() =>
                      setPaidAmounts((current) => ({
                        ...current,
                        [key]: undefined,
                      }))
                    }
                    aria-invalid={!valid}
                    aria-describedby={valid ? undefined : errorId}
                  />
                  {!valid && (
                    <P id={errorId} role="alert" className="text-destructive">
                      {t("statement.paidRange", { amount: money(due) })}
                    </P>
                  )}
                  {open !== undefined && (
                    <P className="text-right font-medium tabular-nums">
                      {t("statement.openAmount", { amount: money(open) })}
                    </P>
                  )}
                </Div>
              )}
            </Div>
          );
        })}
      </Div>
      {complete && (
        <P
          aria-live="polite"
          className="border-t pt-2 text-sm font-semibold tabular-nums"
        >
          {t("statement.openTotal", {
            amount: money(
              rows.reduce((total, row) => total + (row.open ?? 0), 0),
            ),
          })}
        </P>
      )}
      <Div className="flex flex-wrap gap-2">
        {canCheck && rows.length > 0 && !checking && (
          <Button type="button" size="sm" onClick={() => setChecking(true)}>
            {t("statement.checkPayments")}
          </Button>
        )}
        {checking && !complete && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setPaidAmounts((current) =>
                Object.fromEntries(
                  rows.map(({ key }) => [key, current[key] ?? 0]),
                ),
              )
            }
          >
            {t("statement.fillUnpaid")}
          </Button>
        )}
        {openBank && (
          <Button type="button" variant="outline" size="sm" onClick={openBank}>
            {t("statement.viewBank")}
          </Button>
        )}
      </Div>
    </SectionGroup>
  );
}
