"use client";

import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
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
import { useSolveBlocker } from "../../payment-plan/shared/use-solve-blocker";
import type definition from "./definition";
import type { PaymentDetails } from "./run-bills";

/** One bill to tick. It asks for bank details only if the supplier has none. */
export function RunBillRow({
  bill,
  payDate,
  checked,
  details,
  onCheck,
  onDetails,
}: {
  bill: PlanRowOut;
  payDate: string;
  checked: boolean;
  details: PaymentDetails | undefined;
  onCheck: (checked: boolean) => void;
  onDetails: (details: PaymentDetails) => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const { t: planT } = planTranslation.scopedT(locale);
  const solveBlocker = useSolveBlocker();
  const [open, setOpen] = useState(false);
  const askAccount = checked && !bill.hasIban;
  const accountDoubt = bill.isOwnAccount
    ? planT("release.ownAccount", { supplier: bill.supplierName })
    : bill.accountSharedWith
      ? planT("release.sharedAccount", { names: bill.accountSharedWith })
      : null;
  const id = `pay-${bill.billId}`;
  const fields = [
    {
      key: "creditorIban",
      label: t("create.widget.creditorIban"),
      placeholder: t(
        bill.hasIban
          ? "create.widget.savedAccount"
          : "create.widget.missingAccount",
      ),
    },
    {
      key: "creditorBic",
      label: t("create.widget.creditorBic"),
      placeholder: bill.hasIban ? t("create.widget.savedAccount") : undefined,
    },
    {
      key: "remittanceInfo",
      label: t("create.widget.remittanceInfo"),
      placeholder: bill.billNumber ?? undefined,
    },
  ] as const;

  return (
    <Div className="flex flex-col gap-2 px-3 py-2">
      <Label
        htmlFor={id}
        className="flex min-h-7 cursor-pointer items-center gap-3 font-normal"
      >
        <Checkbox id={id} checked={checked} onCheckedChange={onCheck} />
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
              bill.hasIban || checked ? null : planT("release.reasons.noIban"),
            ]
              .filter(Boolean)
              .join(" · ")}
          </Span>
        </Span>
        <Span className="shrink-0 tabular-nums">
          {formatMoney(bill.plannedAmount, bill.currency, locale)}
        </Span>
      </Label>
      {accountDoubt ? (
        <ResultBanner variant="warning" title={accountDoubt}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => solveBlocker("noIban", bill)}
          >
            {planT("release.checkAccount")}
          </Button>
        </ResultBanner>
      ) : null}
      {checked ? (
        <Div className="flex flex-col gap-2 pl-7">
          {askAccount ? (
            <Span className="text-sm">
              {t("create.widget.enterAccount", { supplier: bill.supplierName })}
            </Span>
          ) : null}
          {askAccount || open ? (
            <Div className="grid grid-cols-1 gap-2 @lg:grid-cols-3">
              {fields.map(({ key, label, placeholder }) => (
                <Div key={key} className="flex min-w-0 flex-col gap-1">
                  <Label htmlFor={`${id}-${key}`} className="text-xs">
                    {label}
                  </Label>
                  <Input
                    id={`${id}-${key}`}
                    value={details?.[key] ?? ""}
                    placeholder={placeholder}
                    onChange={(event) =>
                      onDetails({ ...details, [key]: event.target.value })
                    }
                  />
                </Div>
              ))}
            </Div>
          ) : null}
          {askAccount ? (
            bill.vendorId ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="self-start"
                onClick={() => solveBlocker("noIban", bill)}
              >
                {planT("plan.addIban")}
              </Button>
            ) : null
          ) : (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="h-auto self-start p-0 text-xs"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {t("create.widget.bankDetails")}
            </Button>
          )}
        </Div>
      ) : null}
    </Div>
  );
}
