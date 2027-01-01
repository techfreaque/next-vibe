"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useEffectEvent, useState } from "react";

import { scopedTranslation as planTranslation } from "../../payment-plan/i18n";
import { PLAN_BLOCKER_KEYS } from "../../payment-plan/shared/blockers";
import type { PlanRowOut } from "../../payment-plan/shared/endpoint-basics";
import { useOpenBills } from "../../payment-plan/shared/use-open-bills";
import { groupedIban } from "../grouped-iban";
import { RunBillRow } from "./bill-row";
import type definition from "./definition";
import { LeftOutBills } from "./left-out";
import {
  firstPayDay,
  type PaymentDetails,
  runBills,
  runCurrencies,
  runItems,
} from "./run-bills";

/** Puts supplier bills into one payment run: what is due comes ticked. */
export function PaymentBatchCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { canGoBack, pop, push, replace } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const { t: planT } = planTranslation.scopedT(locale);
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;

  const [companyId, payDate, chosenCurrency, selectedBillIds] = form.watch([
    "companyId",
    "requestedExecutionDate",
    "paymentCurrency",
    "selectedBillIds",
  ]);
  const plan = useOpenBills(companyId, interactive && !data?.id);
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const [details, setDetails] = useState<Record<string, PaymentDetails>>({});

  // Bills somebody ticked elsewhere count only for the company they belong to.
  const preselected = plan?.rows.some((bill) =>
    selectedBillIds?.includes(bill.billId),
  )
    ? selectedBillIds
    : undefined;
  const { currencies, preferred } = plan
    ? runCurrencies(plan, preselected)
    : { currencies: [], preferred: "EUR" };
  const currency = chosenCurrency || preferred;
  const firstDay = plan ? firstPayDay(plan, currency, preselected) : undefined;
  useEffect(() => {
    if (interactive && firstDay && !form.getValues("requestedExecutionDate")) {
      form.setValue("requestedExecutionDate", firstDay);
    }
  }, [firstDay, form, interactive]);

  const { due, later, left, chosen } = runBills({
    rows: plan?.rows ?? [],
    currency,
    payDate: payDate ?? "",
    preselected,
    picked,
  });
  // The plan lists bills by day, so the first one with an account is the next.
  const nextReady = later.find((bill) => bill.hasIban);
  const items = runItems(chosen, details);
  const choice = interactive && plan ? JSON.stringify(items) : undefined;
  const applyItems = useEffectEvent(() => form.setValue("items", items));
  useEffect(() => {
    if (choice) {
      applyItems();
    }
  }, [choice]);

  // The check counts for exactly what was checked: then the next click saves
  // the run. After any change its result goes and the check is on again.
  const request = JSON.stringify(
    form.watch([
      "companyId",
      "requestedExecutionDate",
      "items",
      "debtorName",
      "debtorIban",
      "debtorBic",
    ]),
  );
  const [check, setCheck] = useState<{
    result: typeof data;
    request: string;
  }>();
  const hasCheck = Boolean(interactive && data?.dryRunResult);
  if (hasCheck && check?.result !== data) {
    setCheck({ result: data, request });
  }
  const checkIsCurrent = hasCheck && check?.request === request;
  useEffect(() => {
    if (hasCheck) {
      form.setValue("dryRun", !checkIsCurrent);
    }
  }, [checkIsCurrent, form, hasCheck]);

  const openRun = (batchId: string, go: typeof push | typeof replace): void => {
    void import("../[batchId]/get/definition").then(({ default: batch }) =>
      go(batch.GET, { urlPathParams: { batchId } }),
    );
  };
  useOpenSaved(data?.id, (batchId) => openRun(batchId, replace));

  const backButton = canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => pop()}
      className="self-start gap-1.5 -ml-1"
    >
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      {t("create.widget.back")}
    </Button>
  ) : undefined;

  if (data && (!data.dryRunResult || !interactive)) {
    return (
      <WidgetShell layout="page">
        <WidgetHeader
          size="page"
          title={t("create.title")}
          backButton={backButton}
        />
        <ResultBanner
          variant={data.dryRunResult ? "info" : "success"}
          title={
            data.dryRunResult
              ? t("create.widget.dryRunTitle")
              : t("create.success.title")
          }
          message={
            data.dryRunResult
              ? t("create.widget.dryRunMessage", {
                  count: data.itemCount,
                  total: formatMoney(data.controlSum, data.currency, locale),
                })
              : data.idempotentReplay
                ? t("create.widget.idempotentReplay")
                : t("create.success.description")
          }
        >
          <Div className="flex flex-wrap items-center gap-2">
            <Span className="text-sm font-medium">
              {`${data.batchNumber} · ${formatMoney(data.controlSum, data.currency, locale)}`}
            </Span>
            {interactive && data.id && (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  if (data.id) {
                    openRun(data.id, push);
                  }
                }}
              >
                {t("create.widget.viewBatch")}
              </Button>
            )}
          </Div>
        </ResultBanner>
        {data.skipped.length > 0 ? (
          <ResultBanner
            variant="warning"
            title={planT("release.leftOut", { count: data.skipped.length })}
            message={data.skipped
              .map(
                (bill) =>
                  `${bill.supplierName} ${bill.billNumber ?? ""}: ${planT(PLAN_BLOCKER_KEYS[bill.reason])}`,
              )
              .join("; ")}
          />
        ) : null}
      </WidgetShell>
    );
  }

  const rows = (bills: PlanRowOut[]): JSX.Element => (
    <Div className="divide-y rounded-lg border @lg:col-span-2">
      {bills.map((bill) => (
        <RunBillRow
          key={bill.billId}
          bill={bill}
          payDate={payDate ?? ""}
          checked={chosen.includes(bill)}
          details={details[bill.billId]}
          onCheck={(checked) =>
            setPicked({ ...picked, [bill.billId]: checked })
          }
          onDetails={(typed) =>
            setDetails({ ...details, [bill.billId]: typed })
          }
        />
      ))}
    </Div>
  );

  return (
    <AdminForm
      title={t("create.title")}
      description={t("create.description")}
      backButton={backButton}
      selection={
        chosen.length > 0
          ? t("create.widget.summary", {
              count: chosen.length,
              amount: formatMoney(
                chosen.reduce(
                  (cents, bill) =>
                    cents + Math.round(Number(bill.plannedAmount) * 100),
                  0,
                ) / 100,
                currency,
                locale,
              ),
            })
          : undefined
      }
      stickyPrimaryAction
      primaryAction={
        interactive && chosen.length > 0 ? (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "create.widget.submitButton" as const }}
          />
        ) : undefined
      }
    >
      {data && checkIsCurrent && (
        <ResultBanner
          variant="info"
          title={t("create.widget.dryRunTitle")}
          message={t("create.widget.dryRunMessage", {
            count: data.itemCount,
            total: formatMoney(data.controlSum, data.currency, locale),
          })}
        />
      )}
      {plan?.canManage && !plan.payingIban ? (
        <ResultBanner
          variant="warning"
          title={planT("release.noPayingAccount")}
          message={planT("release.noPayingAccountHint")}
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
            {planT("plan.addIban")}
          </Button>
        </ResultBanner>
      ) : null}

      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
        <TextFieldWidget
          fieldName="requestedExecutionDate"
          field={field.children.requestedExecutionDate}
        />
        {currencies.length > 1 ? (
          <CurrencySelectFieldWidget
            emptyIsCompanyCurrency
            fieldName="paymentCurrency"
            field={field.children.paymentCurrency}
          />
        ) : null}
        {plan?.payingIban ? (
          <DetailField
            label={planT("fields.payingAccount")}
            value={groupedIban(plan.payingIban)}
          />
        ) : null}
      </Div>
      {plan && !preselected && firstDay === payDate && payDate > plan.today ? (
        <P className="text-sm">
          {t("create.widget.nextPayable", {
            date: formatDocDate(payDate, locale),
          })}
        </P>
      ) : null}

      {due.length > 0 &&
      chosen.length === 0 &&
      due.every((bill) => !bill.hasIban) ? (
        <ResultBanner
          variant="warning"
          title={t("create.widget.accountsMissing")}
        >
          {nextReady ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                form.setValue("requestedExecutionDate", nextReady.plannedDate)
              }
            >
              {t("create.widget.payNext", {
                date: formatDocDate(nextReady.plannedDate, locale),
              })}
            </Button>
          ) : null}
        </ResultBanner>
      ) : null}

      <SectionGroup title={t("create.widget.billsSection")}>
        <Div className="flex flex-col gap-3">
          {!companyId ? (
            <P className="text-sm text-muted-foreground">
              {t("create.widget.selectCompanyFirst")}
            </P>
          ) : !plan ? (
            interactive ? (
              <LoadingBlock size="sm" />
            ) : null
          ) : due.length > 0 ? (
            rows(due)
          ) : (
            <EmptyBlock
              title={
                plan.rows.length > 0
                  ? planT("release.nothing")
                  : t("create.widget.noOpenBills")
              }
              message={planT("release.nothingHint")}
            />
          )}
          {later.length > 0 ? (
            <AdminFormMore
              title={t("create.widget.plannedLater", { count: later.length })}
              expanded={due.length === 0}
            >
              {rows(later)}
            </AdminFormMore>
          ) : null}
          <LeftOutBills
            bills={left}
            expanded={
              due.length + later.length === 0 ||
              left.some((bill) => preselected?.includes(bill.billId))
            }
          />
        </Div>
      </SectionGroup>

      <AdminFormMore
        title={t("create.widget.moreOptions")}
        expanded={form.formState.isSubmitted}
      >
        <TextFieldWidget
          fieldName="debtorName"
          field={field.children.debtorName}
        />
        <TextFieldWidget
          fieldName="debtorIban"
          field={field.children.debtorIban}
        />
        <TextFieldWidget
          fieldName="debtorBic"
          field={field.children.debtorBic}
        />
        <Div className="flex flex-col gap-4">
          <BooleanFieldWidget
            fieldName="saveAsDraft"
            field={field.children.saveAsDraft}
          />
          <BooleanFieldWidget
            fieldName="dryRun"
            field={field.children.dryRun}
          />
        </Div>
      </AdminFormMore>
    </AdminForm>
  );
}
