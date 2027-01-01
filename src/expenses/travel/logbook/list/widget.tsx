"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Summary } from "next-vibe/ui/components/summary";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminReport } from "next-vibe/unified-ui/widgets/containers/admin-form/report";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import type { JSX } from "react";

import { money } from "../../shared/format";
import { FleetVehiclePicker } from "../../vehicles/picker";
import { odometerFindingText } from "../finding";
import type definition from "./definition";

const SHOWN_FINDINGS = 3;

function FindingLines({ lines }: { lines: readonly string[] }): JSX.Element {
  return (
    <Div className="flex flex-col gap-1 text-sm">
      {lines.map((line) => (
        <Div key={line}>{line}</Div>
      ))}
    </Div>
  );
}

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
  const interactive = useWidgetIsInteractive();
  const [companyId, vehicleAssetId, from, to] = useWidgetForm<
    typeof definition.GET
  >().watch(["companyId", "vehicleAssetId", "from", "to"]);
  const number = (value: number, digits: number): string =>
    new Intl.NumberFormat(intlLocale, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value);
  const trips = data?.trips ?? [];
  const findings = (data?.findings ?? []).map((finding) =>
    odometerFindingText(finding, locale),
  );

  const openAdd = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../add/definition");
      push(def.default.POST, { data: { companyId, vehicleAssetId } });
    })();
  };
  const openCar = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../../vehicles/definition");
      push(def.default.POST, {
        data: { companyId, assetId: vehicleAssetId },
      });
    })();
  };

  return (
    <AdminReport
      title={t("logbook.title")}
      description={t("logbook.description")}
      runFor={
        companyId && vehicleAssetId
          ? [companyId, vehicleAssetId, from, to].map(String).join("|")
          : undefined
      }
      submit={null}
      actions={
        interactive ? (
          <>
            <Button type="button" variant="outline" onClick={openCar}>
              {t("vehicle.title")}
            </Button>
            <Button type="button" onClick={openAdd}>
              {t("trip.titleShort")}
            </Button>
          </>
        ) : undefined
      }
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <FleetVehiclePicker companyId={companyId} />
          <DateFieldWidget
            fieldName="from"
            utcCalendarDay
            field={{
              ...c.from,
              label: "logbook.periodFrom",
              placeholder: "trip.chooseDate",
            }}
          />
          <DateFieldWidget
            fieldName="to"
            utcCalendarDay
            field={{
              ...c.to,
              label: "logbook.periodTo",
              placeholder: "trip.chooseDate",
            }}
          />
        </>
      }
    >
      {interactive && !vehicleAssetId ? (
        <EmptyBlock
          title={t("logbook.chooseCar")}
          message={t("vehicle.description")}
          action={{ label: t("vehicle.title"), onClick: openCar }}
        />
      ) : null}
      {data && vehicleAssetId ? (
        <>
          {data.plate === null ? (
            <ResultBanner
              variant="warning"
              title={t("errors.vehicleNotRegistered")}
            >
              {interactive ? (
                <Button type="button" size="sm" onClick={openCar}>
                  {t("vehicle.title")}
                </Button>
              ) : null}
            </ResultBanner>
          ) : null}
          {trips.length === 0 ? null : data.findings.length === 0 ? (
            <ResultBanner variant="success" title={t("logbook.noFindings")} />
          ) : (
            <ResultBanner variant="warning" title={t("logbook.check")}>
              <FindingLines lines={findings.slice(0, SHOWN_FINDINGS)} />
              {findings.length > SHOWN_FINDINGS ? (
                <Details>
                  <Summary className="cursor-pointer text-sm">
                    {t("logbook.showMore", {
                      count: findings.length - SHOWN_FINDINGS,
                    })}
                  </Summary>
                  <FindingLines lines={findings.slice(SHOWN_FINDINGS)} />
                </Details>
              ) : null}
            </ResultBanner>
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
                    label={`${formatDocDate(trip.tripDate, locale)} ${t(trip.purpose)}`}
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
              { id: "odometer", label: t("fields.odometer") },
              { id: "km", label: t("fields.km"), numeric: true },
            ]}
            rows={trips.map((trip) => ({
              id: trip.id,
              cells: {
                date: formatDocDate(trip.tripDate, locale),
                driver: trip.driverName ?? "-",
                route: trip.route,
                purpose: t(trip.purpose),
                odometer: `${number(trip.odometerStart, 0)} → ${number(trip.odometerEnd, 0)}`,
                km: number(trip.km, 0),
              },
            }))}
          />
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
              value={`${number(data.businessKm, 0)} km`}
            />
            <DetailField
              label={t("fields.privateKm")}
              value={`${number(data.privateKm, 0)} km`}
            />
            <DetailField
              label={t("fields.businessShare")}
              value={`${number(data.businessShareBps / 100, 1)} %`}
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
                  : number(data.consumptionPer100KmCenti / 100, 2)
              }
            />
          </DetailGrid>
        </>
      ) : null}
    </AdminReport>
  );
}
