import { describe, expect, it } from "bun:test";

import {
  type BookDrive,
  enterDrive,
  missingInDrive,
  placesOn,
  readBook,
  summarizeLogbook,
} from "./book";

const drive = (
  id: string,
  day: number,
  odometerStart: number,
  odometerEnd: number,
): BookDrive => ({
  id,
  tripDate: `2026-12-${String(day).padStart(2, "0")}`,
  odometerStart,
  odometerEnd,
});
const on = (day: number): string => `2026-12-${String(day).padStart(2, "0")}`;
const a = drive("a", 21, 49_950, 50_000);
const b = drive("b", 28, 50_000, 50_100);
const c = drive("c", 29, 50_100, 50_230);
const book = [a, b, c];

describe("the line of a car", () => {
  it("is in order whatever the order of entry, and knows the last reading", () => {
    const read = readBook([c, a, b], null);
    expect(read.line.map(({ id }) => id)).toEqual(["a", "b", "c"]);
    expect(read).toMatchObject({ misfits: [], gaps: [], lastReading: 50_230 });
  });

  it("shows km nobody explained, also before the first drive", () => {
    expect(readBook([b, drive("d", 30, 50_160, 50_200)], 49_900).gaps).toEqual([
      { fromKm: 49_900, toKm: 50_000, before: undefined, after: b },
      {
        fromKm: 50_100,
        toKm: 50_160,
        before: b,
        after: drive("d", 30, 50_160, 50_200),
      },
    ]);
  });

  it("begins with the reading of a car without drives", () => {
    expect(readBook([], 12_000)).toMatchObject({
      lastReading: 12_000,
      gaps: [],
    });
    expect(readBook([], null).lastReading).toBeUndefined();
  });

  it("names the one old drive that fits nowhere, not its neighbours", () => {
    const twice = drive("x", 28, 50_050, 50_090);
    const wrongDay = drive("y", 22, 50_230, 50_300);
    const nothing = drive("z", 29, 50_100, 50_100);
    const read = readBook(
      [...book, twice, wrongDay, nothing, drive("e", 30, 50_300, 50_310)],
      null,
    );
    expect(read.misfits.map(({ id }) => id).toSorted()).toEqual([
      "x",
      "y",
      "z",
    ]);
    // The km of the wrong day are claimed, so nobody has to explain them.
    expect(read.gaps).toEqual([]);
  });
});

describe("a new drive", () => {
  it("needs only its end: it starts where the last one ended", () => {
    expect(
      enterDrive(book, null, { tripDate: on(30), odometerEnd: 50_260 }),
    ).toEqual({ ok: true, odometerStart: 50_230, odometerEnd: 50_260 });
  });

  it("starts a fresh book at the reading of the car, on any day", () => {
    expect(
      enterDrive([], 12_000, { tripDate: on(1), odometerEnd: 12_040 }),
    ).toMatchObject({ ok: true, odometerStart: 12_000 });
  });

  it("asks for the start only when nobody knows it", () => {
    expect(
      enterDrive([], null, { tripDate: on(1), odometerEnd: 12_040 }),
    ).toMatchObject({ problem: { kind: "MISSING", field: "odometerStart" } });
  });

  it("never becomes 0 km and never goes below the last reading", () => {
    for (const odometerEnd of [50_230, 50_100, 0]) {
      expect(
        enterDrive(book, null, { tripDate: on(30), odometerEnd }),
      ).toMatchObject({
        ok: false,
        problem: { kind: "BELOW", km: 50_230, drive: c },
      });
    }
  });

  it("leaves a gap when the dashboard showed more at departure", () => {
    const entry = {
      tripDate: on(30),
      odometerStart: 50_290,
      odometerEnd: 50_300,
    };
    expect(enterDrive(book, null, entry)).toMatchObject({ ok: true });
    expect(
      readBook([...book, drive("d", 30, 50_290, 50_300)], null).gaps,
    ).toMatchObject([{ fromKm: 50_230, toKm: 50_290 }]);
  });

  it("is refused where another drive already has the km", () => {
    expect(
      enterDrive(book, null, {
        tripDate: on(30),
        odometerStart: 50_200,
        odometerEnd: 50_300,
      }),
    ).toMatchObject({
      problem: { kind: "TAKEN", field: "odometerStart", drive: c },
    });
  });
});

describe("a forgotten drive", () => {
  const withGap = [a, drive("g", 28, 50_060, 50_100)];

  it("fills a gap and leaves what is left of it", () => {
    expect(placesOn(readBook(withGap, null), on(23))[0]).toMatchObject({
      kind: "GAP",
      gap: { fromKm: 50_000, toKm: 50_060 },
    });
    expect(enterDrive(withGap, null, { tripDate: on(23), km: 40 })).toEqual({
      ok: true,
      odometerStart: 50_000,
      odometerEnd: 50_040,
    });
  });

  it("is never squeezed in where no km are missing", () => {
    expect(
      enterDrive(book, null, { tripDate: on(23), km: 60 }),
    ).toMatchObject({ problem: { kind: "NO_ROOM", drive: b } });
    expect(
      enterDrive(book, null, {
        tripDate: on(23),
        odometerStart: 50_000,
        odometerEnd: 50_060,
      }),
    ).toMatchObject({ problem: { kind: "TAKEN", drive: b } });
  });

  it("is taken out of the drive its km were counted in", () => {
    const hosts = placesOn(readBook(book, null), on(23)).flatMap((place) =>
      place.kind === "INSIDE" ? [[place.host.id, place.part]] : [],
    );
    expect(hosts).toEqual([
      ["b", "first"],
      ["a", "last"],
    ]);
    expect(
      enterDrive(book, null, { tripDate: on(23), km: 60, insideTripId: "b" }),
    ).toEqual({
      ok: true,
      odometerStart: 50_000,
      odometerEnd: 50_060,
      other: { drive: b, odometerStart: 50_060, odometerEnd: 50_100 },
    });
    expect(
      enterDrive(book, null, { tripDate: on(23), km: 10, insideTripId: "a" }),
    ).toMatchObject({
      odometerStart: 49_990,
      odometerEnd: 50_000,
      other: { odometerStart: 49_950, odometerEnd: 49_990 },
    });
  });

  it("cannot take all km of the other drive, nor those of a far one", () => {
    expect(
      enterDrive(book, null, { tripDate: on(23), km: 100, insideTripId: "b" }),
    ).toMatchObject({ problem: { kind: "TOO_LONG", field: "km", km: 100 } });
    expect(
      enterDrive(book, null, { tripDate: on(23), km: 10, insideTripId: "c" }),
    ).toMatchObject({ ok: false });
  });

  it("before all others lets the book begin earlier", () => {
    expect(
      enterDrive(book, 49_950, { tripDate: on(12), km: 30 }),
    ).toEqual({ ok: true, odometerStart: 49_920, odometerEnd: 49_950 });
  });
});

describe("a correction", () => {
  it("moves the start of the next drive with the end", () => {
    for (const odometerEnd of [50_080, 50_110]) {
      expect(
        enterDrive(book, null, {
          id: "b",
          tripDate: on(28),
          odometerStart: 50_000,
          odometerEnd,
        }),
      ).toEqual({
        ok: true,
        odometerStart: 50_000,
        odometerEnd,
        other: { drive: c, odometerStart: odometerEnd, odometerEnd: 50_230 },
      });
    }
  });

  it("does not touch a next drive that stays where it is", () => {
    const same = { id: "b", odometerStart: 50_000, odometerEnd: 50_100 };
    expect(
      enterDrive(book, null, { ...same, tripDate: on(27) }),
    ).toEqual({ ok: true, odometerStart: 50_000, odometerEnd: 50_100 });
  });

  it("cannot swallow the next drive or leave its days", () => {
    const entry = { id: "b", odometerStart: 50_000, odometerEnd: 50_230 };
    expect(
      enterDrive(book, null, { ...entry, tripDate: on(28) }),
    ).toMatchObject({ problem: { kind: "TAKEN", drive: c } });
    expect(
      enterDrive(book, null, {
        ...entry,
        odometerEnd: 50_100,
        tripDate: on(20),
      }),
    ).toMatchObject({ problem: { kind: "DAY", before: a, after: c } });
  });

  it("gives an old misfit a place like a forgotten drive", () => {
    const old = drive("x", 23, 50_230, 50_250);
    const drives = [...book, old];
    expect(readBook(drives, null).misfits).toEqual([old]);
    const entry = enterDrive(drives, null, {
      id: "x",
      tripDate: on(23),
      km: 20,
      insideTripId: "b",
    });
    expect(entry).toMatchObject({
      ok: true,
      odometerStart: 50_000,
      odometerEnd: 50_020,
    });
  });
});

it("names what the tax office misses, only for business drives", () => {
  expect(
    missingInDrive({ business: true, occasion: " ", driver: null }),
  ).toEqual(["occasion", "driver"]);
  expect(
    missingInDrive({ business: false, occasion: null, driver: null }),
  ).toEqual([]);
});

it("works out the business share", () => {
  const fuel = { fuelLitresMilli: 0, fuelCostCents: 0 };
  expect(
    summarizeLogbook([
      { ...a, ...fuel, odometerEnd: 50_250, business: true },
      { ...b, business: false, fuelLitresMilli: 24_000, fuelCostCents: 4000 },
    ]),
  ).toMatchObject({
    businessKm: 300,
    privateKm: 100,
    businessShareBps: 7500,
    consumptionPer100KmCenti: 600,
  });
});
