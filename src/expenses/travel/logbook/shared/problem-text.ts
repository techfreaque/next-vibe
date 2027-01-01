import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import type { TravelTranslationKey } from "../../i18n";
import type { BookDrive, EntryProblem } from "./book";

const MISSING = {
  tripDate: "errors.validation.description",
  odometerStart: "entry.missingStart",
  odometerEnd: "entry.missingEnd",
  km: "entry.missingKm",
} as const satisfies Record<string, TravelTranslationKey>;

/** Why a drive has no place, in the words the form and the server share. */
export function entryProblemText(
  problem: EntryProblem<BookDrive>,
  locale: CountryLanguage,
): { key: TravelTranslationKey; params?: Record<string, string> } {
  const format = new Intl.NumberFormat(toIntlLocale(locale));
  const km = (value: number): string => format.format(value);
  const day = (drive: BookDrive): string =>
    formatDocDate(drive.tripDate, locale);
  switch (problem.kind) {
    case "MISSING":
      return { key: MISSING[problem.field] };
    case "FUTURE":
      return { key: "entry.future" };
    case "BELOW":
      return problem.drive
        ? {
            key: "entry.below",
            params: { km: km(problem.km), date: day(problem.drive) },
          }
        : { key: "entry.belowStart", params: { km: km(problem.km) } };
    case "TAKEN":
      return {
        key: "entry.taken",
        params: {
          from: km(problem.drive.odometerStart),
          to: km(problem.drive.odometerEnd),
          date: day(problem.drive),
        },
      };
    case "TOO_LONG":
      return { key: "entry.tooLong", params: { km: km(problem.km) } };
    case "NO_ROOM":
      return { key: "entry.noRoom" };
    case "DAY":
      break;
  }
  const { before, after } = problem;
  if (before && after) {
    return {
      key: "entry.dayBetween",
      params: { first: day(before), second: day(after) },
    };
  }
  return before
    ? { key: "entry.dayFrom", params: { date: day(before) } }
    : { key: "entry.dayUntil", params: { date: after ? day(after) : "" } };
}
