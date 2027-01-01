"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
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
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { useSubmitThen } from "next-vibe/unified-ui/hooks/use-submit-then";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { type JSX, useEffect, useEffectEvent, useRef, useState } from "react";

import { nextBankingDay } from "../../../payment-terms/banking-day";
import { scopedTranslation as planTranslation } from "../../payment-plan/i18n";
import type { PlanRowOut } from "../../payment-plan/shared/endpoint-basics";
import { useOpenBills } from "../../payment-plan/shared/use-open-bills";
import runDefinition from "../[batchId]/get/definition";
import { BillRunLink } from "../bill-runs";
import { groupedIban } from "../grouped-iban";
import { PaymentProblems, PaymentWarnings } from "../problem-list";
import { bankPayDay, payDayWarnings, paymentProblemText } from "../problems";
import { RunBillRow } from "./bill-row";
import type definition from "./definition";
import { firstPayDay, runBills, runCurrencies, runItems } from "./run-bills";

type Warnings = NonNullable<
  ReturnType<typeof useWidgetValue<typeof definition.POST>>
>["warnings"];

/** One entry per bill with everything there is to say about it. */
function byBill(
  warnings: Warnings,
  currency: string,
): Parameters<typeof PaymentWarnings>[0]["bills"] {
  return [...Map.groupBy(warnings, ({ billId }) => billId)].flatMap(
    ([billId, found]) =>
      found.slice(0, 1).map(({ supplierName, billNumber }) => ({
        billId,
        supplierName,
        billNumber,
        currency,
        iban: null,
        bic: null,
        batchId: null,
        problems: found.map(({ problem }) => problem),
      })),
  );
}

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

  const [companyId, payDate, chosenCurrency, selectedBillIds, batchId] =
    form.watch([
      "companyId",
      "requestedExecutionDate",
      "paymentCurrency",
      "selectedBillIds",
      "batchId",
    ]);
  const plan = useOpenBills(companyId, interactive && !data?.id, batchId);
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const [purposes, setPurposes] = useState<Record<string, string>>({});
  const run = useApiQuery({
    endpoint: runDefinition.GET,
    urlPathParams: { batchId: batchId ?? "" },
    options: { enabled: interactive && Boolean(batchId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data;
  // A change starts from the run as it is saved.
  const startedFrom = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!run || !plan || startedFrom.current === run.id) {
      return;
    }
    startedFrom.current = run.id;
    form.setValue("expectedRevision", run.revision);
    form.setValue(
      "requestedExecutionDate",
      // The run's page may have sent along the day that solves a warning.
      form.getValues("requestedExecutionDate") ||
        bankPayDay(run.requestedExecutionDate, plan.today),
    );
    form.setValue("paymentCurrency", run.currency);
    form.setValue("debtorName", run.debtorName);
    form.setValue("debtorIban", run.debtorIban);
    form.setValue("debtorBic", run.debtorBic ?? undefined);
    setPurposes(
      Object.fromEntries(
        run.items.flatMap((item) =>
          item.remittanceInfo === item.billNumber
            ? []
            : [[item.billId, item.remittanceInfo]],
        ),
      ),
    );
  }, [form, plan, run]);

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
    if (
      interactive &&
      firstDay &&
      !batchId &&
      !form.getValues("requestedExecutionDate")
    ) {
      form.setValue("requestedExecutionDate", firstDay);
    }
  }, [batchId, firstDay, form, interactive]);

  const ticked = (selectedBillIds ?? []).map((billId) =>
    plan?.rows.find((bill) => bill.billId === billId),
  );
  // Why a ticked bill is missing below: never left for the reader to guess.
  const tickedInRun = ticked.flatMap((bill) => (bill?.batchNumber ? bill : []));
  const tickedUnknown = plan ? ticked.filter((bill) => !bill).length : 0;
  const { due, later, toSolve, otherRun, chosen } = runBills({
    rows: plan?.rows ?? [],
    currency,
    payDate: payDate ?? "",
    preselected,
    inRun: batchId ? (run?.items.map((item) => item.billId) ?? []) : undefined,
    picked,
  });
  const items = runItems(chosen, purposes);
  const choice = interactive && plan ? JSON.stringify(items) : undefined;
  const applyItems = useEffectEvent(() => form.setValue("items", items));
  useEffect(() => {
    if (choice) {
      applyItems();
    }
  }, [choice]);

  // What was checked; any change afterwards takes the answer away.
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
  const [checked, setChecked] = useState<string>();
  const { submitThen, isRunning } = useSubmitThen();
  const send = (how: "check" | "draft" | "approval"): void => {
    setChecked(undefined);
    form.setValue("dryRun", how === "check");
    form.setValue("saveAsDraft", how === "draft");
    void submitThen(() => {
      if (how === "check") {
        setChecked(request);
      }
    });
  };

  const openRun = (id: string, go: typeof push | typeof replace): void => {
    void import("../[batchId]/get/definition").then(({ default: batch }) =>
      go(batch.GET, { urlPathParams: { batchId: id } }),
    );
  };
  useOpenSaved(data?.id, (savedId) =>
    batchId && canGoBack ? pop() : openRun(savedId, replace),
  );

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

  const today = plan?.today ?? data?.requestedExecutionDateResponse;
  const [oddDay] =
    today && payDate
      ? payDayWarnings({ payDay: payDate, today, currency })
      : [];
  const movedFrom =
    run &&
    plan &&
    payDate === plan.today &&
    run.requestedExecutionDate < payDate
      ? t("payDay.moved", {
          day: formatDocDate(run.requestedExecutionDate, locale),
        })
      : undefined;

  const payOn = (day: string | undefined): void => {
    if (day) {
      form.setValue("requestedExecutionDate", day);
    }
  };
  const leftOut = data?.skipped.length ?? 0;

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
            {interactive && data.id ? (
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
            ) : null}
          </Div>
        </ResultBanner>
        <PaymentWarnings
          day={data.dayWarnings}
          bills={byBill(data.warnings, data.currency)}
          companyId={companyId}
          currency={data.currency}
        />
        {data.skipped.length > 0 ? (
          <ResultBanner
            variant="warning"
            title={t("create.widget.solveFirst", {
              count: data.skipped.length,
            })}
            message={data.skipped
              .map(
                (bill) =>
                  `${bill.supplierName} ${bill.billNumber ?? ""}: ${paymentProblemText(bill.problem, data.currency, locale)}`,
              )
              .join(" ")}
          />
        ) : null}
      </WidgetShell>
    );
  }

  const rows = (bills: PlanRowOut[]): JSX.Element => (
    <Div className="divide-y @lg:col-span-2">
      {bills.map((bill) => (
        <RunBillRow
          key={bill.billId}
          bill={bill}
          payDate={payDate ?? ""}
          checked={chosen.includes(bill)}
          purpose={purposes[bill.billId]}
          onCheck={(isPicked) =>
            setPicked({ ...picked, [bill.billId]: isPicked })
          }
          onPurpose={(purpose) =>
            setPurposes({ ...purposes, [bill.billId]: purpose })
          }
        />
      ))}
    </Div>
  );
  const named = (bill: PlanRowOut, below: JSX.Element): JSX.Element => (
    <Div key={bill.billId} className="flex flex-col gap-1 py-3">
      <Div className="flex items-start justify-between gap-3 text-sm">
        <Span className="min-w-0 break-words">
          {[bill.supplierName, bill.billNumber].filter(Boolean).join(", ")}
        </Span>
        <Span className="shrink-0 tabular-nums">
          {formatMoney(bill.plannedAmount, bill.currency, locale)}
        </Span>
      </Div>
      {below}
    </Div>
  );
  const inOtherRun = (bill: PlanRowOut): JSX.Element =>
    named(
      bill,
      bill.batchId && bill.batchNumber ? (
        <BillRunLink
          run={{ batchId: bill.batchId, batchNumber: bill.batchNumber }}
        />
      ) : (
        <></>
      ),
    );
  const payingIban = form.watch("debtorIban") || plan?.payingIban;
  const canSend = interactive && chosen.length > 0;
  const title = t(batchId ? "create.widget.editTitle" : "create.title");

  return (
    <AdminForm
      title={title}
      overrideTitle={Boolean(batchId)}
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
      status={
        data?.dryRunResult && checked === request ? (
          data.dayWarnings.length + data.warnings.length + leftOut > 0 ? (
            <>
              <PaymentWarnings
                day={data.dayWarnings}
                bills={byBill(data.warnings, data.currency)}
                companyId={companyId}
                currency={data.currency}
                note={t("problems.lookAtNote")}
                onPayOn={payOn}
              />
              {leftOut > 0 ? (
                <ResultBanner
                  variant="warning"
                  title={t("problems.leftOut", { count: leftOut })}
                />
              ) : null}
            </>
          ) : (
            <ResultBanner
              variant="success"
              title={t("create.widget.dryRunTitle")}
            />
          )
        ) : null
      }
      stickyPrimaryAction
      primaryAction={
        canSend ? (
          <Button
            type="button"
            disabled={isRunning}
            onClick={() => send("approval")}
          >
            {t("create.widget.submitButton")}
          </Button>
        ) : undefined
      }
      secondaryActions={
        canSend ? (
          <>
            <Button
              type="button"
              variant="outline"
              disabled={isRunning}
              onClick={() => send("draft")}
            >
              {t("create.widget.saveDraft")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={isRunning}
              onClick={() => send("check")}
            >
              {t("create.widget.checkOnly")}
            </Button>
          </>
        ) : undefined
      }
    >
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
        {batchId ? null : (
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
        )}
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
        {payingIban ? (
          <DetailField
            label={planT("fields.payingAccount")}
            value={groupedIban(payingIban)}
          />
        ) : null}
      </Div>
      {plan &&
      !batchId &&
      !preselected &&
      firstDay === payDate &&
      payDate > nextBankingDay(plan.today, currency) ? (
        <P className="text-sm">
          {t("create.widget.nextPayable", {
            date: formatDocDate(payDate, locale),
          })}
        </P>
      ) : null}

      {oddDay ? (
        <PaymentProblems
          bill={{
            billId: "",
            currency,
            iban: null,
            bic: null,
            batchId: null,
            problems: [oddDay],
          }}
          companyId={companyId}
          onPayOn={payOn}
        />
      ) : movedFrom ? (
        <P className="text-sm text-warning">{movedFrom}</P>
      ) : null}

      {tickedInRun.length > 0 ? (
        <Div className="flex flex-col gap-1">
          <P className="text-sm font-medium text-warning">
            {t("create.widget.tickedInRun", { count: tickedInRun.length })}
          </P>
          <Div className="divide-y">{tickedInRun.map(inOtherRun)}</Div>
        </Div>
      ) : null}
      {tickedUnknown > 0 ? (
        <P className="text-sm text-warning">
          {t("create.widget.tickedUnknown", { count: tickedUnknown })}
        </P>
      ) : null}

      <Div className="flex flex-col gap-1">
        <P className="text-base font-semibold">
          {t("create.widget.billsSection")}
        </P>
        {!companyId ? (
          <P className="text-sm text-muted-foreground">
            {t("create.widget.selectCompanyFirst")}
          </P>
        ) : !plan || (batchId && !run) ? (
          interactive ? (
            <LoadingBlock size="sm" />
          ) : null
        ) : due.length > 0 ? (
          rows(due)
        ) : tickedInRun.length > 0 ? (
          <P className="text-sm text-muted-foreground">
            {t("create.widget.tickedNone")}
          </P>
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
      </Div>
      {plan && toSolve.length > 0 ? (
        <AdminFormMore
          title={t("create.widget.solveFirst", { count: toSolve.length })}
          expanded
        >
          <Div className="@lg:col-span-2">
            <P className="text-sm text-muted-foreground">
              {t("create.widget.solveFirstHint")}
            </P>
            <Div className="divide-y">
              {toSolve.map((bill) =>
                named(
                  bill,
                  <PaymentProblems
                    bill={bill}
                    companyId={plan.scopeCompanyId}
                  />,
                ),
              )}
            </Div>
          </Div>
        </AdminFormMore>
      ) : null}
      {later.length > 0 ? (
        <AdminFormMore
          title={t("create.widget.alsoPayable", { count: later.length })}
          expanded={due.length === 0}
        >
          {rows(later)}
        </AdminFormMore>
      ) : null}
      {otherRun.length > tickedInRun.length ? (
        <AdminFormMore
          title={t("create.widget.inRun", {
            count: otherRun.length - tickedInRun.length,
          })}
        >
          <Div className="divide-y @lg:col-span-2">
            {otherRun
              .filter(({ billId }) => !selectedBillIds?.includes(billId))
              .map(inOtherRun)}
          </Div>
        </AdminFormMore>
      ) : null}

      <AdminFormMore title={t("create.widget.moreOptions")}>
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
      </AdminFormMore>
    </AdminForm>
  );
}
