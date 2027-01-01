/**
 * Pure travel, logbook and motor tax math. No database, no I/O.
 * Timestamps are wall-clock times stored without zone, read with UTC getters.
 */

import type { FuelKey, MotorTaxRules, TravelRules } from "./country-rules";

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

export interface PerDiemDay {
  /** ISO date of the calendar day or of the start of the 24 h block. */
  day: string;
  hours: number;
  allowanceCents: number;
  mealCutCents: number;
  amountCents: number;
}

export interface PerDiemInput {
  departAt: Date;
  returnAt: Date;
  breakfasts: number;
  lunches: number;
  dinners: number;
  /** Foreign trips: full-day rate of the destination, scales every day. */
  foreignDailyRateCents: number | null;
}

export interface PerDiemResult {
  days: PerDiemDay[];
  totalCents: number;
  /** Provided meals that found no travel day to reduce. */
  unusedMeals: number;
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function roundHours(ms: number): number {
  return Math.round((ms / HOUR_MS) * 100) / 100;
}

function segments(
  rules: TravelRules,
  departAt: Date,
  returnAt: Date,
): { day: string; ms: number }[] {
  const result: { day: string; ms: number }[] = [];
  const end = returnAt.getTime();
  if (rules.dayModel === "ROLLING_24H") {
    for (let start = departAt.getTime(); start < end; start += DAY_MS) {
      result.push({
        day: isoDay(new Date(start)),
        ms: Math.min(DAY_MS, end - start),
      });
    }
    return result;
  }
  let cursor = departAt.getTime();
  while (cursor < end) {
    const date = new Date(cursor);
    const midnight = Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate() + 1,
    );
    const stop = Math.min(midnight, end);
    result.push({ day: isoDay(date), ms: stop - cursor });
    cursor = stop;
  }
  return result;
}

function allowanceFor(
  rules: TravelRules,
  hours: number,
  isEdgeOfMultiDay: boolean,
): number {
  if (isEdgeOfMultiDay && rules.partialDayOnMultiDayCents !== null) {
    return rules.partialDayOnMultiDayCents;
  }
  const model = rules.amountModel;
  if (model.kind === "HOURLY") {
    if (hours <= model.minHours) {
      return 0;
    }
    return Math.min(rules.fullDayCents, Math.ceil(hours) * model.perHourCents);
  }
  const tier = model.tiers.find((candidate) => hours > candidate.aboveHours);
  return tier?.amountCents ?? 0;
}

export function computePerDiem(
  rules: TravelRules,
  input: PerDiemInput,
): PerDiemResult {
  const parts = segments(rules, input.departAt, input.returnAt);
  const multiDay = parts.length > 1;
  const scale =
    input.foreignDailyRateCents !== null && rules.fullDayCents > 0
      ? input.foreignDailyRateCents / rules.fullDayCents
      : 1;
  let breakfasts = Math.max(0, input.breakfasts);
  let lunches = Math.max(0, input.lunches);
  let dinners = Math.max(0, input.dinners);
  const days: PerDiemDay[] = parts.map((part, index) => {
    const hours = roundHours(part.ms);
    const edge = multiDay && (index === 0 || index === parts.length - 1);
    const allowanceCents = Math.round(allowanceFor(rules, hours, edge) * scale);
    if (allowanceCents === 0) {
      return {
        day: part.day,
        hours,
        allowanceCents,
        mealCutCents: 0,
        amountCents: 0,
      };
    }
    const base =
      rules.mealCut.base === "FULL_DAY"
        ? Math.round(rules.fullDayCents * scale)
        : allowanceCents;
    let cut = 0;
    if (breakfasts > 0) {
      cut += Math.round((base * rules.mealCut.breakfastPercent) / 100);
      breakfasts -= 1;
    }
    if (lunches > 0) {
      cut += Math.round((base * rules.mealCut.lunchPercent) / 100);
      lunches -= 1;
    }
    if (dinners > 0) {
      cut += Math.round((base * rules.mealCut.dinnerPercent) / 100);
      dinners -= 1;
    }
    const mealCutCents = Math.min(cut, allowanceCents);
    return {
      day: part.day,
      hours,
      allowanceCents,
      mealCutCents,
      amountCents: allowanceCents - mealCutCents,
    };
  });
  return {
    days,
    totalCents: days.reduce((sum, day) => sum + day.amountCents, 0),
    unusedMeals: breakfasts + lunches + dinners,
  };
}

/** Only a private car used for business is paid per km. */
export function computeMileageCents(
  rules: TravelRules,
  distanceKm: number,
  privateCar: boolean,
): number {
  return privateCar
    ? Math.max(0, Math.round(distanceKm)) * rules.mileagePerKmCents
    : 0;
}

// ---------------------------------------------------------------------------
// Vehicle logbook
// ---------------------------------------------------------------------------

export interface LogbookTrip {
  id: string;
  odometerStart: number;
  odometerEnd: number;
  business: boolean;
  fuelLitresMilli: number;
  fuelCostCents: number;
}

export type OdometerReading = Pick<
  LogbookTrip,
  "id" | "odometerStart" | "odometerEnd"
>;

export interface LogbookFinding {
  kind: "GAP" | "OVERLAP";
  tripId: string;
  /** The km nobody logged, or that two trips claim. */
  fromKm: number;
  toKm: number;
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

/**
 * The end reading of one trip must be the start reading of the next. A gap
 * means unlogged km, an overlap means two trips claim the same km. The next
 * trip is the next one on the odometer, not by date: a trip entered late or
 * with a wrong date still has its place between the readings.
 */
export function checkOdometer(
  readings: readonly OdometerReading[],
): LogbookFinding[] {
  const findings: LogbookFinding[] = [];
  let reached: number | null = null;
  for (const trip of readings.toSorted(
    (a, b) =>
      a.odometerStart - b.odometerStart || a.odometerEnd - b.odometerEnd,
  )) {
    if (reached !== null && trip.odometerStart > reached) {
      findings.push({
        kind: "GAP",
        tripId: trip.id,
        fromKm: reached,
        toKm: trip.odometerStart,
      });
    }
    const claimedTo = Math.min(reached ?? 0, trip.odometerEnd);
    if (claimedTo > trip.odometerStart) {
      findings.push({
        kind: "OVERLAP",
        tripId: trip.id,
        fromKm: trip.odometerStart,
        toKm: claimedTo,
      });
    }
    reached = Math.max(reached ?? 0, trip.odometerEnd);
  }
  return findings;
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

// ---------------------------------------------------------------------------
// Motor vehicle tax
// ---------------------------------------------------------------------------

export interface MotorTaxVehicleInput {
  assetId: string;
  name: string;
  plate: string;
  fuel: FuelKey;
  firstRegistration: string;
  businessUseFrom: string;
  businessUseTo: string | null;
  annualTaxBaseCents: number | null;
}

export interface MotorTaxVehicleRow {
  assetId: string;
  name: string;
  plate: string;
  months: number;
  ageMonths: number;
  agePercent: number;
  fuelPercent: number;
  exempt: boolean;
  missingBase: boolean;
  annualTaxBaseCents: number;
  taxCents: number;
}

export interface MotorTaxResult {
  rows: MotorTaxVehicleRow[];
  totalCents: number;
  dueDate: string;
  nextYearFrequency: "NONE" | "QUARTERLY" | "MONTHLY";
  nextYearInstalments: {
    number: number;
    dueDate: string;
    amountCents: number;
  }[];
}

function monthIndex(iso: string): number {
  return Number(iso.slice(0, 4)) * 12 + Number(iso.slice(5, 7)) - 1;
}

/** Calendar months of `year` with at least one day of business use. */
export function businessMonths(
  year: number,
  from: string,
  to: string | null,
): number {
  const first = Math.max(monthIndex(from), year * 12);
  const last = Math.min(to ? monthIndex(to) : year * 12 + 11, year * 12 + 11);
  return Math.max(0, last - first + 1);
}

function lastDayOfMonth(year: number, month: number): string {
  return isoDay(new Date(Date.UTC(year, month, 0)));
}

export function computeMotorTax(
  rules: MotorTaxRules,
  year: number,
  vehicles: readonly MotorTaxVehicleInput[],
): MotorTaxResult {
  const rows = vehicles
    .map((vehicle): MotorTaxVehicleRow => {
      const months = businessMonths(
        year,
        vehicle.businessUseFrom,
        vehicle.businessUseTo,
      );
      // Age at the start of the tax year (months since first registration).
      const ageMonths = Math.max(
        0,
        year * 12 - monthIndex(vehicle.firstRegistration),
      );
      const step = rules.ageSteps.find(
        (candidate) =>
          ageMonths >= candidate.fromMonths &&
          (candidate.toMonths === null || ageMonths < candidate.toMonths),
      );
      const agePercent = step?.percent ?? 0;
      const fuelPercent = rules.fuelPercent[vehicle.fuel] ?? 0;
      const exempt = rules.exemptFuels.includes(vehicle.fuel);
      const base = vehicle.annualTaxBaseCents ?? 0;
      const adjusted = Math.round(
        (base * (100 + agePercent) * (100 + fuelPercent)) / 10_000,
      );
      const taxCents = exempt ? 0 : Math.round((adjusted * months) / 12);
      return {
        assetId: vehicle.assetId,
        name: vehicle.name,
        plate: vehicle.plate,
        months,
        ageMonths,
        agePercent,
        fuelPercent,
        exempt,
        missingBase: !exempt && vehicle.annualTaxBaseCents === null,
        annualTaxBaseCents: base,
        taxCents,
      };
    })
    .filter((row) => row.months > 0);
  const totalCents = rows.reduce((sum, row) => sum + row.taxCents, 0);
  const nextYear = year + 1;
  const frequency =
    totalCents > rules.advanceMonthlyAboveCents
      ? "MONTHLY"
      : totalCents > rules.advanceQuarterlyAboveCents
        ? "QUARTERLY"
        : "NONE";
  const count =
    frequency === "MONTHLY" ? 12 : frequency === "QUARTERLY" ? 4 : 0;
  const instalments: MotorTaxResult["nextYearInstalments"] = [];
  const share = count > 0 ? Math.floor(totalCents / count) : 0;
  for (let index = 0; index < count; index += 1) {
    const month = frequency === "MONTHLY" ? index + 1 : (index + 1) * 3;
    instalments.push({
      number: index + 1,
      dueDate: lastDayOfMonth(nextYear, month),
      amountCents:
        index === count - 1 ? totalCents - share * (count - 1) : share,
    });
  }
  return {
    rows,
    totalCents,
    dueDate: `${nextYear}-${String(rules.dueMonth).padStart(2, "0")}-${String(rules.dueDay).padStart(2, "0")}`,
    nextYearFrequency: frequency,
    nextYearInstalments: instalments,
  };
}
