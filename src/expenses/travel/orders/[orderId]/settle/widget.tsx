"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateTimeFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/datetime-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";

import { money } from "../../../shared/format";
import { PerDiemDayTable } from "../../shared/day-table";
import { TravelOrderSummary, useTravelOrder } from "../../shared/order-summary";
import type definition from "./definition";

export function TravelOrderSettleWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const { push } = useWidgetNavigation();
  const c = field.children;
  const form = useWidgetForm<typeof definition.POST>();
  const { order } = useTravelOrder(form.watch("orderId"));
  // Start from what was planned: only what turned out different is changed.
  const filledFor = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!order || filledFor.current === order.id) {
      return;
    }
    filledFor.current = order.id;
    form.setValue("returnAt", new Date(order.returnAt));
    form.setValue("distanceKm", order.distanceKm);
  }, [form, order]);

  const openReport = (reportId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("@/expenses/report/[reportId]/get/definition");
      push(def.default.GET, { urlPathParams: { reportId } });
    })();
  };

  return (
    <AdminForm
      title={t("settle.title")}
      description={t("settle.description")}
      notice={
        <ResultBanner
          variant="warning"
          title={t("draft.title")}
          message={t("draft.notice")}
        />
      }
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "settle.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <>
            <ResultBanner
              variant="success"
              title={t("settle.success")}
              message={`${data.order.orderNumber}: ${t("fields.expenseReport")} ${data.reportNumber}`}
            >
              <Button
                size="sm"
                onClick={() => openReport(data.expenseReportId)}
              >
                {t("settle.openReport")}
              </Button>
            </ResultBanner>
            <DetailGrid columns={2}>
              <DetailField
                label={t("fields.perDiem")}
                value={money(
                  data.order.perDiemCents,
                  data.order.currency,
                  intlLocale,
                )}
              />
              <DetailField
                label={t("fields.mileage")}
                value={money(
                  data.order.mileageCents,
                  data.order.currency,
                  intlLocale,
                )}
              />
              <DetailField
                label={t("fields.advance")}
                value={money(
                  data.order.advanceCents,
                  data.order.currency,
                  intlLocale,
                )}
              />
              <DetailField
                label={t("fields.netDue")}
                value={money(data.netDueCents, data.order.currency, intlLocale)}
              />
            </DetailGrid>
            <PerDiemDayTable
              days={data.days}
              currency={data.order.currency}
              intlLocale={intlLocale}
              labels={{
                title: t("fields.days"),
                day: t("fields.day"),
                hours: t("fields.hours"),
                allowance: t("fields.allowance"),
                mealCut: t("fields.mealCut"),
                amount: t("fields.amount"),
              }}
            />
          </>
        ) : undefined
      }
    >
      {order ? <TravelOrderSummary order={order} /> : null}
      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        <DateTimeFieldWidget
          utcWallClock
          fieldName="returnAt"
          field={c.returnAt}
        />
        <IntFieldWidget
          fieldName="distanceKm"
          field={withValue(c.distanceKm, undefined, null)}
        />
      </Div>
      <AdminFormSection title={t("settle.meals")}>
        <Div className="grid min-w-0 gap-4 @lg:grid-cols-3">
          <IntFieldWidget
            fieldName="breakfasts"
            field={withValue(c.breakfasts, undefined, null)}
          />
          <IntFieldWidget
            fieldName="lunches"
            field={withValue(c.lunches, undefined, null)}
          />
          <IntFieldWidget
            fieldName="dinners"
            field={withValue(c.dinners, undefined, null)}
          />
        </Div>
      </AdminFormSection>
      <AdminFormMore title={t("settle.accounts")}>
        <AccountFieldWidget
          fieldName="perDiemAccountId"
          field={c.perDiemAccountId}
          prefer={["EXPENSE"]}
        />
        <AccountFieldWidget
          fieldName="mileageAccountId"
          field={c.mileageAccountId}
          prefer={["EXPENSE"]}
        />
      </AdminFormMore>
    </AdminForm>
  );
}
