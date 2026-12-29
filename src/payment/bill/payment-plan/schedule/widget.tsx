"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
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
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";

import billGet from "../../[billId]/get/definition";
import { PlanDateSource, PlanStatus } from "../enum";
import { useOpenBills } from "../shared/use-open-bills";
import type definition from "./definition";

export function PaymentPlanScheduleWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const [billId, onHold] = form.watch(["billId", "onHold"]);
  const bill = useApiQuery({
    endpoint: billGet.GET,
    urlPathParams: { billId: billId ?? "" },
    options: { enabled: interactive && Boolean(billId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data;
  const c = field.children;
  const row = data?.row;
  const plan = useOpenBills(bill?.companyId, !row);
  const planned = plan?.rows.find((entry) => entry.billId === billId);
  // Starts from what is set. An automatic day stays out of the date field:
  // sending it back would turn it into one set by hand.
  const startedFor = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!planned || startedFor.current === planned.billId) {
      return;
    }
    startedFor.current = planned.billId;
    form.setValue("onHold", planned.status === PlanStatus.HELD);
    form.setValue("holdReason", planned.holdReason ?? undefined);
    form.setValue("note", planned.note ?? undefined);
    if (planned.manualAmount) {
      form.setValue("amount", Number(planned.plannedAmount));
    }
    if (
      planned.dateSource === PlanDateSource.MANUAL &&
      plan &&
      planned.plannedDate >= plan.today
    ) {
      form.setValue("plannedDate", planned.plannedDate);
    }
  }, [form, plan, planned]);
  const changed =
    planned?.manualAmount === true ||
    planned?.dateSource === PlanDateSource.MANUAL ||
    planned?.status === PlanStatus.HELD;
  const openSupplier = (partnerId: string): void => {
    void import("@/contacts/partner/[partnerId]/update/definition").then(
      ({ default: supplier }) =>
        push(supplier.PATCH, {
          urlPathParams: { partnerId },
          popNavigationOnSuccess: 1,
        }),
    );
  };

  return (
    <AdminForm
      title={t("schedule.title")}
      about={bill?.supplierName}
      description={t("schedule.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "schedule.submit" }}
        />
      }
      saved={row !== undefined}
      result={
        row ? (
          <ResultBanner
            variant="success"
            title={`${t("schedule.success")}: ${row.supplierName} ${row.billNumber ?? ""}`}
            message={`${formatDocDate(row.plannedDate, locale)} · ${formatMoney(row.plannedAmount, row.currency, locale)} · ${t(row.status)}`}
          />
        ) : undefined
      }
    >
      {bill ? (
        <DetailGrid columns={2}>
          <DetailField label={t("fields.billNumber")} value={bill.billNumber} />
          <DetailField
            label={t("fields.dueDate")}
            value={bill.dueDate ? formatDocDate(bill.dueDate, locale) : "-"}
          />
          <DetailField
            label={t("fields.open")}
            value={
              bill.openAmount === null
                ? "-"
                : formatMoney(bill.openAmount, bill.currency, locale)
            }
          />
          {planned ? (
            <DetailField
              label={t("fields.plannedDate")}
              value={`${formatDocDate(planned.plannedDate, locale)} (${t(planned.dateSource)})`}
            />
          ) : null}
        </DetailGrid>
      ) : null}
      {planned?.vendorId && !planned.hasIban && !row ? (
        <ResultBanner
          variant="warning"
          title={t("schedule.noIban")}
          message={t("schedule.noIbanHint")}
        >
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={(): void => openSupplier(planned.vendorId ?? "")}
          >
            {t("plan.addIban")}
          </Button>
        </ResultBanner>
      ) : null}
      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        <TextFieldWidget fieldName="plannedDate" field={c.plannedDate} />
        <NumberFieldWidget
          fieldName="amount"
          presentation="money"
          field={c.amount}
        />
      </Div>
      <BooleanFieldWidget fieldName="onHold" field={c.onHold} />
      {!interactive || onHold ? (
        <TextFieldWidget fieldName="holdReason" field={c.holdReason} />
      ) : null}
      <TextareaFieldWidget fieldName="note" field={c.note} />
      {interactive && !changed ? null : (
        <AdminFormMore title={t("fields.reset")}>
          <BooleanFieldWidget fieldName="reset" field={c.reset} />
        </AdminFormMore>
      )}
    </AdminForm>
  );
}
