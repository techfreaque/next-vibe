import { describe, expect, it } from "bun:test";

import {
  checkOdometer,
  firstReading,
  fitToDate,
  movedToFit,
  summarizeLogbook,
} from "./odometer";

const drive = (
  id: string,
  tripDate: string,
  odometerStart: number,
  odometerEnd: number,
) => ({ id, tripDate, odometerStart, odometerEnd });

describe("what does not line up in the book", () => {
  it("names km nobody entered and km entered twice, in any order", () => {
    const readings = [
      drive("a", "2026-03-01", 100, 200),
      drive("b", "2026-03-02", 210, 260),
      drive("c", "2026-03-03", 250, 300),
    ];
    const expected = [
      { kind: "GAP", tripId: "b", otherTripId: "a", fromKm: 200, toKm: 210 },
      { kind: "OVERLAP", tripId: "c", otherTripId: "b", fromKm: 250, toKm: 260 },
    ] as const;
    expect(checkOdometer(readings)).toEqual([...expected]);
    expect(checkOdometer(readings.toReversed())).toEqual([...expected]);
  });

  it("a drive entered late closes its gap and accuses no other drive", () => {
    const entered = [
      drive("1", "2026-03-01", 1000, 1100),
      drive("3", "2026-03-03", 1150, 1200),
      drive("4", "2026-03-04", 1200, 1300),
    ];
    expect(checkOdometer(entered)).toEqual([
      { kind: "GAP", tripId: "3", otherTripId: "1", fromKm: 1100, toKm: 1150 },
    ]);
    expect(
      checkOdometer([...entered, drive("2", "2026-03-02", 1100, 1150)]),
    ).toEqual([]);
  });

  it("one long wrong drive is one finding for each drive it covers", () => {
    expect(
      checkOdometer([
        drive("wide", "2026-03-01", 100, 400),
        drive("x", "2026-03-01", 150, 200),
        drive("y", "2026-03-01", 400, 450),
      ]),
    ).toEqual([
      { kind: "OVERLAP", tripId: "x", otherTripId: "wide", fromKm: 150, toKm: 200 },
    ]);
  });

  it("finds a drive whose day contradicts its readings", () => {
    expect(
      checkOdometer([
        drive("late", "2026-12-30", 100, 200),
        drive("early", "2026-12-23", 200, 250),
      ]),
    ).toEqual([
      { kind: "ORDER", tripId: "early", otherTripId: "late", fromKm: 200, toKm: 200 },
    ]);
  });
});

describe("where a drive belongs by its day", () => {
  const book = [
    drive("mon", "2026-03-02", 1000, 1100),
    drive("wed-1", "2026-03-04", 1150, 1180),
    drive("fri", "2026-03-06", 1250, 1300),
  ];

  it("starts a late drive where the car stood that day, not at the end of the book", () => {
    const fit = fitToDate(book, { tripDate: "2026-03-03" });
    expect(fit.expectedStart).toBe(1100);
    expect(fit.after?.id).toBe("wed-1");
    expect(fitToDate(book, { tripDate: "2026-03-09" }).expectedStart).toBe(1300);
  });

  it("goes on after a drive of the same day, without judging their order", () => {
    expect(fitToDate(book, { tripDate: "2026-03-04" }).expectedStart).toBe(1180);
    const earlierThatDay = fitToDate(book, {
      tripDate: "2026-03-04",
      odometerStart: 1100,
      odometerEnd: 1150,
    });
    expect(earlierThatDay.conflict).toBeUndefined();
  });

  it("starts after that day's last drive, also where the book contradicts itself", () => {
    const wrong = [
      drive("erfurt", "2026-12-28", 10_390, 10_990),
      drive("next", "2026-12-30", 10_000, 10_042),
    ];
    expect(fitToDate(wrong, { tripDate: "2026-12-28" }).expectedStart).toBe(
      10_990,
    );
  });

  it("suggests nothing between two days that contradict each other", () => {
    const wrong = [
      drive("potsdam", "2026-12-23", 10_352, 10_390),
      drive("next", "2026-12-30", 10_000, 10_042),
    ];
    expect(fitToDate(wrong, { tripDate: "2026-12-25" })).toMatchObject({
      clash: true,
      expectedStart: undefined,
      expectedEnd: undefined,
      previous: { id: "potsdam" },
      next: { id: "next" },
    });
  });

  it("fills the km missing earlier that day when nothing fits after it", () => {
    const fit = fitToDate(
      [
        drive("before", "2026-03-02", 1000, 1100),
        drive("noon", "2026-03-04", 1150, 1180),
        drive("after", "2026-03-06", 1180, 1300),
      ],
      { tripDate: "2026-03-04" },
    );
    expect(fit).toMatchObject({
      expectedStart: 1100,
      expectedEnd: 1150,
      previous: { id: "before" },
      next: { id: "noon" },
    });
  });

  it("names the drive its suggested start comes from, also on the same day", () => {
    const fit = fitToDate(
      [
        drive("earlier", "2026-12-22", 970, 1000),
        drive("there", "2026-12-28", 1000, 1040),
        drive("back", "2026-12-28", 1040, 1085),
      ],
      { tripDate: "2026-12-28" },
    );
    expect(fit.expectedStart).toBe(1085);
    expect(fit.previous?.id).toBe("back");
  });

  it("names the neighbours of the entered start, not the last drive of the day", () => {
    const day = [
      drive("yesterday", "2026-12-27", 900, 950),
      drive("noon", "2026-12-28", 1000, 1050),
    ];
    const entered = { tripDate: "2026-12-28", odometerStart: 950 };
    expect(fitToDate(day, entered)).toMatchObject({
      previous: { id: "yesterday" },
      next: { id: "noon" },
    });
    expect(
      fitToDate(day, { ...entered, odometerStart: 1050 }).previous?.id,
    ).toBe("noon");
  });

  it("starts a new car at the reading it was added with", () => {
    const start = firstReading({
      id: "car",
      firstOdometer: 12_000,
      firstOdometerOn: "2026-12-20",
    });
    expect(fitToDate(start, { tripDate: "2026-12-20" }).expectedStart).toBe(
      12_000,
    );
    // The first drive on the day the car was added comes after its reading.
    const first = fitToDate(start, {
      tripDate: "2026-12-20",
      odometerStart: 12_000,
      odometerEnd: 12_080,
    });
    expect(first.previous?.id).toBe("car");
    expect(first.next).toBeUndefined();
    expect(first.conflict).toBeUndefined();
    expect(
      checkOdometer([...start, drive("first", "2026-12-21", 12_000, 12_080)]),
    ).toEqual([]);
    expect(
      checkOdometer([...start, drive("first", "2026-12-21", 12_030, 12_080)]),
    ).toMatchObject([{ kind: "GAP", otherTripId: "car", fromKm: 12_000 }]);
    expect(
      firstReading({ id: "old", firstOdometer: null, firstOdometerOn: null }),
    ).toEqual([]);
  });

  it("ends a drive before all others where the first one starts", () => {
    for (const [first, day] of [
      [10_000, "2026-12-22"],
      [1000, "2026-12-27"],
    ] as const) {
      const fit = fitToDate(
        [
          drive("first", "2026-12-28", first, first + 50),
          drive("newest", "2026-12-30", first + 50, first + 390),
        ],
        { tripDate: day },
      );
      expect(fit.expectedStart).toBeUndefined();
      expect(fit.expectedEnd).toBe(first);
    }
  });

  it("knows nothing about a car without drives", () => {
    const fit = fitToDate([], { tripDate: "2026-03-04" });
    expect(fit.expectedStart).toBeUndefined();
    expect(fit.expectedEnd).toBeUndefined();
  });

  it("names km that two drives of one day would both claim", () => {
    const day = [drive("erfurt", "2026-12-28", 1000, 1600)];
    const second = { tripDate: "2026-12-28" };
    expect(
      fitToDate(day, { ...second, odometerStart: 1000, odometerEnd: 1050 })
        .conflict,
    ).toMatchObject({ kind: "BEFORE", with: { id: "erfurt" } });
    expect(
      fitToDate(day, { ...second, odometerStart: 950, odometerEnd: 1050 })
        .conflict,
    ).toMatchObject({ kind: "AFTER", with: { id: "erfurt" } });
    expect(
      fitToDate(day, { ...second, odometerStart: 1600, odometerEnd: 1650 })
        .conflict,
    ).toBeUndefined();
  });

  it("names the drive the readings contradict", () => {
    const entered = { tripDate: "2026-03-03", odometerStart: 1100 };
    expect(
      fitToDate(book, { ...entered, odometerStart: 1090 }).conflict,
    ).toMatchObject({ kind: "BEFORE", with: { id: "mon" } });
    expect(
      fitToDate(book, { ...entered, odometerEnd: 1160 }).conflict,
    ).toMatchObject({ kind: "AFTER", with: { id: "wed-1" } });
    expect(
      fitToDate(book, { ...entered, odometerEnd: 1150 }).conflict,
    ).toBeUndefined();
  });

  it("does not compare a corrected drive with itself", () => {
    expect(
      fitToDate(book, {
        id: "mon",
        tripDate: "2026-03-05",
        odometerStart: 1180,
        odometerEnd: 1250,
      }).conflict,
    ).toBeUndefined();
  });
});

it("moves a whole drive to where its day allows it", () => {
  const next = drive("next", "2026-12-30", 10_000, 10_042);
  expect(
    movedToFit({ kind: "AFTER", with: next }, 10_352, 10_390),
  ).toEqual({ odometerStart: 9962, odometerEnd: 10_000 });
  expect(movedToFit({ kind: "AFTER", with: next }, 9990, 10_010)).toEqual({
    odometerStart: 9990,
    odometerEnd: 10_000,
  });
  expect(
    movedToFit({ kind: "BEFORE", with: next }, 9000, 9100),
  ).toEqual({ odometerStart: 10_042, odometerEnd: 10_142 });
});

it("works out the business share", () => {
  const fuel = { fuelLitresMilli: 0, fuelCostCents: 0 };
  const summary = summarizeLogbook([
    { ...fuel, id: "a", odometerStart: 100, odometerEnd: 250, business: true },
    { ...fuel, id: "b", odometerStart: 250, odometerEnd: 300, business: false },
  ]);
  expect(summary.businessKm).toBe(150);
  expect(summary.businessShareBps).toBe(7500);
});
