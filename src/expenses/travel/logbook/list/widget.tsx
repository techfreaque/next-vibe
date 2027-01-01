"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Input } from "next-vibe/ui/components/input";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  markJustSaved,
  useJustSaved,
} from "next-vibe/unified-ui/hooks/use-just-saved";
import { RecordCompactRow } from "next-vibe/unified-ui/templates/record/compact-row";
import { AdminReport } from "next-vibe/unified-ui/widgets/containers/admin-form/report";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { type JSX, useEffect, useState } from "react";

import { DocumentTextExportButton } from "@/finance/document-text-export";

import { money } from "../../shared/format";
import { FleetVehiclePicker } from "../../vehicles/picker";
import { logbookCsv } from "../shared/csv";
import { LogbookFindings } from "../shared/findings";
import { useOpenDrive } from "../shared/open-drive";
import type definition from "./definition";

function RouteCell({
  route,
  occasion,
}: {
  route: JSX.Element;
  occasion: string | null;
}): JSX.Element {
  return (
    <Div>
      {route}
      {occasion ? (
        <Div className="text-xs text-muted-foreground">{occasion}</Div>
      ) : null}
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
  const openDrive = useOpenDrive();
  const c = field.children;
  const interactive = useWidgetIsInteractive();
  const form = useWidgetForm<typeof definition.GET>();
  const [companyId, vehicleAssetId, from, to] = form.watch([
    "companyId",
    "vehicleAssetId",
    "from",
    "to",
  ]);
  const [search, setSearch] = useState("");
  const number = (value: number, digits: number): string =>
    new Intl.NumberFormat(intlLocale, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value);
  const vehicles = data?.vehicles ?? [];
  // A company with one car has nothing to choose.
  const onlyCar = vehicles.length === 1 ? vehicles[0]?.id : undefined;
  useEffect(() => {
    if (interactive && onlyCar && !form.getValues("vehicleAssetId")) {
      form.setValue("vehicleAssetId", onlyCar);
    }
  }, [form, interactive, onlyCar]);

  const book = vehicleAssetId ? data : undefined;
  const savedId = useJustSaved();
  const savedIsHidden = Boolean(
    savedId && book && !book.trips.some(({ id }) => id === savedId),
  );
  // A drive just entered is never hidden by the period chosen before.
  useEffect(() => {
    if (savedIsHidden && (from || to)) {
      // As a change by the person: the address drops the period as well.
      form.setValue("from", undefined, { shouldDirty: true });
      form.setValue("to", undefined, { shouldDirty: true });
    }
  }, [form, from, savedIsHidden, to]);
  const wanted = search.trim().toLocaleLowerCase(intlLocale);
  const trips = (book?.trips ?? []).filter((trip) =>
    [
      trip.route,
      trip.occasion,
      trip.driverName,
      formatDocDate(trip.tripDate, locale),
    ].some((text) => text?.toLocaleLowerCase(intlLocale).includes(wanted)),
  );
  const csv = book && book.trips.length > 0 ? logbookCsv(book, locale) : null;

  const openAdd = (): void => {
    markJustSaved(undefined);
    setSearch("");
    void import("../add/definition").then(({ default: def }) =>
      push(def.POST, {
        data: { companyId, vehicleAssetId },
        popNavigationOnSuccess: vehicleAssetId ? 1 : undefined,
      }),
    );
  };
  const openCar = (assetId?: string): void => {
    void import("../../vehicles/definition").then(({ default: def }) =>
      push(def.POST, { data: { companyId, assetId } }),
    );
  };

  return (
    <AdminReport
      title={t("logbook.title")}
      description={t("logbook.description")}
      runFor={
        companyId
          ? [companyId, vehicleAssetId, from, to].map(String).join("|")
          : undefined
      }
      submit={null}
      actions={
        interactive ? (
          <>
            <Button type="button" onClick={openAdd}>
              {t("trip.titleShort")}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => openCar(vehicleAssetId)}
            >
              {vehicleAssetId ? t("vehicle.titleShort") : t("vehicle.title")}
            </Button>
            {csv ? (
              <DocumentTextExportButton
                variant="outline"
                filename={csv.filename}
                content={csv.content}
                mimeType="text/csv;charset=utf-8"
                downloadLabel={t("logbook.downloadCsv")}
                copyLabel={t("logbook.copyCsv")}
                copiedLabel={t("logbook.copiedCsv")}
                copyErrorLabel={t("logbook.copyFailed")}
              />
            ) : null}
          </>
        ) : undefined
      }
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <FleetVehiclePicker companyId={companyId} />
          <Div className="grid min-w-0 grid-cols-2 gap-3 @3xl:col-span-2">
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
          </Div>
        </>
      }
    >
      {interactive && data && !vehicleAssetId ? (
        vehicles.length === 0 ? (
          <EmptyBlock
            title={t("logbook.noVehicles")}
            message={t("vehicle.description")}
            action={{ label: t("vehicle.title"), onClick: () => openCar() }}
          />
        ) : (
          <RecordTable
            label={t("logbook.chooseCar")}
            compact={
              <Div className="rounded-lg border bg-card px-3">
                {vehicles.map((car) => (
                  <RecordCompactRow
                    key={car.id}
                    title={`${car.name} (${car.plate})`}
                    amount={
                      car.lastOdometer === null
                        ? undefined
                        : `${number(car.lastOdometer, 0)} km`
                    }
                    details={t("logbook.driveCount", {
                      count: number(car.tripCount, 0),
                    })}
                    onOpen={() => form.setValue("vehicleAssetId", car.id)}
                  />
                ))}
              </Div>
            }
            columns={[
              { id: "car", label: t("fields.vehicleAssetId") },
              { id: "plate", label: t("fields.plate") },
              { id: "drives", label: t("fields.trips"), numeric: true },
              {
                id: "odometer",
                label: t("logbook.lastReading"),
                numeric: true,
              },
            ]}
            rows={vehicles.map((car) => ({
              id: car.id,
              onOpen: () => form.setValue("vehicleAssetId", car.id),
              cells: {
                car: car.name,
                plate: car.plate,
                drives: number(car.tripCount, 0),
                odometer:
                  car.lastOdometer === null
                    ? t("logbook.noReading")
                    : `${number(car.lastOdometer, 0)} km`,
              },
            }))}
          />
        )
      ) : null}
      {book ? (
        <Div className="flex min-w-0 flex-col gap-4">
          {book.plate === null ? (
            <ResultBanner
              variant="warning"
              title={t("errors.vehicleNotRegistered")}
            >
              {interactive ? (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => openCar(vehicleAssetId)}
                >
                  {t("vehicle.title")}
                </Button>
              ) : null}
            </ResultBanner>
          ) : null}
          {book.trips.length === 0 ? null : book.findings.length === 0 ? (
            <ResultBanner variant="success" title={t("logbook.noFindings")} />
          ) : (
            <LogbookFindings
              findings={book.findings}
              car={{ companyId, vehicleAssetId }}
            />
          )}
          {/* On a phone the drives come first, the figures below them. */}
          <DetailGrid
            columns={3}
            className="order-last grid-cols-2 @lg:order-none"
          >
            <DetailField
              label={t("fields.businessKm")}
              value={`${number(book.businessKm, 0)} km`}
            />
            <DetailField
              label={t("fields.privateKm")}
              value={`${number(book.privateKm, 0)} km`}
            />
            <DetailField
              label={t("fields.businessShare")}
              value={`${number(book.businessShareBps / 100, 1)} %`}
            />
            <DetailField
              label={t("logbook.lastReading")}
              value={
                book.lastOdometer === null
                  ? t("logbook.noReading")
                  : `${number(book.lastOdometer, 0)} km`
              }
            />
            <DetailField
              label={t("fields.fuelCost")}
              value={money(book.fuelCostCents, book.currency, intlLocale)}
            />
            <DetailField
              label={t("fields.consumption")}
              value={
                book.consumptionPer100KmCenti === null
                  ? t("logbook.noFuel")
                  : number(book.consumptionPer100KmCenti / 100, 2)
              }
            />
          </DetailGrid>
          {interactive && book.trips.length > 0 ? (
            <Input
              className="h-10 max-w-md"
              type="text"
              aria-label={t("logbook.search")}
              placeholder={t("logbook.search")}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          ) : null}
          <RecordTable
            label={t("fields.trips")}
            empty={{
              title: t(
                wanted
                  ? "logbook.nothingFound"
                  : from || to
                    ? "logbook.empty"
                    : "logbook.emptyCar",
              ),
              action:
                interactive && !wanted
                  ? { label: t("trip.titleShort"), onClick: openAdd }
                  : undefined,
            }}
            compact={
              <Div className="rounded-lg border bg-card px-3">
                {trips.map((trip) => (
                  <RecordCompactRow
                    key={trip.id}
                    saved={trip.id === savedId}
                    title={trip.route}
                    amount={
                      trip.cancelled
                        ? t("logbook.cancelled")
                        : `${number(trip.km, 0)} km`
                    }
                    details={[
                      formatDocDate(trip.tripDate, locale),
                      t(trip.purpose),
                      trip.driverName ?? t("logbook.noDriver"),
                      trip.occasion,
                      `${number(trip.odometerStart, 0)} → ${number(trip.odometerEnd, 0)}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                    onOpen={interactive ? () => openDrive(trip.id) : undefined}
                  />
                ))}
              </Div>
            }
            columns={[
              { id: "date", label: t("fields.tripDate") },
              { id: "driver", label: t("fields.driverEmployeeId") },
              { id: "route", label: t("fields.route") },
              { id: "purpose", label: t("fields.tripPurpose") },
              { id: "odometer", label: t("fields.odometer") },
              { id: "km", label: t("fields.km"), numeric: true },
            ]}
            rows={trips.map((trip) => {
              const text = (value: string): JSX.Element => (
                <Span
                  className={cn(
                    trip.cancelled && "text-muted-foreground line-through",
                  )}
                >
                  {value}
                </Span>
              );
              const route = (
                <RouteCell route={text(trip.route)} occasion={trip.occasion} />
              );
              return {
                id: trip.id,
                saved: trip.id === savedId,
                onOpen: interactive ? () => openDrive(trip.id) : undefined,
                cells: {
                  date: text(formatDocDate(trip.tripDate, locale)),
                  driver: trip.driverName ?? t("logbook.noDriver"),
                  route,
                  purpose: trip.cancelled
                    ? t("logbook.cancelled")
                    : trip.corrected
                      ? `${t(trip.purpose)} · ${t("logbook.corrected")}`
                      : t(trip.purpose),
                  odometer: text(
                    `${number(trip.odometerStart, 0)} → ${number(trip.odometerEnd, 0)}`,
                  ),
                  km: text(number(trip.km, 0)),
                },
              };
            })}
          />
        </Div>
      ) : null}
    </AdminReport>
  );
}
