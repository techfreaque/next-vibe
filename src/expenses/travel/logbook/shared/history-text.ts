import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import { type TripField, TripPurposeDB } from "../../enum";
import { scopedTranslation } from "../../i18n";

const FIELD_LABELS = {
  tripDate: "fields.tripDate",
  route: "fields.route",
  occasion: "fields.occasion",
  purpose: "fields.tripPurpose",
  odometerStart: "fields.odometerStart",
  odometerEnd: "fields.odometerEnd",
  driver: "fields.driverEmployeeId",
  travelOrder: "fields.travelOrderId",
  fuelLitres: "fields.fuelLitres",
  fuelCost: "fields.fuelCost",
} as const satisfies Record<TripField, string>;

/** Reasons the book gives itself, stored as keys and read in any language. */
export const OWN_REASONS = {
  added: "drive.addedReason",
  split: "drive.splitReason",
  moved: "drive.movedReason",
} as const;

export interface DriveValues {
  tripDate: string;
  route: string;
  occasion: string | null;
  purpose: string;
  odometerStart: number;
  odometerEnd: number;
  driverEmployeeId: string | null;
  travelOrderId: string | null;
  fuelLitres: number;
  fuelCost: number;
}

/** Whether a correction overwrites something. Only adding needs no reason. */
export function replacesEntry(
  saved: DriveValues,
  entered: DriveValues,
): boolean {
  return (
    saved.odometerStart !== entered.odometerStart ||
    saved.odometerEnd !== entered.odometerEnd ||
    (
      [
        "tripDate",
        "route",
        "occasion",
        "purpose",
        "driverEmployeeId",
        "travelOrderId",
        "fuelLitres",
        "fuelCost",
      ] as const
    ).some((field) => Boolean(saved[field]) && saved[field] !== entered[field])
  );
}

/** The history of a drive in words, for its page and for the export. */
export function historyText(locale: CountryLanguage): {
  reason: (reason: string) => string;
  change: (change: {
    field: TripField;
    from: string | null;
    to: string | null;
  }) => string;
} {
  const { t } = scopedTranslation.scopedT(locale);
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  const shown = (field: TripField, value: string | null): string => {
    if (!value) {
      return t("drive.nothing");
    }
    if (field === "tripDate") {
      return formatDocDate(value, locale);
    }
    if (field === "purpose") {
      const purpose = TripPurposeDB.find((option) => option === value);
      return purpose ? t(purpose) : value;
    }
    return field === "odometerStart" ||
      field === "odometerEnd" ||
      field === "fuelLitres" ||
      field === "fuelCost"
      ? number.format(Number(value))
      : value;
  };
  return {
    reason: (reason) => {
      const own = Object.values(OWN_REASONS).find((key) => key === reason);
      return own ? t(own) : reason;
    },
    change: ({ field, from, to }) =>
      `${t(FIELD_LABELS[field])}: ${shown(field, from)} → ${shown(field, to)}`,
  };
}
