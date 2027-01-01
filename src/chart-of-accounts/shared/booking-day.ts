import { getCountryProfile } from "@/tax/compliance/profiles";
import { calendarDay } from "@/tax/ec-sales/model";

const DAY_MS = 86_400_000;

/**
 * The day a moment books on: the company's local day (time zone of its country
 * profile) as UTC midnight, so that entry, period and document name one day.
 * A value at UTC midnight already is a day and stays.
 */
export function bookingDay(at: Date, country: string | null): Date {
  const time = at.getTime();
  if (!Number.isFinite(time) || time % DAY_MS === 0) {
    return at;
  }
  const day = calendarDay(at, getCountryProfile(country).ecSales.timeZone);
  return new Date(`${day}T00:00:00.000Z`);
}
