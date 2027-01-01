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
  /** Where a drive on this day starts when nothing is missing. */
  expectedStart: number | undefined;
  /** The neighbour the entered readings contradict. */
  conflict: { kind: "BEFORE" | "AFTER"; with: OdometerReading } | undefined;
}

/**
 * Where a drive belongs by its day: not below what the car had before that
 * day, not above what it had after. Drives of the same day can come in any
 * order, so they only move the suggested start.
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
  const before = others
    .filter(({ tripDate }) => tripDate < drive.tripDate)
    .reduce<OdometerReading | undefined>(
      (high, other) =>
        high && high.odometerEnd >= other.odometerEnd ? high : other,
      undefined,
    );
  const after = others
    .filter(({ tripDate }) => tripDate > drive.tripDate)
    .reduce<OdometerReading | undefined>(
      (low, other) =>
        low && low.odometerStart <= other.odometerStart ? low : other,
      undefined,
    );
  const sameDayEnds = others
    .filter(
      ({ tripDate, odometerEnd }) =>
        tripDate === drive.tripDate &&
        odometerEnd <= (after?.odometerStart ?? odometerEnd),
    )
    .map(({ odometerEnd }) => odometerEnd);
  const reached = [...sameDayEnds, ...(before ? [before.odometerEnd] : [])];
  const { odometerStart, odometerEnd } = drive;
  return {
    before,
    after,
    expectedStart: reached.length > 0 ? Math.max(...reached) : undefined,
    conflict:
      before &&
      odometerStart !== undefined &&
      odometerStart < before.odometerEnd
        ? { kind: "BEFORE", with: before }
        : after &&
            odometerEnd !== undefined &&
            odometerEnd > after.odometerStart
          ? { kind: "AFTER", with: after }
          : undefined,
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
