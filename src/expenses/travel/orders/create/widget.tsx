"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { TravelTransport } from "../../enum";
import { money } from "../../shared/format";
import { PerDiemDayTable } from "../shared/day-table";
import { TripExtras, TripFields } from "../shared/trip-form";
import type definition from "./definition";

export function TravelOrderCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const c = field.children;
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const companyId = useWidgetForm<typeof definition.POST>().watch("companyId");
  const openTrip = (orderId: string): void => {
    void import("../[orderId]/get/definition").then(({ default: def }) =>
      push(def.GET, { urlPathParams: { orderId } }),
    );
  };
  return (
    <AdminForm
      title={t("create.title")}
      description={t("create.description")}
      notice={
        <ResultBanner
          variant="warning"
          title={t("draft.title")}
          message={t("draft.notice")}
        />
      }
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "create.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <>
            <ResultBanner
              variant="success"
              title={`${data.order.orderNumber}: ${t(data.order.status)}`}
              message={
                data.order.transport === TravelTransport.COMPANY_VEHICLE
                  ? t("get.companyCarHelp")
                  : undefined
              }
            >
              {interactive && (
                <Button type="button" onClick={() => openTrip(data.order.id)}>
                  {t("get.openTrip")}
                </Button>
              )}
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
                label={t("fields.legalBasis")}
                value={data.legalBasis}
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
      <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2">
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <EntityPickerFieldWidget fieldName="employeeId" field={c.employeeId} />
        <TripFields fields={c} companyId={companyId} />
      </Div>
      <TripExtras fields={c} />
    </AdminForm>
  );
}
