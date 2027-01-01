import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { encodeJournalCsv } from "@/chart-of-accounts/reports/journal-export/csv";
import {
  formatCsvAmount,
  slugifyReportCompany,
} from "@/chart-of-accounts/reports/report-csv";

import { scopedTranslation } from "../../i18n";
import type { VehicleLogbookResponse } from "../list/definition";

/** The book as a table for the tax advisor, cancelled drives included. */
export function logbookCsv(
  book: Pick<
    VehicleLogbookResponse,
    "vehicleName" | "plate" | "trips" | "currency"
  >,
  locale: CountryLanguage,
): { filename: string; content: string } | null {
  const { t } = scopedTranslation.scopedT(locale);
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
    ],
    // A book is read from the first drive on.
    book.trips.toReversed().map((trip) => [
      { value: trip.tripDate },
      { value: trip.driverName ?? "" },
      { value: trip.route },
      { value: trip.occasion ?? "" },
      { value: t(trip.purpose) },
      { value: String(trip.odometerStart), numeric: true },
      { value: String(trip.odometerEnd), numeric: true },
      { value: String(trip.km), numeric: true },
      { value: String(trip.fuelLitresMilli / 1000), numeric: true },
      { value: formatCsvAmount(trip.fuelCostCents / 100), numeric: true },
      {
        value: trip.cancelled
          ? t("logbook.cancelled")
          : trip.corrected
            ? t("logbook.corrected")
            : "",
      },
    ]),
  );
  return content === null
    ? null
    : {
        filename: `${slugifyReportCompany(t("logbook.titleShort"))}-${slugifyReportCompany(book.plate ?? book.vehicleName)}.csv`,
        content,
      };
}
