"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Input } from "next-vibe/ui/components/input";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { useWindowSize } from "next-vibe/ui/hooks/use-window-size";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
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

import {
  useToolCompanyId,
  useWorkspaceCompany,
} from "@/companies/_shared/workspace-company-context";
import { DocumentTextExportButton } from "@/finance/document-text-export";

import { TripPurpose } from "../../enum";
import { carName } from "../../shared/car-name";
import { money } from "../../shared/format";
import { FleetVehiclePicker } from "../../vehicles/picker";
import { missingInDrive } from "../shared/book";
import { bookRows } from "../shared/book-rows";
import { logbookCsv } from "../shared/csv";
import type { LogbookGap } from "../shared/drive-fields";
import { missingText } from "../shared/missing-text";
import { useOpenCar, useOpenDrive } from "../shared/open-drive";
import type definition from "./definition";
import type { VehicleLogbookResponse } from "./definition";

type Trip = VehicleLogbookResponse["trips"][number];

/** Fewer drives than this are read at a glance. */
const SEARCH_FROM = 8;
const PHONE_WIDTH = 640;

const missingIn = (trip: Trip): ReturnType<typeof missingInDrive> =>
  trip.cancelled
    ? []
    : missingInDrive({
        business: trip.purpose === TripPurpose.BUSINESS,
        occasion: trip.occasion,
        driver: trip.driverName,
      });

/** A cancelled drive stays readable and struck out. */
function driveText(trip: Trip, value: string): JSX.Element {
  return (
    <Span
      className={cn(trip.cancelled && "text-muted-foreground line-through")}
    >
      {value}
    </Span>
  );
}

export function VehicleLogbookWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const { push } = useWidgetNavigation();
  const openDrive = useOpenDrive();
  const c = field.children;
  const interactive = useWidgetIsInteractive();
  const form = useWidgetForm<typeof definition.GET>();
  const [companyId, vehicleId, from, to] = form.watch([
    "companyId",
    "vehicleId",
    "from",
    "to",
  ]);
  const [search, setSearch] = useState("");
  const [onlyOpen, setOnlyOpen] = useState(false);
  const number = (value: number, digits: number): string =>
    new Intl.NumberFormat(intlLocale, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value);
  const vehicles = data?.vehicles ?? [];
  // A company with one car has nothing to choose.
  const onlyCar = vehicles.length === 1 ? vehicles[0]?.id : undefined;
  useEffect(() => {
    if (interactive && onlyCar && !form.getValues("vehicleId")) {
      form.setValue("vehicleId", onlyCar);
    }
  }, [form, interactive, onlyCar]);

  // The list of cars answers before the book of one car does.
  const book = vehicleId && data?.car?.id === vehicleId ? data : undefined;
  const company = useWorkspaceCompany()?.companies.find(
    (row) => row.id === companyId,
  );
  const savedId = useJustSaved();
  const savedIsHidden = Boolean(
    savedId &&
    savedId !== vehicleId &&
    book &&
    !book.trips.some(({ id }) => id === savedId),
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
  const gaps = book?.gaps ?? [];
  const gapKm = gaps.reduce((sum, { fromKm, toKm }) => sum + toKm - fromKm, 0);
  const misfits = (book?.trips ?? []).filter(({ fits }) => !fits);
  const without = (what: "occasion" | "driver"): number =>
    (book?.trips ?? []).filter((trip) => missingIn(trip).includes(what)).length;
  const lacking = (["occasion", "driver"] as const)
    .filter((what) => without(what) > 0)
    .map(
      (what) => `${missingText([what], locale)} (${number(without(what), 0)})`,
    );
  const open = [
    gaps.length > 0 &&
      t("logbook.openGaps", {
        count: number(gaps.length, 0),
        km: number(gapKm, 0),
      }),
    misfits.length > 0 &&
      `${t("logbook.misfit")}: ${number(misfits.length, 0)}`,
    lacking.length > 0 && t("logbook.missing", { what: lacking.join(", ") }),
  ].filter((text) => text !== false);
  const showOnlyOpen = onlyOpen && open.length > 0;
  const trips = (book?.trips ?? []).filter(
    (trip) =>
      (!showOnlyOpen || !trip.fits || missingIn(trip).length > 0) &&
      [
        trip.route,
        trip.occasion,
        trip.driverName,
        formatDocDate(trip.tripDate, locale),
      ].some((text) => text?.toLocaleLowerCase(intlLocale).includes(wanted)),
  );
  // A search asks for drives; a gap has nothing to be found by.
  const rows = bookRows(trips, wanted ? [] : gaps);
  const csv =
    book && book.trips.length > 0
      ? logbookCsv(book, { locale, companyName: company?.name, from, to })
      : null;

  const openAdd = (): void => {
    markJustSaved(undefined);
    setSearch("");
    void import("../add/definition").then(({ default: def }) =>
      push(def.POST, {
        data: { companyId, vehicleId },
        popNavigationOnSuccess: vehicleId ? 1 : undefined,
      }),
    );
  };
  const explain = (gap: LogbookGap): void => {
    markJustSaved(undefined);
    const sameDay = gap.before?.tripDate === gap.after?.tripDate;
    void import("../add/definition").then(({ default: def }) =>
      push(def.POST, {
        data: {
          companyId,
          vehicleId,
          odometerStart: gap.fromKm,
          km: gap.toKm - gap.fromKm,
          tripDate:
            sameDay && gap.after ? new Date(gap.after.tripDate) : undefined,
        },
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const gapDays = ({ before, after }: LogbookGap): string =>
    before && after
      ? t("entry.between", {
          first: formatDocDate(before.tripDate, locale),
          second: formatDocDate(after.tripDate, locale),
        })
      : after
        ? t("entry.until", { date: formatDocDate(after.tripDate, locale) })
        : "";
  const explainButton = (gap: LogbookGap): JSX.Element | null =>
    interactive ? (
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => explain(gap)}
      >
        {t("logbook.whatWasIt")}
      </Button>
    ) : null;
  /** What the book says under a drive: what is wrong or missing, then the rest. */
  const note = (trip: Trip): JSX.Element | null => {
    const missing = missingIn(trip);
    const wrong = !trip.fits
      ? t("logbook.misfit")
      : missing.length > 0
        ? t("logbook.missing", { what: missingText(missing, locale) })
        : undefined;
    return wrong ? <Span className="text-warning">{wrong}</Span> : null;
  };
  const route = (trip: Trip): JSX.Element => (
    <Div>
      {driveText(trip, trip.route || t("drive.privateRoute"))}
      <Div className="text-xs text-muted-foreground">{trip.occasion}</Div>
      <Div className="text-xs">{note(trip)}</Div>
    </Div>
  );
  const gapRoute = (gap: LogbookGap): JSX.Element => (
    <Div className="flex flex-row flex-wrap items-center gap-3">
      <Span className="font-medium">{t("logbook.noEntry")}</Span>
      {explainButton(gap)}
    </Div>
  );
  const openCar = useOpenCar();
  const nothingToFilter =
    Boolean(useToolCompanyId() && data && !vehicleId) && vehicles.length === 0;
  // On a phone the drives come before a period most people never choose.
  const onPhone = useWindowSize().width < PHONE_WIDTH;
  const period = (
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
  );
  const canManageCars = data?.canManageCars ?? false;

  return (
    <AdminReport
      title={
        book?.car
          ? `${t("logbook.title")} · ${carName(book.car)}`
          : t("logbook.title")
      }
      description={vehicleId ? undefined : t("logbook.description")}
      runFor={
        companyId
          ? [companyId, vehicleId, from, to].map(String).join("|")
          : undefined
      }
      submit={null}
      actions={
        interactive ? (
          <>
            {vehicleId || vehicles.length > 0 ? (
              <Button type="button" onClick={openAdd}>
                {t("trip.titleShort")}
              </Button>
            ) : null}
            {canManageCars ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => openCar({ companyId, vehicleId: undefined })}
              >
                {t("vehicle.title")}
              </Button>
            ) : null}
            {canManageCars && vehicleId ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => openCar({ companyId, vehicleId })}
              >
                {t("vehicle.editTitle")}
              </Button>
            ) : null}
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
        nothingToFilter ? undefined : (
          <>
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={c.companyId}
            />
            <FleetVehiclePicker companyId={companyId} />
            {onPhone || !vehicleId ? null : period}
          </>
        )
      }
      more={
        vehicleId && onPhone
          ? {
              title: t("logbook.period"),
              expanded: Boolean(from || to),
              content: period,
            }
          : undefined
      }
    >
      {interactive && data && !data.car && !vehicleId ? (
        vehicles.length === 0 ? (
          <EmptyBlock
            title={t("logbook.noVehicles")}
            message={t(
              canManageCars ? "vehicle.description" : "logbook.askForCar",
            )}
            action={
              canManageCars
                ? {
                    label: t("vehicle.title"),
                    onClick: () => openCar({ companyId, vehicleId: undefined }),
                  }
                : undefined
            }
          />
        ) : (
          <RecordTable
            label={t("logbook.chooseCar")}
            compact={
              <Div className="rounded-lg border bg-card px-3">
                {vehicles.map((car) => (
                  <RecordCompactRow
                    key={car.id}
                    title={carName(car)}
                    saved={car.id === savedId}
                    amount={
                      car.lastOdometer === null
                        ? undefined
                        : `${number(car.lastOdometer, 0)} km`
                    }
                    details={[
                      t("logbook.driveCount", {
                        count: number(car.tripCount, 0),
                      }),
                      car.open > 0
                        ? `${t("logbook.open")}: ${number(car.open, 0)}`
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                    onOpen={() => form.setValue("vehicleId", car.id)}
                  />
                ))}
              </Div>
            }
            columns={[
              { id: "car", label: t("fields.name") },
              { id: "plate", label: t("fields.plate") },
              { id: "drives", label: t("fields.trips"), numeric: true },
              {
                id: "odometer",
                label: t("logbook.lastReading"),
                numeric: true,
              },
              { id: "open", label: t("logbook.open"), numeric: true },
            ]}
            rows={vehicles.map((car) => ({
              id: car.id,
              saved: car.id === savedId,
              onOpen: () => form.setValue("vehicleId", car.id),
              cells: {
                car: car.name,
                plate: car.plate,
                drives: number(car.tripCount, 0),
                odometer:
                  car.lastOdometer === null
                    ? t("logbook.noReading")
                    : `${number(car.lastOdometer, 0)} km`,
                open:
                  car.open > 0 ? (
                    <Span className="text-warning">{number(car.open, 0)}</Span>
                  ) : (
                    number(0, 0)
                  ),
              },
            }))}
          />
        )
      ) : null}
      {interactive && vehicleId && !book && response?.success !== false ? (
        <LoadingBlock />
      ) : null}
      {book ? (
        <Div className="flex min-w-0 flex-col gap-4">
          {book.trips.length === 0 ? null : open.length === 0 ? (
            <Div className="text-sm text-muted-foreground">
              {t("logbook.nothingOpen")}
            </Div>
          ) : (
            <ResultBanner
              variant="warning"
              title={t("logbook.stillOpen")}
              message={open.join(" · ")}
            >
              {interactive ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="self-start"
                  aria-pressed={showOnlyOpen}
                  onClick={() => setOnlyOpen(!showOnlyOpen)}
                >
                  {t(showOnlyOpen ? "logbook.showAll" : "logbook.showOpen")}
                </Button>
              ) : null}
            </ResultBanner>
          )}
          {/* On a phone the drives come first, the figures below them. */}
          {book.trips.length > 0 ? (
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
                value={
                  <Div>
                    {`${number(book.businessShareBps / 100, 1)} %`}
                    {gaps.length > 0 ? (
                      <Div className="text-xs font-normal text-warning">
                        {t("logbook.shareWithoutGaps", {
                          km: number(gapKm, 0),
                        })}
                      </Div>
                    ) : null}
                  </Div>
                }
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
          ) : null}
          {interactive && book.trips.length > SEARCH_FROM ? (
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
                {rows.map(({ trip, gap }) =>
                  trip ? (
                    <RecordCompactRow
                      key={trip.id}
                      saved={trip.id === savedId}
                      title={trip.route || t("drive.privateRoute")}
                      amount={
                        trip.cancelled
                          ? t("logbook.cancelled")
                          : `${number(trip.km, 0)} km`
                      }
                      details={
                        <Div className="flex min-w-0 flex-col">
                          <Span>
                            {[
                              formatDocDate(trip.tripDate, locale),
                              t(trip.purpose),
                              trip.driverName,
                              trip.occasion,
                              `${number(trip.odometerStart, 0)} → ${number(trip.odometerEnd, 0)}`,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </Span>
                          {note(trip)}
                        </Div>
                      }
                      onOpen={
                        interactive ? () => openDrive(trip.id) : undefined
                      }
                    />
                  ) : (
                    <RecordCompactRow
                      key={`gap-${gap.fromKm}`}
                      title={t("logbook.noEntry")}
                      amount={`${number(gap.toKm - gap.fromKm, 0)} km`}
                      details={[
                        gapDays(gap),
                        `${number(gap.fromKm, 0)} → ${number(gap.toKm, 0)}`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                      action={explainButton(gap)}
                    />
                  ),
                )}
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
            rows={rows.map(({ trip, gap }) => {
              if (!trip) {
                return {
                  id: `gap-${gap.fromKm}`,
                  marked: true,
                  cells: {
                    date: gapDays(gap),
                    driver: "",
                    route: gapRoute(gap),
                    purpose: "",
                    odometer: `${number(gap.fromKm, 0)} → ${number(gap.toKm, 0)}`,
                    km: number(gap.toKm - gap.fromKm, 0),
                  },
                };
              }
              return {
                id: trip.id,
                saved: trip.id === savedId,
                marked: !trip.fits,
                onOpen: interactive ? () => openDrive(trip.id) : undefined,
                cells: {
                  date: driveText(trip, formatDocDate(trip.tripDate, locale)),
                  driver: trip.driverName ?? "",
                  route: route(trip),
                  purpose: trip.cancelled
                    ? t("logbook.cancelled")
                    : trip.history.length > 0
                      ? `${t(trip.purpose)} · ${t("logbook.corrected")}`
                      : t(trip.purpose),
                  odometer: driveText(
                    trip,
                    `${number(trip.odometerStart, 0)} → ${number(trip.odometerEnd, 0)}`,
                  ),
                  km: driveText(trip, number(trip.km, 0)),
                },
              };
            })}
          />
        </Div>
      ) : null}
    </AdminReport>
  );
}
