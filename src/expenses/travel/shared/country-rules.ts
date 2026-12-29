/**
 * Country rules for travel allowances and the company-car motor tax.
 *
 * Every amount is a DRAFT for accountant review and carries its legal basis
 * and the day it applies from. Countries without an entry get a "not
 * configured" state, never a borrowed default. Client-safe (pure data).
 */

export interface PerDiemTier {
  /** The tier applies when the day's travel time is above this many hours. */
  aboveHours: number;
  amountCents: number;
}

export interface TravelRules {
  validFrom: string;
  /**
   * CALENDAR_DAY: one allowance per calendar day of the trip.
   * ROLLING_24H: one allowance per started 24 hours from departure.
   */
  dayModel: "CALENDAR_DAY" | "ROLLING_24H";
  /**
   * TIERS: the highest tier the hours exceed.
   * HOURLY: perHourCents for every started hour once above minHours,
   * capped at fullDayCents.
   */
  amountModel:
    | { kind: "TIERS"; tiers: readonly PerDiemTier[] }
    | { kind: "HOURLY"; minHours: number; perHourCents: number };
  /** Rate of a full travel day, the base for foreign scaling. */
  fullDayCents: number;
  /**
   * Multi-day trips: arrival and departure day get this amount without an
   * hours test (DE). Null: the tiers decide.
   */
  partialDayOnMultiDayCents: number | null;
  /**
   * Cut per provided meal in percent. FULL_DAY: of fullDayCents,
   * DAY: of that day's allowance. A day never goes below zero.
   */
  mealCut: {
    base: "FULL_DAY" | "DAY";
    breakfastPercent: number;
    lunchPercent: number;
    dinnerPercent: number;
  };
  /** Private car used for business, per km. */
  mileagePerKmCents: number;
  legalBasis: string;
}

export interface MotorTaxAgeStep {
  /** Vehicle age in months since first registration, inclusive lower bound. */
  fromMonths: number;
  /** Exclusive upper bound, null = open. */
  toMonths: number | null;
  /** Negative = reduction, positive = increase, in percent of the base. */
  percent: number;
}

export interface MotorTaxRules {
  /** Percent of the base for alternative drives (negative = reduction). */
  fuelPercent: Partial<Record<FuelKey, number>>;
  /** Fuels that pay no motor tax at all. */
  exemptFuels: readonly FuelKey[];
  ageSteps: readonly MotorTaxAgeStep[];
  /** Tax counts for each calendar month the car was used for business. */
  proration: "STARTED_MONTH";
  /** Return and payment due: month and day of the following year. */
  dueMonth: number;
  dueDay: number;
  /** Advances for the next year: above this yearly tax quarterly, above the second monthly. */
  advanceQuarterlyAboveCents: number;
  advanceMonthlyAboveCents: number;
  legalBasis: string;
}

export type FuelKey =
  | "PETROL"
  | "DIESEL"
  | "HYBRID"
  | "PLUG_IN_HYBRID"
  | "ELECTRIC"
  | "GAS";

export interface TravelProfile {
  id: string;
  country: string;
  currency: "EUR";
  draft: true;
  travel: TravelRules;
  /** Null: the country levies motor tax without a company return. */
  motorTax: MotorTaxRules | null;
}

const SK: TravelProfile = {
  id: "SK_TRAVEL_DRAFT_2026",
  country: "SK",
  currency: "EUR",
  draft: true,
  travel: {
    validFrom: "2023-05-01",
    dayModel: "CALENDAR_DAY",
    amountModel: {
      kind: "TIERS",
      tiers: [
        { aboveHours: 18, amountCents: 1740 },
        { aboveHours: 12, amountCents: 1160 },
        { aboveHours: 5, amountCents: 780 },
      ],
    },
    fullDayCents: 1740,
    partialDayOnMultiDayCents: null,
    mealCut: {
      base: "DAY",
      breakfastPercent: 25,
      lunchPercent: 40,
      dinnerPercent: 35,
    },
    mileagePerKmCents: 27,
    legalBasis: "Zákon 283/2002 Z. z. § 5, § 7; opatrenie MPSVR",
  },
  motorTax: {
    fuelPercent: { HYBRID: -50, PLUG_IN_HYBRID: -50, GAS: -50 },
    exemptFuels: ["ELECTRIC"],
    ageSteps: [
      { fromMonths: 0, toMonths: 36, percent: -25 },
      { fromMonths: 36, toMonths: 72, percent: -20 },
      { fromMonths: 72, toMonths: 108, percent: -15 },
      { fromMonths: 144, toMonths: 156, percent: 10 },
      { fromMonths: 156, toMonths: null, percent: 20 },
    ],
    proration: "STARTED_MONTH",
    dueMonth: 1,
    dueDay: 31,
    advanceQuarterlyAboveCents: 70_000,
    advanceMonthlyAboveCents: 830_000,
    legalBasis: "Zákon 361/2014 Z. z. § 4, § 8, § 10, § 11",
  },
};

const DE: TravelProfile = {
  id: "DE_TRAVEL_DRAFT_2026",
  country: "DE",
  currency: "EUR",
  draft: true,
  travel: {
    validFrom: "2020-01-01",
    dayModel: "CALENDAR_DAY",
    amountModel: {
      kind: "TIERS",
      tiers: [
        { aboveHours: 23.99, amountCents: 2800 },
        { aboveHours: 8, amountCents: 1400 },
      ],
    },
    fullDayCents: 2800,
    partialDayOnMultiDayCents: 1400,
    mealCut: {
      base: "FULL_DAY",
      breakfastPercent: 20,
      lunchPercent: 40,
      dinnerPercent: 40,
    },
    mileagePerKmCents: 30,
    legalBasis: "§ 9 Abs. 4a EStG, § 3 Nr. 13 und 16 EStG, BRKG",
  },
  motorTax: null,
};

const AT: TravelProfile = {
  id: "AT_TRAVEL_DRAFT_2026",
  country: "AT",
  currency: "EUR",
  draft: true,
  travel: {
    validFrom: "2025-01-01",
    dayModel: "ROLLING_24H",
    amountModel: { kind: "HOURLY", minHours: 3, perHourCents: 250 },
    fullDayCents: 3000,
    partialDayOnMultiDayCents: null,
    mealCut: {
      base: "FULL_DAY",
      breakfastPercent: 0,
      lunchPercent: 50,
      dinnerPercent: 50,
    },
    mileagePerKmCents: 50,
    legalBasis: "§ 26 Z 4 EStG 1988",
  },
  motorTax: null,
};

const PROFILES: Partial<Record<string, TravelProfile>> = { SK, DE, AT };

export function getTravelProfile(
  country: string | null | undefined,
): TravelProfile | null {
  if (!country) {
    return null;
  }
  return PROFILES[country.trim().toUpperCase()] ?? null;
}
