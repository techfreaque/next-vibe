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

import {
  bankLineLabel,
  BankLinePicker,
} from "@/finance/bank/shared/line-picker";

import { payrollLegLabelKey } from "../enum";
import type { payrollPaymentAmounts } from "../parser";
import { formatCentsDecimal, parseMajorToCents } from "../parser";
import type definition from "./definition";

type PaymentKey = keyof ReturnType<typeof payrollPaymentAmounts>;

export function PayrollPaymentCheck({
  amounts,
  currency,
  companyId,
  bookedFrom,
  checking,
  openBank,
  people,
}: {
  amounts: ReturnType<typeof payrollPaymentAmounts>;
  currency: string;
  companyId: string;
  bookedFrom: string;
  checking: boolean;
  openBank?: () => void;
  people: (typeof definition.GET)["types"]["ResponseOutput"]["people"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const fieldPrefix = useId();
  const [searchRecipient, setSearchRecipient] = useState<PaymentKey>();
  const [transfers, setTransfers] = useState<
    Record<string, { recipient: PaymentKey; cents: number; label: string }>
  >({});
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
      const selected = Object.entries(transfers).filter(
        ([, transfer]) => transfer.recipient === key,
      );
      const selectedCents = selected.reduce(
        (total, [, transfer]) => total + transfer.cents,
        0,
      );
      const manualCents = paid === undefined ? 0 : parseMajorToCents(paid);
      const cents = manualCents === null ? null : manualCents + selectedCents;
      const valid = cents !== null && cents <= amounts[key];
      return {
        key,
        label: t(
          key === "NET_WAGES_PAYABLE"
            ? "statement.staffPayment"
            : payrollLegLabelKey(key),
        ),
        due: amounts[key],
        paid,
        selected,
        remainingBeforeManual: amounts[key] - selectedCents,
        valid,
        open:
          valid && (paid !== undefined || selected.length > 0)
            ? amounts[key] - cents
            : undefined,
      };
    });
  const complete =
    rows.length > 0 &&
    rows.every(({ paid, valid }) => paid !== undefined && valid);

  const remaining =
    rows.every(({ valid }) => valid) &&
    rows.some(({ open }) => open !== undefined)
      ? rows.reduce((total, row) => total + (row.open ?? row.due), 0)
      : undefined;

  return (
    <SectionGroup
      title={t("statement.payments")}
      subtitle={money(rows.reduce((total, row) => total + row.due, 0))}
      className="@3xl:order-2"
    >
      <P className="text-sm text-muted-foreground">
        {t(
          checking
            ? "statement.checkInstructions"
            : "statement.paymentExplanation",
        )}
      </P>
      {checking && remaining !== undefined && (
        <P
          aria-live="polite"
          className="border-t pt-2 text-sm font-semibold tabular-nums"
        >
          {t(complete ? "statement.openTotal" : "statement.provisionalTotal", {
            amount: money(remaining),
          })}
        </P>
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
      <Div className="divide-y">
        {rows.map(
          ({
            key,
            label,
            due,
            paid,
            valid,
            open,
            selected,
            remainingBeforeManual,
          }) => {
            const fieldId = `${fieldPrefix}-${key}`;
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
                    {key === "NET_WAGES_PAYABLE" && people.length > 0 && (
                      <SectionGroup
                        title={t("statement.staffAmounts")}
                        className="@3xl:hidden"
                        collapsible
                        defaultOpen={people.length <= 4}
                      >
                        <Div className="flex flex-col gap-2">
                          {people.map((person) => (
                            <Div
                              key={person.employeeRef}
                              className="flex justify-between gap-2"
                            >
                              <Span className="min-w-0 break-words">
                                {person.employeeRef}
                              </Span>
                              <Span className="shrink-0 tabular-nums">
                                {money(person.netPayableCents)}
                              </Span>
                            </Div>
                          ))}
                        </Div>
                      </SectionGroup>
                    )}
                    {selected.map(([transferId, transfer]) => (
                      <Div
                        key={transferId}
                        className="flex items-center justify-between gap-2"
                      >
                        <Span className="min-w-0 break-words">
                          {transfer.label}
                        </Span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setTransfers((current) =>
                              Object.fromEntries(
                                Object.entries(current).filter(
                                  ([id]) => id !== transferId,
                                ),
                              ),
                            )
                          }
                        >
                          {t("statement.removeTransfer")}
                        </Button>
                      </Div>
                    ))}
                    {searchRecipient === key ? (
                      <BankLinePicker
                        companyId={companyId}
                        status="all"
                        searchScope={{
                          bookedFrom,
                          accepts: (line) =>
                            !Object.hasOwn(transfers, line.id) &&
                            line.currency === currency &&
                            Number(line.amount) < 0 &&
                            parseMajorToCents(-Number(line.amount)) !== null,
                        }}
                        onSelect={(id, line) => {
                          const cents = parseMajorToCents(-Number(line.amount));
                          if (cents === null || cents <= 0) {
                            return;
                          }
                          setTransfers((current) => ({
                            ...current,
                            [id]: {
                              recipient: key,
                              cents,
                              label: bankLineLabel(line, locale, false),
                            },
                          }));
                          setSearchRecipient(undefined);
                        }}
                      />
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="self-start"
                        onClick={() => setSearchRecipient(key)}
                      >
                        {t("statement.findTransfer")}
                      </Button>
                    )}
                    <Label htmlFor={fieldId} className="text-muted-foreground">
                      {t(
                        selected.length
                          ? "statement.otherTransfers"
                          : "statement.alreadyPaid",
                        { recipient: label },
                      )}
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
                        {remainingBeforeManual < 0
                          ? t("statement.transfersOverAmount")
                          : t("statement.paidRange", {
                              amount: money(remainingBeforeManual),
                            })}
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
          },
        )}
      </Div>
      <Div className="flex flex-wrap gap-2">
        {openBank && (
          <Button type="button" variant="outline" size="sm" onClick={openBank}>
            {t("statement.viewBank")}
          </Button>
        )}
      </Div>
    </SectionGroup>
  );
}
