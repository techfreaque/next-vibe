import { describe, expect, it } from "bun:test";

import { readCsv } from "@/finance/spreadsheet";

import { TripPurpose } from "../../enum";
import type { VehicleLogbookResponse } from "../list/definition";
import { logbookCsv } from "./csv";

type Trip = VehicleLogbookResponse["trips"][number];

const drive = (
  tripDate: string,
  odometerStart: number,
  odometerEnd: number,
  cancelled = false,
): Trip => ({
  id: crypto.randomUUID(),
  tripDate,
  driverName: "Alex Example",
  route: "Berlin - Potsdam",
  occasion: "Customer",
  purpose: TripPurpose.BUSINESS,
  odometerStart,
  odometerEnd,
  km: odometerEnd - odometerStart,
  fuelLitresMilli: 0,
  fuelCostCents: 0,
  cancelled,
  fits: true,
  enteredAt: `${tripDate}T10:00:00.000Z`,
  enteredByName: "Alex Example",
  history: [],
});

describe("the logbook as a file", () => {
  it("dates a gap and counts no cancelled km in a total", () => {
    const first = drive("2026-12-01", 100, 150);
    const cancelled = drive("2026-12-03", 150, 230, true);
    const last = drive("2026-12-05", 180, 200);
    const file = logbookCsv(
      {
        car: null,
        currency: "EUR",
        trips: [last, cancelled, first],
        gaps: [{ fromKm: 150, toKm: 180, before: first, after: last }],
      },
      {
        locale: "de-DE",
        companyName: "Example",
        from: undefined,
        to: undefined,
      },
    );
    const rows = readCsv(file?.content ?? "").map((row) =>
      row.map(({ value }) => value),
    );
    const gap = rows.find((row) => row[12] === "Keine Fahrt eingetragen");
    expect(gap?.[0]).toBe("1. Dez. 2026 - 5. Dez. 2026");
    expect(gap?.[9]).toBe("30");
    expect(rows.at(-1)?.slice(7)).toEqual(["70", "0", "30"]);
    expect(file?.filename).toBe("fahrtenbuch-2026-12-01-2026-12-05.csv");
  });
});
