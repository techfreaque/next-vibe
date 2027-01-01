"use client";

import type { FieldProblems } from "next-vibe/unified-ui/_shared/field-problems";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEffect, useMemo, useRef, useState } from "react";

import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";

import { scopedTranslation } from "../../i18n";
import type update from "../[tripId]/update/definition";
import type { VehicleLogbookResponse } from "../list/definition";
import {
  type BookGap,
  enterDrive,
  type Entry,
  latestDriveDay,
  type Place,
  placesOn,
  readBook,
} from "./book";
import { entryProblemText } from "./problem-text";

type Drive = VehicleLogbookResponse["trips"][number];

/** A place a person can choose, or the readings typed by hand. */
export interface PlaceOption {
  key: string;
  place: Place<Drive> | undefined;
}

export interface DriveEntryState {
  /** Which boxes the form shows. */
  shape: "end" | "both" | "km";
  /** Where the drive can go; empty while its place is clear. */
  places: PlaceOption[];
  place: PlaceOption | undefined;
  choosePlace: (key: string) => void;
  /** The gap the form was opened from. */
  openedGap: BookGap<Drive> | undefined;
  /** What the odometer shows now and the drive that ended there. */
  lastReading: number | undefined;
  readBy: Drive | undefined;
  startShown: boolean;
  showStart: () => void;
  /** On the day of the last drive, for one that was before it. */
  sayEarlier: (() => void) | undefined;
  /** Km without a drive right before and after the corrected one. */
  gapsBeside: { before?: BookGap<Drive>; after?: BookGap<Drive> };
  entry: Entry<Drive> | undefined;
  problems: FieldProblems;
}

/** An empty or half typed number box holds nothing. */
function typed(value: number | undefined | null): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

function keyOf(place: Place<Drive>): string {
  return place.kind === "GAP"
    ? `GAP-${place.gap.fromKm}`
    : place.kind === "INSIDE"
      ? `IN-${place.host.id}`
      : place.kind;
}

const MANUAL: PlaceOption = { key: "MANUAL", place: undefined };

/**
 * Gives the drive in the form its piece of the book. The same rules as on the
 * server, so that a person reads the answer before they save.
 */
export function useDriveEntry(
  book: VehicleLogbookResponse | undefined,
  saved?: {
    id: string;
    tripDate: string;
    odometerStart: number;
    odometerEnd: number;
  },
): DriveEntryState {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const interactive = useWidgetIsInteractive();
  const form = useWidgetForm<typeof update.POST>();
  const [date, startBox, endBox, kmBox, inside] = form.watch([
    "tripDate",
    "odometerStart",
    "odometerEnd",
    "km",
    "insideTripId",
  ]);
  const { touchedFields, isSubmitted, defaultValues } = form.formState;
  const [choice, setChoice] = useState<string>();
  const [earlier, setEarlier] = useState(false);
  const [startShown, setStartShown] = useState(false);
  const suggested = useRef<number | undefined>(undefined);

  const day = formatAccountingDateInput(date);
  const beginsAt = book?.car?.firstOdometer ?? null;
  const savedId = saved?.id;
  const trips = book?.trips;
  const { drives, all, others } = useMemo(() => {
    const counted = (trips ?? []).filter(({ cancelled }) => !cancelled);
    return {
      drives: counted,
      all: readBook(counted, beginsAt),
      others: readBook(
        counted.filter(({ id }) => id !== savedId),
        beginsAt,
      ),
    };
  }, [beginsAt, trips, savedId]);

  // Correcting: the drive keeps its place while its day stays between the others.
  const index = all.line.findIndex(({ id }) => id === savedId);
  const before = all.line[index - 1];
  const after = all.line[index + 1];
  const stays =
    index >= 0 &&
    Boolean(
      day &&
      (!before || before.tripDate <= day) &&
      (!after || after.tripDate >= day),
    );
  const gapsBeside = stays
    ? {
        before: all.gaps.find((gap) => gap.after?.id === savedId),
        after: all.gaps.find((gap) => gap.before?.id === savedId),
      }
    : {};

  const openedAt = saved ? undefined : defaultValues?.odometerStart;
  const openedGap =
    openedAt === undefined
      ? undefined
      : others.gaps.find(({ fromKm }) => fromKm === openedAt);
  const lastDrive = others.line.at(-1);
  const wasBefore = Boolean(
    day &&
    lastDrive &&
    (day < lastDrive.tripDate || (earlier && day === lastDrive.tripDate)),
  );
  const choosing = saved
    ? Boolean(book && day) && !stays
    : !openedGap && wasBefore;
  const found =
    choosing && day
      ? placesOn(others, day)
          .filter(({ kind }) => saved || kind !== "END")
          .map((place): PlaceOption => ({ key: keyOf(place), place }))
      : [];
  const places =
    choosing && (saved || found.length === 0) ? [...found, MANUAL] : found;
  // What a drive out of line says stays until the person moves it.
  const untouched = saved?.tripDate === day;
  const place = choosing
    ? (places.find(({ key }) => key === choice) ??
      (untouched ? places.at(-1) : places[0]))
    : undefined;
  const shape = place
    ? place.place === undefined
      ? "both"
      : place.place.kind === "END"
        ? "end"
        : "km"
    : openedGap
      ? "km"
      : saved || (book && others.lastReading === undefined)
        ? "both"
        : "end";

  const gap = place?.place?.kind === "GAP" ? place.place.gap : openedGap;
  const host = place?.place?.kind === "INSIDE" ? place.place.host : undefined;
  const until = place?.place?.kind === "BEFORE" ? place.place.toKm : undefined;
  const km = typed(kmBox);
  const start =
    shape === "km"
      ? (gap?.fromKm ??
        (until === undefined || km === undefined
          ? undefined
          : Math.max(0, until - km)))
      : shape === "both" || startShown
        ? typed(startBox)
        : undefined;
  const end = shape === "km" ? undefined : typed(endBox);
  const insideTripId = host?.id;
  const savedKm = saved && saved.odometerEnd - saved.odometerStart;
  const suggestion = gap ? gap.toKm - gap.fromKm : savedKm;
  const ready = interactive && book !== undefined;

  useEffect(() => {
    if (!ready || shape !== "km") {
      return;
    }
    const current = typed(form.getValues("km"));
    if (current === undefined || current === suggested.current) {
      form.setValue("km", suggestion);
    }
    suggested.current = suggestion;
  }, [form, ready, shape, suggestion]);
  useEffect(() => {
    if (!ready) {
      return;
    }
    if (inside !== insideTripId) {
      form.setValue("insideTripId", insideTripId);
    }
    if (shape === "km") {
      if (typed(startBox) !== start) {
        form.setValue("odometerStart", start);
      }
      if (endBox !== undefined) {
        form.setValue("odometerEnd", undefined);
      }
      return;
    }
    if (kmBox !== undefined) {
      form.setValue("km", undefined);
    }
    if (shape === "end" && !startShown && startBox !== undefined) {
      form.setValue("odometerStart", undefined);
    }
  }, [
    endBox,
    form,
    inside,
    insideTripId,
    kmBox,
    ready,
    shape,
    start,
    startBox,
    startShown,
  ]);
  const savedStart = saved?.odometerStart;
  const savedEnd = saved?.odometerEnd;
  useEffect(() => {
    // Back from another place, the boxes say again what the drive says.
    if (shape === "both" && savedEnd !== undefined) {
      if (typed(form.getValues("odometerStart")) === undefined) {
        form.setValue("odometerStart", savedStart);
      }
      if (typed(form.getValues("odometerEnd")) === undefined) {
        form.setValue("odometerEnd", savedEnd);
      }
    }
  }, [form, savedEnd, savedStart, shape]);

  const unchanged =
    saved !== undefined &&
    shape === "both" &&
    saved.tripDate === day &&
    savedStart === start &&
    savedEnd === end;
  const entry =
    book && day && !unchanged
      ? enterDrive(
          drives,
          beginsAt,
          {
            id: savedId,
            tripDate: day,
            odometerStart: start,
            odometerEnd: end,
            km,
            insideTripId,
          },
          latestDriveDay(),
        )
      : undefined;
  const problem = entry && !entry.ok ? entry.problem : undefined;
  // A reading still being typed has fewer digits than it will have.
  const said =
    problem &&
    (isSubmitted ||
      (problem.kind !== "MISSING" &&
        (problem.field === "tripDate" ||
          touchedFields[problem.field] ||
          // The old reading, which cannot be right in the new place.
          (problem.field === "odometerEnd" && end === savedEnd))));
  const words = said ? entryProblemText(problem, locale) : undefined;
  return {
    shape,
    places,
    place,
    choosePlace: setChoice,
    openedGap,
    lastReading: others.lastReading,
    readBy: [...others.line, ...others.misfits].findLast(
      ({ odometerEnd }) => odometerEnd === others.lastReading,
    ),
    startShown,
    showStart: () => {
      form.setValue("odometerStart", others.lastReading);
      setStartShown(true);
    },
    sayEarlier:
      !saved && !choosing && !openedGap && day && day === lastDrive?.tripDate
        ? () => setEarlier(true)
        : undefined,
    gapsBeside,
    entry,
    problems:
      words && problem ? { [problem.field]: t(words.key, words.params) } : {},
  };
}
