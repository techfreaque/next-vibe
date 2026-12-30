"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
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
import { CountrySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/country-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import companyDefinition from "@/companies/[companyId]/get/definition";

import { TravelTransport } from "../../enum";
import { money } from "../../shared/format";
import { FleetVehiclePicker } from "../../vehicles/picker";
import { PerDiemDayTable } from "../shared/day-table";
import { TravelDateTime } from "../shared/travel-date-time";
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
  const form = useWidgetForm<typeof definition.POST>();
  const [companyId, transport, destinationCountry] = form.watch([
    "companyId",
    "transport",
    "destinationCountry",
  ]);
  const homeCountry = useApiQuery({
    endpoint: companyDefinition.GET,
    urlPathParams: { companyId: companyId ?? "" },
    options: { enabled: interactive && Boolean(companyId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data?.country;
  const abroad = Boolean(
    homeCountry && destinationCountry && destinationCountry !== homeCountry,
  );
  const companyCar = transport === TravelTransport.COMPANY_VEHICLE;
  const openTrip = (orderId: string): void => {
    void import("../[orderId]/get/definition").then(({ default: def }) =>
      push(def.GET, { urlPathParams: { orderId } }),
    );
  };
  // Most trips stay in the company's own country.
  useEffect(() => {
    if (homeCountry && !form.getValues("destinationCountry")) {
      form.setValue("destinationCountry", homeCountry);
    }
  }, [form, homeCountry]);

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
        <TextFieldWidget fieldName="purpose" field={c.purpose} />
        <TextFieldWidget fieldName="destination" field={c.destination} />
        <CountrySelectFieldWidget
          fieldName="destinationCountry"
          field={{ ...c.destinationCountry, description: undefined }}
        />
        <TravelDateTime fieldName="departAt" field={c.departAt} />
        <TravelDateTime fieldName="returnAt" field={c.returnAt} />
        <SelectFieldWidget fieldName="transport" field={c.transport} />
        {companyCar && interactive ? (
          <Div className="flex flex-col gap-2">
            <FleetVehiclePicker companyId={companyId} />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="self-start"
              onClick={() => {
                void import("../../vehicles/definition").then(
                  ({ default: def }) =>
                    push(def.POST, {
                      data: { companyId },
                      popNavigationOnSuccess: 1,
                    }),
                );
              }}
            >
              {t("vehicle.title")}
            </Button>
          </Div>
        ) : null}
        {!interactive || transport === TravelTransport.PRIVATE_CAR ? (
          <IntFieldWidget
            fieldName="distanceKm"
            field={withValue(c.distanceKm, undefined, null)}
          />
        ) : null}
        {!interactive || abroad ? (
          <NumberFieldWidget
            fieldName="foreignDailyRate"
            presentation="money"
            field={withValue(c.foreignDailyRate, undefined, null)}
          />
        ) : null}
      </Div>
      <AdminFormMore title={t("create.more")}>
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
        <NumberFieldWidget
          fieldName="advance"
          presentation="money"
          field={withValue(c.advance, undefined, null)}
        />
      </AdminFormMore>
    </AdminForm>
  );
}
