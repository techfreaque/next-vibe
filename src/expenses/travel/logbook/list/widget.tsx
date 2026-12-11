"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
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
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { money } from "../../widget-parts";
import type definition from "./definition";

export function VehicleLogbookWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const { push } = useWidgetNavigation();
  const c = field.children;
  const trips = data?.trips ?? [];

  const openAdd = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../add/definition");
      push(def.default.POST, {});
    })();
  };

  return (
    <AdminForm
      title={t("logbook.title")}
      description={t("logbook.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "logbook.show" }}
        />
      }
      secondaryActions={
        <Button size="sm" variant="outline" onClick={openAdd}>
          {t("trip.titleShort")}
        </Button>
      }
      result={
        data ? (
          <>
            <DetailGrid columns={2}>
              <DetailField
                label={t("fields.vehicleName")}
                value={
                  data.plate
                    ? `${data.vehicleName} (${data.plate})`
                    : data.vehicleName
                }
              />
              <DetailField
                label={t("fields.businessKm")}
                value={String(data.businessKm)}
              />
              <DetailField
                label={t("fields.privateKm")}
                value={String(data.privateKm)}
              />
              <DetailField
                label={t("fields.businessShare")}
                value={`${(data.businessShareBps / 100).toFixed(1)} %`}
              />
              <DetailField
                label={t("fields.fuelCost")}
                value={money(data.fuelCostCents, data.currency, intlLocale)}
              />
              <DetailField
                label={t("fields.consumption")}
                value={
                  data.consumptionPer100KmCenti === null
                    ? "-"
                    : (data.consumptionPer100KmCenti / 100).toFixed(2)
                }
              />
            </DetailGrid>
            {data.plate === null ? (
              <ResultBanner
                variant="warning"
                title={t("errors.vehicleNotRegistered")}
              />
            ) : null}
            {data.findings.length === 0 ? (
              <ResultBanner variant="success" title={t("logbook.noFindings")} />
            ) : (
              data.findings.map((finding) => (
                <ResultBanner
                  key={finding.tripId}
                  variant="warning"
                  title={t(finding.kind)}
                  message={`${finding.previousEnd} → ${finding.odometerStart} (${finding.km} km)`}
                />
              ))
            )}
            <RecordTable
              label={t("fields.trips")}
              empty={{
                title: t("logbook.empty"),
                message: t("trip.description"),
              }}
              compact={
                <DetailGrid columns={1}>
                  {trips.map((trip) => (
                    <DetailField
                      key={trip.id}
                      label={`${trip.tripDate} ${t(trip.purpose)}`}
                      value={`${trip.route} · ${trip.km} km`}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "date", label: t("fields.tripDate") },
                { id: "driver", label: t("fields.driverEmployeeId") },
                { id: "route", label: t("fields.route") },
                { id: "purpose", label: t("fields.tripPurpose") },
                { id: "odometer", label: t("fields.odometerStart") },
                { id: "km", label: t("fields.km"), numeric: true },
              ]}
              rows={trips.map((trip) => ({
                id: trip.id,
                cells: {
                  date: trip.tripDate,
                  driver: trip.driverName ?? "-",
                  route: trip.route,
                  purpose: t(trip.purpose),
                  odometer: `${trip.odometerStart} → ${trip.odometerEnd}`,
                  km: String(trip.km),
                },
              }))}
            />
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("logbook.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <EntityPickerFieldWidget
          fieldName="vehicleAssetId"
          field={c.vehicleAssetId}
        />
        <DateFieldWidget fieldName="from" field={c.from} />
        <DateFieldWidget fieldName="to" field={c.to} />
      </AdminFormSection>
    </AdminForm>
  );
}
