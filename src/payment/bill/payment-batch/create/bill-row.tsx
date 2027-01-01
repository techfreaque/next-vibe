"use client";

import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useState } from "react";

import { scopedTranslation as planTranslation } from "../../payment-plan/i18n";
import type { PlanRowOut } from "../../payment-plan/shared/endpoint-basics";
import { groupedIban } from "../grouped-iban";
import type definition from "./definition";

/** One bill to tick: who, how much, when and to which account. */
export function RunBillRow({
  bill,
  payDate,
  checked,
  purpose,
  onCheck,
  onPurpose,
}: {
  bill: PlanRowOut;
  payDate: string;
  checked: boolean;
  purpose: string | undefined;
  onCheck: (checked: boolean) => void;
  onPurpose: (purpose: string) => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const { t: planT } = planTranslation.scopedT(locale);
  const [open, setOpen] = useState(false);
  const id = `pay-${bill.billId}`;

  return (
    <Div className="flex flex-col gap-1 py-3">
      <Label
        htmlFor={id}
        className="flex min-h-7 cursor-pointer items-start gap-3 font-normal"
      >
        <Checkbox
          id={id}
          className="mt-0.5"
          checked={checked}
          onCheckedChange={onCheck}
        />
        <Span className="min-w-0 flex-1">
          <Span className="block break-words">
            {[bill.supplierName, bill.billNumber].filter(Boolean).join(", ")}
          </Span>
          <Span className="block text-xs text-muted-foreground">
            {[
              planT(
                checked && bill.plannedDate > payDate
                  ? "release.paidEarly"
                  : "release.plannedFor",
                { date: formatDocDate(bill.plannedDate, locale) },
              ),
              bill.dueDate ? null : t("create.widget.noDueDate"),
            ]
              .filter(Boolean)
              .join(" · ")}
          </Span>
          {bill.iban ? (
            <Span className="block text-xs text-muted-foreground tabular-nums">
              {groupedIban(bill.iban)}
            </Span>
          ) : null}
        </Span>
        <Span className="shrink-0 tabular-nums">
          {formatMoney(bill.plannedAmount, bill.currency, locale)}
        </Span>
      </Label>
      {checked ? (
        <Div className="flex flex-col gap-1 pl-7">
          {open || purpose ? (
            <>
              <Label htmlFor={`${id}-purpose`} className="text-xs">
                {t("create.widget.remittanceInfo")}
              </Label>
              <Input
                id={`${id}-purpose`}
                value={purpose ?? ""}
                placeholder={bill.billNumber ?? undefined}
                onChange={(event) => onPurpose(event.target.value)}
              />
            </>
          ) : (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="h-auto self-start p-0 text-xs"
              onClick={() => setOpen(true)}
            >
              {t("create.widget.purpose")}
            </Button>
          )}
        </Div>
      ) : null}
    </Div>
  );
}
