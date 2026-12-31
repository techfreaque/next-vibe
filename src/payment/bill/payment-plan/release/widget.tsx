"use client";

import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useState } from "react";

import { groupedIban } from "../../payment-batch/grouped-iban";
import { PlanStatus } from "../enum";
import {
  PLAN_BLOCKER_KEYS,
  type PlanBlocker,
  planBlockers,
} from "../shared/blockers";
import type { PlanRowOut } from "../shared/endpoint-basics";
import { useOpenBills } from "../shared/use-open-bills";
import { useSolveBlocker } from "../shared/use-solve-blocker";
import type definition from "./definition";

const SOLVE_KEYS = {
  alreadyPaid: "release.solve.notApproved",
  held: "schedule.title",
  notApproved: "release.solve.notApproved",
  noIban: "plan.addIban",
} as const satisfies Record<PlanBlocker, string>;

const billName = (bill: PlanRowOut): string =>
  [bill.supplierName, bill.billNumber].filter(Boolean).join(", ");

/** Which bills this run can pay, which it leaves out and which are ticked. */
function runBills(
  bills: PlanRowOut[],
  billIds: string[] | null | undefined,
): Record<"payable" | "left" | "chosen", PlanRowOut[]> {
  const payable = bills.filter((bill) => planBlockers(bill).length === 0);
  return {
    payable,
    left: bills.filter((bill) => planBlockers(bill).length > 0),
    chosen: payable.filter((bill) => !billIds || billIds.includes(bill.billId)),
  };
}

/** The bills of the next run, ticked, and below them what stays out and why. */
function RunBills({
  bills,
  payDate,
}: {
  bills: PlanRowOut[];
  payDate: string;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const locale = useWidgetLocale();
  const solveBlocker = useSolveBlocker();
  const chosenIds = form.watch("billIds");
  const { payable, left, chosen } = runBills(bills, chosenIds);
  const toggle = (billId: string, checked: boolean): void => {
    const others = chosen
      .map((bill) => bill.billId)
      .filter((id) => id !== billId);
    form.setValue("billIds", checked ? [...others, billId] : others, {
      shouldDirty: true,
    });
  };

  return (
    <>
      {payable.length > 0 ? (
        <Div className="flex flex-col gap-2">
          <Label>{t("fields.bills")}</Label>
          <Div className="divide-y rounded-lg border">
            {payable.map((bill) => (
              <Label
                key={bill.billId}
                htmlFor={`pay-${bill.billId}`}
                className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2 font-normal"
              >
                <Checkbox
                  id={`pay-${bill.billId}`}
                  checked={chosen.includes(bill)}
                  onCheckedChange={(checked): void =>
                    toggle(bill.billId, checked)
                  }
                />
                <Span className="flex min-w-0 flex-1 flex-col">
                  <Span className="leading-snug wrap-anywhere">
                    {billName(bill)}
                  </Span>
                  <Span className="text-xs text-muted-foreground">
                    {t(
                      bill.plannedDate > payDate
                        ? "release.paidEarly"
                        : "release.plannedFor",
                      { date: formatDocDate(bill.plannedDate, locale) },
                    )}
                  </Span>
                </Span>
                <Span className="tabular-nums">
                  {formatMoney(bill.plannedAmount, bill.currency, locale)}
                </Span>
              </Label>
            ))}
          </Div>
        </Div>
      ) : (
        <EmptyBlock
          title={t("release.nothing")}
          message={t("release.nothingHint")}
        />
      )}
      {left.length > 0 ? (
        <AdminFormMore
          title={t("release.leftOut", { count: left.length })}
          expanded={payable.length === 0}
        >
          <DetailGrid columns={1}>
            {left.map((bill) => (
              <DetailField
                key={bill.billId}
                label={billName(bill)}
                value={
                  <Div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    {planBlockers(bill).map((blocker) => (
                      <Span
                        key={blocker}
                        className="flex flex-wrap items-center gap-x-2"
                      >
                        <Span>{t(PLAN_BLOCKER_KEYS[blocker])}</Span>
                        <Button
                          type="button"
                          variant="link"
                          size="sm"
                          className="min-h-11 p-0 @lg:min-h-0"
                          onClick={(): void => solveBlocker(blocker, bill)}
                        >
                          {t(
                            blocker === "noIban" && !bill.vendorId
                              ? "release.solve.notApproved"
                              : SOLVE_KEYS[blocker],
                          )}
                        </Button>
                      </Span>
                    ))}
                  </Div>
                }
              />
            ))}
          </DetailGrid>
        </AdminFormMore>
      ) : null}
    </>
  );
}

export function PaymentPlanReleaseWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { push, current } = useWidgetNavigation();
  // The bills the plan sent along stay on offer after they are unticked.
  const [offered] = useState<string[] | undefined>(
    () => current?.params.data?.billIds,
  );
  const c = field.children;
  const form = useWidgetForm<typeof definition.POST>();
  const [companyId, payDate, currency, billIds] = form.watch([
    "companyId",
    "payDate",
    "currency",
    "billIds",
  ]);
  const plan = useOpenBills(companyId, !data);
  const today = plan?.today;
  useEffect(() => {
    if (interactive && today && !form.getValues("payDate")) {
      form.setValue("payDate", today);
    }
  }, [form, interactive, today]);
  const runCurrency = currency || plan?.companyCurrency;
  const bills = (plan?.rows ?? []).filter(
    (bill) =>
      bill.status !== PlanStatus.IN_BATCH &&
      bill.currency === runCurrency &&
      (bill.plannedDate <= (payDate ?? "") ||
        offered?.includes(bill.billId) === true),
  );
  const { payable, chosen } = runBills(bills, billIds);
  const canCreate = !interactive || chosen.length > 0;

  const openBatch = (batchId: string): void => {
    void import("../../payment-batch/[batchId]/get/definition").then(
      ({ default: batch }) => push(batch.GET, { urlPathParams: { batchId } }),
    );
  };

  return (
    <AdminForm
      title={t("release.title")}
      description={t("release.description")}
      saved={data !== undefined}
      selection={
        interactive && payDate && payable.length > 0
          ? t("release.summary", {
              count: chosen.length,
              amount: formatMoney(
                chosen.reduce(
                  (sum, bill) =>
                    sum + Math.round(Number(bill.plannedAmount) * 100),
                  0,
                ) / 100,
                runCurrency ?? "EUR",
                locale,
              ),
            })
          : undefined
      }
      primaryAction={
        canCreate ? (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "release.submit" }}
          />
        ) : undefined
      }
      result={
        data ? (
          <Div className="flex flex-col gap-3">
            <ResultBanner
              variant="success"
              title={`${t("release.success")}: ${data.batchNumber}`}
              message={t("release.created", {
                count: data.itemCount,
                amount: formatMoney(data.controlSum, data.currencyOut, locale),
                date: formatDocDate(data.executionDate, locale),
              })}
            >
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={(): void => openBatch(data.batchId)}
              >
                {t("release.openBatch")}
              </Button>
            </ResultBanner>
            {data.skipped.length > 0 ? (
              <ResultBanner
                variant="warning"
                title={t("release.leftOut", { count: data.skipped.length })}
                message={data.skipped
                  .map(
                    (bill) =>
                      `${bill.supplierName} ${bill.billNumber ?? ""}: ${t(PLAN_BLOCKER_KEYS[bill.reason])}`,
                  )
                  .join("; ")}
              />
            ) : null}
          </Div>
        ) : undefined
      }
    >
      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <TextFieldWidget fieldName="payDate" field={c.payDate} />
        <CurrencySelectFieldWidget
          emptyIsCompanyCurrency
          fieldName="currency"
          field={c.currency}
        />
        {plan?.payingIban ? (
          <DetailField
            label={t("fields.payingAccount")}
            value={groupedIban(plan.payingIban)}
          />
        ) : null}
      </Div>
      {plan?.canManage && !plan.payingIban ? (
        <ResultBanner
          variant="warning"
          title={t("release.noPayingAccount")}
          message={t("release.noPayingAccountHint")}
        >
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={(): void => {
              void import("@/payment/company-settings/definition").then(
                ({ default: settings }) =>
                  push(settings.POST, { data: { companyId } }),
              );
            }}
          >
            {t("plan.addIban")}
          </Button>
        </ResultBanner>
      ) : null}
      {interactive && plan && payDate ? (
        <RunBills bills={bills} payDate={payDate} />
      ) : null}
    </AdminForm>
  );
}
