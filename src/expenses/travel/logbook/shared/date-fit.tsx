"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { type JSX, useEffect, useRef } from "react";

import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";

import { scopedTranslation } from "../../i18n";
import type update from "../[tripId]/update/definition";
import type { VehicleLogbookResponse } from "../list/definition";
import type { driveRequestFields } from "./drive-fields";
import { firstReading, fitToDate, movedToFit } from "./odometer";
import { useOpenCar, useOpenDrive } from "./open-drive";
import { useBookReadings } from "./use-book-readings";

/** An empty or half typed number box holds no reading. */
export function reading(value: number | undefined): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

/**
 * Where the entered drive belongs by its day: what the car had before and
 * after, and a warning with a way out when the readings do not fit there.
 */
export function DriveDateFit({
  book,
  companyId,
  tripId,
  saveAnywayField,
}: {
  book: VehicleLogbookResponse | undefined;
  companyId: string | undefined;
  /** The drive being corrected. A new one starts from the suggested reading. */
  tripId?: string;
  saveAnywayField: (typeof driveRequestFields)["saveAnyway"];
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const form = useWidgetForm<typeof update.POST>();
  const readingsForm = useWidgetForm();
  const openDrive = useOpenDrive();
  const openCar = useOpenCar();
  const car = book?.car;
  const [tripDate, odometerStart, odometerEnd, saveAnyway] = form.watch([
    "tripDate",
    "odometerStart",
    "odometerEnd",
    "saveAnyway",
  ]);
  const day = formatAccountingDateInput(tripDate);
  const start = reading(odometerStart);
  const end = reading(odometerEnd);
  const fit =
    book && car && day
      ? fitToDate(
          [
            ...firstReading(car),
            ...book.trips.filter(({ cancelled }) => !cancelled),
          ],
          {
            id: tripId,
            tripDate: day,
            odometerStart: start,
            odometerEnd: end,
          },
        )
      : undefined;
  useBookReadings(
    readingsForm,
    fit && !tripId
      ? { odometerStart: fit.expectedStart, odometerEnd: fit.expectedEnd }
      : undefined,
  );
  const conflict = fit?.conflict;
  // A consent given for one contradiction does not cover the next one.
  const conflictId = conflict && `${conflict.kind}${conflict.with.id}`;
  const askedFor = useRef(conflictId);
  useEffect(() => {
    if (askedFor.current !== conflictId) {
      askedFor.current = conflictId;
      form.setValue("saveAnyway", undefined);
    }
  }, [askedFor, conflictId, form]);
  if (!fit) {
    return null;
  }

  const km = (value: number): string =>
    new Intl.NumberFormat(toIntlLocale(locale)).format(value);
  const date = (iso: string): string => formatDocDate(iso, locale);
  // A drive being corrected has its place: only other days bound it.
  const before = tripId ? fit.before : fit.previous;
  const after = tripId ? fit.after : fit.next;
  const firstOfAll = !fit.previous;
  const clash = !tripId && fit.clash;
  const around = [
    clash &&
      before &&
      after &&
      t("trip.readClash", {
        before: date(before.tripDate),
        beforeKm: km(before.odometerEnd),
        after: date(after.tripDate),
        afterKm: km(after.odometerStart),
      }),
    firstOfAll && !after && !tripId && t("trip.readNone"),
    firstOfAll &&
      after &&
      t("trip.readFirst", {
        date: date(after.tripDate),
        km: km(after.odometerStart),
      }),
    !clash &&
      before &&
      t("trip.readBefore", {
        date: date(before.tripDate),
        km: km(before.odometerEnd),
      }),
    !clash &&
      !firstOfAll &&
      after &&
      t("trip.readAfter", {
        date: date(after.tripDate),
        km: km(after.odometerStart),
      }),
    start !== undefined &&
      end !== undefined &&
      end >= start &&
      t("trip.distance", { km: km(end - start) }),
  ].filter(Boolean);
  const conflictKm =
    conflict &&
    (conflict.kind === "BEFORE"
      ? conflict.with.odometerEnd
      : conflict.with.odometerStart);

  return (
    <Div className="flex min-w-0 flex-col gap-3">
      {around.length > 0 && (
        <Div className="text-sm text-muted-foreground">{around.join(" ")}</Div>
      )}
      {conflict && conflictKm !== undefined ? (
        <ResultBanner
          variant="warning"
          title={t(
            conflict.kind === "BEFORE" ? "trip.fitBefore" : "trip.fitAfter",
            { date: date(conflict.with.tripDate), km: km(conflictKm) },
          )}
          message={t("trip.fitHelp")}
        >
          <Button
            type="button"
            size="sm"
            onClick={() => {
              const moved = movedToFit(conflict, start, end);
              for (const name of ["odometerStart", "odometerEnd"] as const) {
                const value = moved[name];
                if (value !== undefined) {
                  form.setValue(name, value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                }
              }
            }}
          >
            {t(conflict.kind === "BEFORE" ? "trip.useStart" : "trip.useEnd", {
              km: km(conflictKm),
            })}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              conflict.with.id === car?.id
                ? openCar({ companyId, vehicleId: car.id })
                : openDrive(conflict.with.id)
            }
          >
            {conflict.with.id === car?.id
              ? t("trip.openCar")
              : t("drive.openOn", { date: date(conflict.with.tripDate) })}
          </Button>
          <Div className="w-full">
            <BooleanFieldWidget
              fieldName="saveAnyway"
              field={{ ...saveAnywayField, description: undefined }}
            />
            {saveAnyway ? (
              <Div className="mt-1 text-xs text-muted-foreground">
                {t("trip.saveAnywayHelp")}
              </Div>
            ) : null}
          </Div>
        </ResultBanner>
      ) : null}
    </Div>
  );
}
