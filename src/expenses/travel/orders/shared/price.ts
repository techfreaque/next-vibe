/**
 * What a trip is worth by the country rules, and what the traveller gets back
 * for it. Client-safe: the form shows the same numbers the server stores.
 */

import {
  TravelTransport,
  type TravelTransportDB,
  TripDistanceWay,
  type TripDistanceWayDB,
} from "../../enum";
import type { TravelTranslationKey } from "../../i18n";
import {
  computeMileageCents,
  computePerDiem,
  type PerDiemDay,
  type PerDiemResult,
} from "../../shared/calculator";
import type { TravelProfile } from "../../shared/country-rules";

export interface OrderCalculationInput {
  destinationCountry: string;
  departAt: Date;
  returnAt: Date;
  transport: (typeof TravelTransportDB)[number];
  distanceKm: number;
  breakfasts: number;
  lunches: number;
  dinners: number;
  foreignDailyRateCents: number | null;
}

export type OrderCalculation =
  | {
      ok: true;
      perDiem: PerDiemResult;
      mileageCents: number;
    }
  | {
      ok: false;
      key: TravelTranslationKey;
      params?: Record<string, string>;
    };

/** The km of the whole trip, from what was entered for it or for one way. */
export function wholeDistance(
  km: number | undefined,
  way: (typeof TripDistanceWayDB)[number] | undefined,
): number {
  return (km ?? 0) * (way === TripDistanceWay.ONE_WAY ? 2 : 1);
}

/** The calendar days a trip touches, or nothing while a date is missing. */
export function tripDays(
  departAt: Date | string | undefined,
  returnAt: Date | string | undefined,
): number | undefined {
  if (!departAt || !returnAt) {
    return undefined;
  }
  const [first = 0, last = 0] = [departAt, returnAt].map((at) =>
    Math.floor(new Date(at).getTime() / 86_400_000),
  );
  const days = last - first + 1;
  return days > 0 ? days : undefined;
}

/** Validates the trip facts and prices them with the country rules. */
export function calculateOrder(
  company: { country: string; profile: TravelProfile },
  input: OrderCalculationInput,
): OrderCalculation {
  if (input.returnAt.getTime() <= input.departAt.getTime()) {
    return { ok: false, key: "errors.returnBeforeDeparture" };
  }
  const foreign = input.destinationCountry !== company.country;
  if (foreign && input.foreignDailyRateCents === null) {
    return {
      ok: false,
      key: "errors.foreignRateMissing",
      params: { country: input.destinationCountry },
    };
  }
  const perDiem = computePerDiem(company.profile.travel, {
    departAt: input.departAt,
    returnAt: input.returnAt,
    breakfasts: input.breakfasts,
    lunches: input.lunches,
    dinners: input.dinners,
    foreignDailyRateCents: foreign ? input.foreignDailyRateCents : null,
  });
  const mileageCents = computeMileageCents(
    company.profile.travel,
    input.distanceKm,
    input.transport === TravelTransport.PRIVATE_CAR,
  );
  return { ok: true, perDiem, mileageCents };
}

/** One receipt of the trip: an expense line that is no allowance. */
export interface TripReceipt {
  id: string;
  description: string;
  expenseDate: string;
  amountCents: number;
  /** Paid with company money: shown, but nobody gets it back. */
  companyPaid: boolean;
}

/** What the traveller gets back and every part it is made of. */
export interface TripPayback {
  days: PerDiemDay[];
  perDiemCents: number;
  distanceKm: number;
  mileageCents: number;
  receipts: TripReceipt[];
  /** Their files. One file can hold several receipts. */
  receiptFiles: number;
  totalCents: number;
  advanceCents: number;
  /** Below zero: the advance was higher than the costs. */
  dueCents: number;
}

export function paybackOf(
  parts: Omit<TripPayback, "totalCents" | "dueCents">,
): TripPayback {
  const receiptCents = parts.receipts.reduce(
    (sum, receipt) => sum + (receipt.companyPaid ? 0 : receipt.amountCents),
    0,
  );
  const totalCents = parts.perDiemCents + parts.mileageCents + receiptCents;
  return { ...parts, totalCents, dueCents: totalCents - parts.advanceCents };
}
