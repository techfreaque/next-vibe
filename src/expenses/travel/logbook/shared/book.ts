/**
 * The logbook of a car as one line of readings. An odometer only goes up, so
 * every drive is a piece of that line: it starts where the one before ended,
 * or after a gap nobody has explained yet. Pure, used by forms and server.
 */

export interface BookDrive {
  id: string;
  /** ISO day. */
  tripDate: string;
  odometerStart: number;
  odometerEnd: number;
}

/** Km between two drives that no drive explains. */
export interface BookGap<TDrive> {
  fromKm: number;
  toKm: number;
  /** Nothing before the first drive of a book that began lower. */
  before: TDrive | undefined;
  after: TDrive | undefined;
}

export interface Book<TDrive> {
  /** The drives in the order of the odometer, days included. */
  line: TDrive[];
  /** Stored before this rule: no car can have driven them in this order. */
  misfits: TDrive[];
  gaps: BookGap<TDrive>[];
  /** What the odometer shows now. */
  lastReading: number | undefined;
}

const length = (
  drive: Pick<BookDrive, "odometerStart" | "odometerEnd">,
): number => drive.odometerEnd - drive.odometerStart;

const follows = (earlier: BookDrive, later: BookDrive): boolean =>
  earlier.odometerEnd <= later.odometerStart &&
  earlier.tripDate <= later.tripDate;

/** The most drives that fit one after the other. */
function longestLine<TDrive extends BookDrive>(drives: TDrive[]): TDrive[] {
  if (
    drives.every((drive, index) => {
      const earlier = drives[index - 1];
      return !earlier || follows(earlier, drive);
    })
  ) {
    return drives;
  }
  const best: { count: number; from: number }[] = [];
  let end = -1;
  for (const [index, drive] of drives.entries()) {
    const entry = { count: 1, from: -1 };
    for (let other = 0; other < index; other++) {
      const count = (best[other]?.count ?? 0) + 1;
      const earlier = drives[other];
      if (count > entry.count && earlier && follows(earlier, drive)) {
        entry.count = count;
        entry.from = other;
      }
    }
    best.push(entry);
    if (end < 0 || entry.count > (best[end]?.count ?? 0)) {
      end = index;
    }
  }
  const line: TDrive[] = [];
  for (let index = end; index >= 0; index = best[index]?.from ?? -1) {
    const drive = drives[index];
    if (drive) {
      line.unshift(drive);
    }
  }
  return line;
}

/** Reads the drives that count. `beginsAt` is what the car showed when the book began. */
export function readBook<TDrive extends BookDrive>(
  drives: readonly TDrive[],
  beginsAt: number | null,
): Book<TDrive> {
  const sorted = drives.toSorted(
    (a, b) =>
      a.odometerStart - b.odometerStart ||
      a.odometerEnd - b.odometerEnd ||
      a.tripDate.localeCompare(b.tripDate),
  );
  const line = longestLine(sorted.filter((drive) => length(drive) > 0));
  const fitting = new Set(line);
  const misfits = sorted.filter((drive) => !fitting.has(drive));
  const readings = sorted.map(({ odometerEnd }) => odometerEnd);
  const lastReading =
    readings.length > 0 || beginsAt !== null
      ? readings.reduce((high, end) => Math.max(high, end), beginsAt ?? 0)
      : undefined;
  const gaps: BookGap<TDrive>[] = [];
  let before: TDrive | undefined;
  let reached: number | undefined = beginsAt ?? line[0]?.odometerStart;
  for (const after of [...line, undefined]) {
    const until = after?.odometerStart ?? lastReading;
    if (reached !== undefined && until !== undefined) {
      // Km a misfit claims are not missing, its place is.
      let from: number = reached;
      for (const claim of [
        ...misfits.filter((drive) => drive.odometerEnd > from),
        undefined,
      ]) {
        const to = Math.min(claim?.odometerStart ?? until, until);
        if (to > from) {
          gaps.push({ fromKm: from, toKm: to, before, after });
        }
        from = Math.max(from, claim?.odometerEnd ?? from);
      }
    }
    reached = after?.odometerEnd;
    before = after;
  }
  return { line, misfits, gaps, lastReading };
}

/** Where a drive of one day can go. */
export type Place<TDrive> =
  | { kind: "END" }
  | { kind: "GAP"; gap: BookGap<TDrive> }
  /** Its km were counted in another drive, whose first or last part it was. */
  | { kind: "INSIDE"; host: TDrive; part: "first" | "last" }
  | { kind: "BEFORE"; toKm: number };

/** Every place a drive of this day can have, the likeliest first. */
export function placesOn<TDrive extends BookDrive>(
  { line, gaps }: Book<TDrive>,
  day: string,
): Place<TDrive>[] {
  const first = line[0];
  const last = line.at(-1);
  const roomy = (drive: TDrive | undefined): TDrive[] =>
    drive && length(drive) > 1 ? [drive] : [];
  const next = line.find(({ tripDate }) => tripDate > day);
  const previous = line.findLast(({ tripDate }) => tripDate < day);
  const sameDay = line.filter(({ tripDate }) => tripDate === day);
  return [
    ...(!last || day >= last.tripDate ? [{ kind: "END" } as const] : []),
    ...gaps
      .filter(
        ({ before, after }) =>
          after && (!before || before.tripDate <= day) && day <= after.tripDate,
      )
      .map((gap) => ({ kind: "GAP", gap }) as const),
    ...(first && day <= first.tripDate && first.odometerStart > 0
      ? [{ kind: "BEFORE", toKm: first.odometerStart } as const]
      : []),
    ...[...roomy(next), ...sameDay.flatMap(roomy)].map(
      (host) => ({ kind: "INSIDE", host, part: "first" }) as const,
    ),
    ...roomy(previous).map(
      (host) => ({ kind: "INSIDE", host, part: "last" }) as const,
    ),
  ];
}

export interface DriveEntry {
  /** The drive being corrected. */
  id?: string;
  tripDate: string;
  odometerStart?: number;
  odometerEnd?: number;
  km?: number;
  /** The drive its km were counted in so far. */
  insideTripId?: string;
}

export type EntryField = "tripDate" | "odometerStart" | "odometerEnd" | "km";

/** Why an entry has no place, and the drive that says so. */
export type EntryProblem<TDrive> = { field: EntryField } & (
  | { kind: "MISSING" }
  | { kind: "FUTURE" }
  /** The odometer already showed more. */
  | { kind: "BELOW"; km: number; drive: TDrive | undefined }
  | { kind: "TAKEN"; drive: TDrive }
  | { kind: "DAY"; before: TDrive | undefined; after: TDrive | undefined }
  | { kind: "TOO_LONG"; km: number }
  | { kind: "NO_ROOM"; drive: TDrive | undefined }
);

export type Entry<TDrive> =
  | {
      ok: true;
      odometerStart: number;
      odometerEnd: number;
      /** The drive whose readings change with it. */
      other?: { drive: TDrive; odometerStart: number; odometerEnd: number };
    }
  | { ok: false; problem: EntryProblem<TDrive> };

/**
 * Gives a new or corrected drive its piece of the line, or says why it has
 * none. Nothing that contradicts another drive gets through.
 */
export function enterDrive<TDrive extends BookDrive>(
  drives: readonly TDrive[],
  beginsAt: number | null,
  entry: DriveEntry,
  /** Nobody has driven after this day. */
  latestDay?: string,
): Entry<TDrive> {
  const fail = (problem: EntryProblem<TDrive>): Entry<TDrive> => ({
    ok: false,
    problem,
  });
  const { tripDate: day, km } = entry;
  if (latestDay !== undefined && day > latestDay) {
    return fail({ kind: "FUTURE", field: "tripDate" });
  }
  const all = readBook(drives, beginsAt);
  const book = readBook(
    drives.filter(({ id }) => id !== entry.id),
    beginsAt,
  );
  const places = placesOn(book, day);

  if (entry.insideTripId) {
    const place = places.find(
      (option) =>
        option.kind === "INSIDE" && option.host.id === entry.insideTripId,
    );
    if (place?.kind !== "INSIDE") {
      return fail({ kind: "NO_ROOM", field: "tripDate", drive: undefined });
    }
    const { host, part } = place;
    if (!km || km < 0) {
      return fail({ kind: "MISSING", field: "km" });
    }
    if (km >= length(host)) {
      return fail({ kind: "TOO_LONG", field: "km", km: length(host) });
    }
    const border =
      part === "first" ? host.odometerStart + km : host.odometerEnd - km;
    return part === "first"
      ? {
          ok: true,
          odometerStart: host.odometerStart,
          odometerEnd: border,
          other: {
            drive: host,
            odometerStart: border,
            odometerEnd: host.odometerEnd,
          },
        }
      : {
          ok: true,
          odometerStart: border,
          odometerEnd: host.odometerEnd,
          other: {
            drive: host,
            odometerStart: host.odometerStart,
            odometerEnd: border,
          },
        };
  }

  const atEnd = places.some(({ kind }) => kind === "END");
  const needed = km ?? 1;
  const gap = places.flatMap((place) =>
    place.kind === "GAP" &&
    (entry.odometerEnd === undefined
      ? place.gap.toKm - place.gap.fromKm >= needed
      : place.gap.fromKm < entry.odometerEnd &&
        entry.odometerEnd <= place.gap.toKm)
      ? [place.gap]
      : [],
  )[0];
  const earliest = places.find(({ kind }) => kind === "BEFORE");
  const start =
    entry.odometerStart ??
    (atEnd
      ? book.lastReading
      : (gap?.fromKm ??
        (earliest?.kind === "BEFORE" && km ? earliest.toKm - km : undefined)));
  if (start === undefined) {
    return atEnd
      ? fail({ kind: "MISSING", field: "odometerStart" })
      : fail({
          kind: "NO_ROOM",
          field: "tripDate",
          drive: book.line.find(({ tripDate }) => tripDate > day),
        });
  }
  const end = entry.odometerEnd ?? (km === undefined ? undefined : start + km);
  const asked: EntryField = km === undefined ? "odometerEnd" : "km";
  if (end === undefined) {
    return fail({ kind: "MISSING", field: asked });
  }
  if (start < 0 || end <= start) {
    return fail({
      kind: "BELOW",
      field: asked,
      km: Math.max(0, start),
      drive: book.line.findLast(({ odometerEnd }) => odometerEnd === start),
    });
  }

  // The next drive starts where this one ends, so it follows a corrected end.
  const own = all.line.find(({ id }) => id === entry.id);
  const neighbour = own && all.line[all.line.indexOf(own) + 1];
  const follower =
    neighbour &&
    end < neighbour.odometerEnd &&
    (end > neighbour.odometerStart ||
      (end !== own.odometerEnd && neighbour.odometerStart === own.odometerEnd))
      ? neighbour
      : undefined;
  const taken = [...book.line, ...book.misfits].find(
    (drive) =>
      drive !== follower &&
      length(drive) > 0 &&
      drive.odometerStart < end &&
      start < drive.odometerEnd,
  );
  if (taken) {
    return fail({
      kind: "TAKEN",
      field:
        taken.odometerEnd <= end && entry.odometerStart !== undefined
          ? "odometerStart"
          : asked,
      drive: taken,
    });
  }
  const before = book.line.findLast(({ odometerEnd }) => odometerEnd <= start);
  const after = book.line.find(
    (drive) => drive === follower || drive.odometerStart >= end,
  );
  if ((before && before.tripDate > day) || (after && after.tripDate < day)) {
    return fail({ kind: "DAY", field: "tripDate", before, after });
  }
  return {
    ok: true,
    odometerStart: start,
    odometerEnd: end,
    ...(follower
      ? {
          other: {
            drive: follower,
            odometerStart: end,
            odometerEnd: follower.odometerEnd,
          },
        }
      : {}),
  };
}

/** Today where the day begins first, so that no time zone is refused. */
export function latestDriveDay(now = Date.now()): string {
  return new Date(now + 14 * 3_600_000).toISOString().slice(0, 10);
}

/** More km than anybody drives in one go: most likely a wrong digit. */
export const LONGEST_DRIVE_KM = 2000;

/** What a tax office asks for and the drive does not say yet. */
export function missingInDrive(drive: {
  business: boolean;
  occasion: string | null | undefined;
  driver: string | null | undefined;
}): ("occasion" | "driver")[] {
  return drive.business
    ? [
        ...(drive.occasion?.trim() ? [] : (["occasion"] as const)),
        ...(drive.driver ? [] : (["driver"] as const)),
      ]
    : [];
}

export interface LogbookTrip extends Pick<
  BookDrive,
  "odometerStart" | "odometerEnd"
> {
  business: boolean;
  fuelLitresMilli: number;
  fuelCostCents: number;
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
    if (trip.business) {
      businessKm += length(trip);
    } else {
      privateKm += length(trip);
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
