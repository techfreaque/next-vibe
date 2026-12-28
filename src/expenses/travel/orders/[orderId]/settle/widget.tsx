"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateTimeFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/datetime-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";

import { PerDiemDayTable } from "../../../day-table";
import { money } from "../../../widget-parts";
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
      alert={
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
      result={
        data ? (
          <>
            <ResultBanner
              variant="success"
              title={`${data.order.orderNumber}: ${data.reportNumber}`}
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
      <AdminFormSection title={t("settle.titleShort")} columns={2}>
        <DateTimeFieldWidget fieldName="returnAt" field={c.returnAt} />
        <IntFieldWidget
          fieldName="distanceKm"
          field={withValue(c.distanceKm, undefined, null)}
        />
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
      </AdminFormSection>
    </AdminForm>
  );
}
