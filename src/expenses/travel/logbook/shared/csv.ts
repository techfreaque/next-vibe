import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import { encodeJournalCsv } from "@/chart-of-accounts/reports/journal-export/csv";
import {
  formatCsvAmount,
  slugifyReportCompany,
} from "@/chart-of-accounts/reports/report-csv";

import { TripPurpose } from "../../enum";
import { scopedTranslation } from "../../i18n";
import type { VehicleLogbookResponse } from "../list/definition";
import { missingInDrive } from "./book";
import { bookRows } from "./book-rows";
import { historyText } from "./history-text";
import { missingText } from "./missing-text";

const number = (value: number): { value: string; numeric: true } => ({
  value: String(value),
  numeric: true,
});
const text = (value: string | null | undefined): { value: string } => ({
  value: value ?? "",
});

/**
 * The book as a table for the tax office: cancelled drives, gaps and every
 * change included, because a print-out has to show them like the book does.
 */
export function logbookCsv(
  book: Pick<VehicleLogbookResponse, "car" | "trips" | "gaps" | "currency">,
  locale: CountryLanguage,
): { filename: string; content: string } | null {
  const { t } = scopedTranslation.scopedT(locale);
  const words = historyText(locale);
  const content = encodeJournalCsv(
    [
      t("fields.tripDate"),
      t("fields.driverEmployeeId"),
      t("fields.route"),
      t("fields.occasion"),
      t("fields.tripPurpose"),
      t("fields.odometerStart"),
      t("fields.odometerEnd"),
      t("fields.km"),
      t("fields.fuelLitres"),
      `${t("fields.fuelCost")} (${book.currency})`,
      t("fields.status"),
      t("drive.enteredOn"),
      t("drive.enteredBy"),
      t("drive.history"),
    ],
    // A book is read from the first drive on.
    bookRows(book.trips, book.gaps)
      .toReversed()
      .map(({ trip, gap }) => {
        if (!trip) {
          return [
            text(""),
            text(""),
            text(""),
            text(""),
            text(""),
            number(gap.fromKm),
            number(gap.toKm),
            number(gap.toKm - gap.fromKm),
            text(""),
            text(""),
            text(t("logbook.noEntry")),
            text(""),
            text(""),
            text(""),
          ];
        }
        const missing = missingInDrive({
          business: trip.purpose === TripPurpose.BUSINESS,
          occasion: trip.occasion,
          driver: trip.driverName,
        });
        return [
          text(trip.tripDate),
          text(trip.driverName),
          text(trip.route),
          text(trip.occasion),
          text(t(trip.purpose)),
          number(trip.odometerStart),
          number(trip.odometerEnd),
          number(trip.km),
          number(trip.fuelLitresMilli / 1000),
          {
            value: formatCsvAmount(trip.fuelCostCents / 100),
            numeric: true,
          },
          text(
            trip.cancelled
              ? t("logbook.cancelled")
              : !trip.fits
                ? t("logbook.misfit")
                : missing.length > 0
                  ? t("logbook.missing", {
                      what: missingText(missing, locale),
                    })
                  : trip.history.length > 0
                    ? t("logbook.corrected")
                    : "",
          ),
          text(trip.enteredAt.slice(0, 10)),
          text(trip.enteredByName),
          text(
            trip.history
              .map(({ at, byName, reason, changes }) =>
                [
                  `${formatDocDate(at, locale)}, ${byName ?? t("drive.unknownPerson")}`,
                  ...changes.map(words.change),
                  t("drive.because", { reason: words.reason(reason) }),
                ].join("; "),
              )
              .join(" | "),
          ),
        ];
      }),
  );
  return content === null
    ? null
    : {
        filename: `${slugifyReportCompany(t("logbook.titleShort"))}-${slugifyReportCompany(book.car?.plate ?? "")}.csv`,
        content,
      };
}
