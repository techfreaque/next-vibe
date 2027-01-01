/**
 * The rules of a logbook: whether the readings of a car line up, and where a
 * drive belongs by its date. Pure, used by the forms and the server alike.
 */

export interface OdometerReading {
  id: string;
  /** ISO day. */
  tripDate: string;
  odometerStart: number;
  odometerEnd: number;
}

/**
 * What the odometer showed when the logbook of a car began, as a drive of
 * 0 km: the drives after it have to line up with it like with any other.
 */
export function firstReading(car: {
  id: string;
  firstOdometer: number | null;
  firstOdometerOn: string | null;
}): OdometerReading[] {
  return car.firstOdometer === null || car.firstOdometerOn === null
    ? []
    : [
        {
          id: car.id,
          tripDate: car.firstOdometerOn,
          odometerStart: car.firstOdometer,
          odometerEnd: car.firstOdometer,
        },
      ];
}

/** More km than anybody drives in one go. */
const LONGEST_DRIVE_KM = 2000;

/**
 * What cannot be right about the two readings by themselves. While the end is
 * still being typed it has fewer digits than the start, which is no mistake.
 */
export function readingProblem(
  start: number | undefined,
  end: number | undefined,
  typing: boolean,
): "below" | "long" | undefined {
  if (start === undefined || end === undefined) {
    return undefined;
  }
  if (end < start) {
    return typing && String(end).length < String(start).length
      ? undefined
      : "below";
  }
  return end - start > LONGEST_DRIVE_KM ? "long" : undefined;
}

export interface LogbookTrip extends Omit<OdometerReading, "tripDate"> {
  business: boolean;
  fuelLitresMilli: number;
  fuelCostCents: number;
}

export interface LogbookFinding {
  kind: "GAP" | "OVERLAP" | "ORDER";
  tripId: string;
  /** The drive it does not line up with. */
  otherTripId: string;
  /** The km nobody entered, that two drives claim, or where the days swap. */
  fromKm: number;
  toKm: number;
}

/**
 * The end reading of one drive must be the start reading of the next. A gap
 * means km nobody entered, an overlap means two drives claim the same km. The
 * next drive is the next one on the odometer; when its day is earlier, one of
 * the two has a wrong day or a wrong reading.
 */
export function checkOdometer(
  readings: readonly OdometerReading[],
): LogbookFinding[] {
  const findings: LogbookFinding[] = [];
  let furthest: OdometerReading | undefined;
  let previous: OdometerReading | undefined;
  for (const trip of readings.toSorted(
    (a, b) =>
      a.odometerStart - b.odometerStart ||
      a.odometerEnd - b.odometerEnd ||
      a.tripDate.localeCompare(b.tripDate),
  )) {
    if (furthest && trip.odometerStart > furthest.odometerEnd) {
      findings.push({
        kind: "GAP",
        tripId: trip.id,
        otherTripId: furthest.id,
        fromKm: furthest.odometerEnd,
        toKm: trip.odometerStart,
      });
    }
    const claimedTo = Math.min(furthest?.odometerEnd ?? 0, trip.odometerEnd);
    if (furthest && claimedTo > trip.odometerStart) {
      findings.push({
        kind: "OVERLAP",
        tripId: trip.id,
        otherTripId: furthest.id,
        fromKm: trip.odometerStart,
        toKm: claimedTo,
      });
    }
    if (previous && trip.tripDate < previous.tripDate) {
      findings.push({
        kind: "ORDER",
        tripId: trip.id,
        otherTripId: previous.id,
        fromKm: previous.odometerEnd,
        toKm: trip.odometerStart,
      });
    }
    if (!furthest || trip.odometerEnd > furthest.odometerEnd) {
      furthest = trip;
    }
    previous = trip;
  }
  return findings;
}

export interface DateFit {
  /** The drive that ends the days before, with the highest reading. */
  before: OdometerReading | undefined;
  /** The drive that starts the days after, with the lowest reading. */
  after: OdometerReading | undefined;
  /** The drives a new one on this day is put between. */
  previous: OdometerReading | undefined;
  next: OdometerReading | undefined;
  /** These two contradict each other: no reading fits between them. */
  clash: boolean;
  /** Where a drive on this day starts when nothing is missing. */
  expectedStart: number | undefined;
  /** Where it ends, when the book knows that better than its start. */
  expectedEnd: number | undefined;
  /** The neighbour the entered readings contradict. */
  conflict: { kind: "BEFORE" | "AFTER"; with: OdometerReading } | undefined;
}

const highestEnd = (
  drives: readonly OdometerReading[],
): OdometerReading | undefined =>
  drives.reduce<OdometerReading | undefined>(
    (high, drive) =>
      high && high.odometerEnd >= drive.odometerEnd ? high : drive,
    undefined,
  );

/** Where the book puts one more drive on a day. */
function placeOnDay(
  before: OdometerReading | undefined,
  sameDay: readonly OdometerReading[],
  after: OdometerReading | undefined,
): Pick<
  DateFit,
  "previous" | "next" | "clash" | "expectedStart" | "expectedEnd"
> {
  const last = highestEnd([...sameDay, ...(before ? [before] : [])]);
  if (!last) {
    // Nobody knows where the first drive of a car started, only its end.
    return {
      previous: undefined,
      next: after,
      clash: false,
      expectedStart: undefined,
      expectedEnd: after?.odometerStart,
    };
  }
  if (sameDay.length > 0 && after && last.odometerEnd >= after.odometerStart) {
    let reached = before;
    for (const drive of sameDay.toSorted(
      (a, b) => a.odometerStart - b.odometerStart,
    )) {
      if (
        reached &&
        reached.odometerEnd < drive.odometerStart &&
        drive.odometerStart <= after.odometerStart
      ) {
        return {
          previous: reached,
          next: drive,
          clash: false,
          expectedStart: reached.odometerEnd,
          expectedEnd: drive.odometerStart,
        };
      }
      reached = highestEnd(reached ? [reached, drive] : [drive]);
    }
  }
  const clash = after !== undefined && last.odometerEnd > after.odometerStart;
  return {
    previous: last,
    next: after,
    clash,
    // A drive of the same day is the nearer witness, another day is not.
    expectedStart: clash && sameDay.length === 0 ? undefined : last.odometerEnd,
    expectedEnd: undefined,
  };
}

/**
 * Where a drive belongs by its day: not below what the car had before that
 * day, not above what it had after. Drives of the same day can come in any
 * order, but no two of them can claim the same km.
 */
export function fitToDate(
  drives: readonly OdometerReading[],
  drive: {
    id?: string;
    tripDate: string;
    odometerStart?: number;
    odometerEnd?: number;
  },
): DateFit {
  const others = drives.filter(({ id }) => id !== drive.id);
  const before = highestEnd(
    others.filter(({ tripDate }) => tripDate < drive.tripDate),
  );
  const after = others
    .filter(({ tripDate }) => tripDate > drive.tripDate)
    .reduce<OdometerReading | undefined>(
      (low, other) =>
        low && low.odometerStart <= other.odometerStart ? low : other,
      undefined,
    );
  const sameDay = others.filter(({ tripDate }) => tripDate === drive.tripDate);
  const { odometerStart: start, odometerEnd: end } = drive;
  const conflict = (): DateFit["conflict"] => {
    if (before && start !== undefined && start < before.odometerEnd) {
      return { kind: "BEFORE", with: before };
    }
    if (after && end !== undefined && end > after.odometerStart) {
      return { kind: "AFTER", with: after };
    }
    if (start === undefined || end === undefined) {
      return undefined;
    }
    const claimed = highestEnd(
      sameDay.filter(
        (other) => start < other.odometerEnd && end > other.odometerStart,
      ),
    );
    return (
      claimed && {
        kind: start < claimed.odometerStart ? "AFTER" : "BEFORE",
        with: claimed,
      }
    );
  };
  // With a start entered, the drives of the day that begin later come after it.
  // The first reading of a car at just that start is where it begins.
  const later =
    start === undefined
      ? []
      : sameDay.filter(
          ({ odometerStart, odometerEnd }) =>
            odometerStart >= start && odometerEnd > start,
        );
  return {
    before,
    after,
    ...placeOnDay(before, sameDay, after),
    ...(later.length > 0
      ? {
          previous: highestEnd([
            ...(before ? [before] : []),
            ...sameDay.filter((other) => !later.includes(other)),
          ]),
          next: later.toSorted((a, b) => a.odometerStart - b.odometerStart)[0],
        }
      : {}),
    conflict: conflict(),
  };
}

/** The readings next to the contradicted neighbour; the distance is kept. */
export function movedToFit(
  conflict: NonNullable<DateFit["conflict"]>,
  start: number | undefined,
  end: number | undefined,
): { odometerStart?: number; odometerEnd?: number } {
  const length =
    start !== undefined && end !== undefined ? Math.max(0, end - start) : 0;
  if (conflict.kind === "BEFORE") {
    const limit = conflict.with.odometerEnd;
    return {
      odometerStart: limit,
      odometerEnd: end !== undefined && end < limit ? limit + length : end,
    };
  }
  const limit = conflict.with.odometerStart;
  return {
    odometerStart:
      start !== undefined && start > limit
        ? Math.max(0, limit - length)
        : start,
    odometerEnd: limit,
  };
}

export interface LogbookSummary {
  businessKm: number;
  privateKm: number;
  totalKm: number;
  /** Business share in basis points (10000 = 100 %). */
  businessShareBps: number;
  fuelLitresMilli: number;
  fuelCostCents: number;
  /** Litres per 100 km x 100, null without fuel or km. */
  consumptionPer100KmCenti: number | null;
}

export function summarizeLogbook(
  trips: readonly LogbookTrip[],
): LogbookSummary {
  let businessKm = 0;
  let privateKm = 0;
  let fuelLitresMilli = 0;
  let fuelCostCents = 0;
  for (const trip of trips) {
    const km = trip.odometerEnd - trip.odometerStart;
    if (trip.business) {
      businessKm += km;
    } else {
      privateKm += km;
    }
    fuelLitresMilli += trip.fuelLitresMilli;
    fuelCostCents += trip.fuelCostCents;
  }
  const totalKm = businessKm + privateKm;
  return {
    businessKm,
    privateKm,
    totalKm,
    businessShareBps:
      totalKm > 0 ? Math.round((businessKm * 10_000) / totalKm) : 0,
    fuelLitresMilli,
    fuelCostCents,
    consumptionPer100KmCenti:
      totalKm > 0 && fuelLitresMilli > 0
        ? Math.round((fuelLitresMilli * 10) / totalKm)
        : null,
  };
}
