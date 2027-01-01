import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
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

type Cell = { value: string; numeric?: boolean };

const number = (value: number | null): Cell => ({
  value: value === null ? "" : String(value),
  numeric: true,
});
const text = (value: string | null | undefined): Cell => ({
  value: value ?? "",
});

/**
 * The book as a file for the tax office: whose car and which period, the
 * totals, then every drive, gap, cancellation and change, oldest first.
 */
export function logbookCsv(
  book: Pick<VehicleLogbookResponse, "car" | "trips" | "gaps" | "currency">,
  {
    locale,
    companyName,
    from,
    to,
  }: {
    locale: CountryLanguage;
    companyName: string | undefined;
    /** The chosen period. Without one it is the book's first and last day. */
    from: Date | undefined;
    to: Date | undefined;
  },
): { filename: string; content: string } | null {
  const { t } = scopedTranslation.scopedT(locale);
  const words = historyText(locale);
  const intlLocale = toIntlLocale(locale);
  const count = new Intl.NumberFormat(intlLocale);
  const when = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "short",
    timeStyle: "short",
  });
  // A book is read from the first drive on.
  const rows = bookRows(book.trips, book.gaps).toReversed();
  const counted = book.trips.filter((trip) => !trip.cancelled);
  const sum = (business: boolean): number =>
    counted
      .filter((trip) => (trip.purpose === TripPurpose.BUSINESS) === business)
      .reduce((total, { km }) => total + km, 0);
  const business = sum(true);
  const privateKm = sum(false);
  const gapKm = book.gaps.reduce(
    (total, { fromKm, toKm }) => total + toKm - fromKm,
    0,
  );
  const share =
    business + privateKm === 0
      ? ""
      : `${new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 1 }).format((business / (business + privateKm)) * 100)} %`;
  const days = counted.map(({ tripDate }) => tripDate).toSorted();
  const first = from ? from.toISOString().slice(0, 10) : days.at(0);
  const last = to ? to.toISOString().slice(0, 10) : days.at(-1);
  const readings = [
    ...counted.flatMap((trip) => [trip.odometerStart, trip.odometerEnd]),
    ...book.gaps.flatMap((gap) => [gap.fromKm, gap.toKm]),
  ];

  const heading: Cell[][] = [
    [text(t("fields.companyId")), text(companyName)],
    [text(t("fields.vehicleId")), text(book.car?.name)],
    [text(t("fields.plate")), text(book.car?.plate)],
    [
      text(t("logbook.period")),
      text(
        first && last
          ? `${formatDocDate(first, locale)} - ${formatDocDate(last, locale)}`
          : "",
      ),
    ],
    [
      text(t("file.readingStart")),
      number(readings.length > 0 ? Math.min(...readings) : null),
    ],
    [
      text(t("file.readingEnd")),
      number(readings.length > 0 ? Math.max(...readings) : null),
    ],
    [text(t("fields.businessKm")), number(business)],
    [text(t("fields.privateKm")), number(privateKm)],
    [text(t("logbook.noEntry")), number(gapKm)],
    [text(t("file.share")), text(share)],
    [text(t("file.created")), text(new Date().toISOString().slice(0, 10))],
    [text(t("file.noteCancelled"))],
    [text(t("file.noteGaps"))],
    [text("")],
  ];

  const columns = [
    t("fields.tripDate"),
    t("fields.driverEmployeeId"),
    t("fields.route"),
    t("fields.occasion"),
    t("fields.tripPurpose"),
    t("fields.odometerStart"),
    t("fields.odometerEnd"),
    t("fields.businessKm"),
    t("fields.privateKm"),
    t("logbook.noEntry"),
    t("fields.fuelLitres"),
    `${t("fields.fuelCost")} (${book.currency})`,
    t("fields.status"),
    t("drive.enteredOn"),
    t("drive.enteredBy"),
    t("drive.history"),
  ];

  const lines = rows.map(({ trip, gap }): Cell[] => {
    if (!trip) {
      const day = gap.before?.tripDate ?? gap.after?.tripDate;
      const until = gap.after?.tripDate ?? day;
      return [
        // One day is a date; a span is written out.
        text(
          day && until && day !== until
            ? `${formatDocDate(day, locale)} - ${formatDocDate(until, locale)}`
            : day,
        ),
        text(""),
        text(""),
        text(""),
        text(""),
        number(gap.fromKm),
        number(gap.toKm),
        number(null),
        number(null),
        number(gap.toKm - gap.fromKm),
        number(null),
        number(null),
        text(t("file.noDrive")),
      ];
    }
    const isBusiness = trip.purpose === TripPurpose.BUSINESS;
    const missing = missingInDrive({
      business: isBusiness,
      occasion: trip.occasion,
      driver: trip.driverName,
    });
    const km = (mine: boolean): Cell =>
      number(!trip.cancelled && isBusiness === mine ? trip.km : null);
    return [
      text(trip.tripDate),
      text(trip.driverName),
      text(trip.route),
      text(trip.occasion),
      text(t(trip.purpose)),
      number(trip.odometerStart),
      number(trip.odometerEnd),
      km(true),
      km(false),
      number(null),
      number(trip.fuelLitresMilli ? trip.fuelLitresMilli / 1000 : null),
      {
        value: trip.fuelCostCents
          ? formatCsvAmount(trip.fuelCostCents / 100)
          : "",
        numeric: true,
      },
      text(
        trip.cancelled
          ? t("file.cancelled", { km: count.format(trip.km) })
          : !trip.fits
            ? t("logbook.misfit")
            : missing.length > 0
              ? t("logbook.missing", { what: missingText(missing, locale) })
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
              `${when.format(new Date(at))}, ${byName ?? t("drive.unknownPerson")}`,
              ...changes.map(words.change),
              t("drive.because", { reason: words.reason(reason) }),
            ].join("; "),
          )
          .join(" | "),
      ),
    ];
  });

  const total: Cell[] = [
    text(t("file.total")),
    text(""),
    text(""),
    text(""),
    text(""),
    number(null),
    number(null),
    number(business),
    number(privateKm),
    number(gapKm),
  ];

  const content = encodeJournalCsv(
    [t("logbook.title")],
    [...heading, columns.map(text), ...lines, total],
  );
  return content === null
    ? null
    : {
        filename: `${[t("logbook.titleShort"), book.car?.plate, first, last]
          .filter(Boolean)
          .map((part) => slugifyReportCompany(part))
          .join("-")}.csv`,
        content,
      };
}
