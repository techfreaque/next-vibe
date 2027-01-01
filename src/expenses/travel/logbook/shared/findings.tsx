"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Summary } from "next-vibe/ui/components/summary";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { LogbookIssue } from "../../enum";
import { scopedTranslation } from "../../i18n";
import type { LogbookFindingView } from "./drive-fields";
import { useOpenCar, useOpenDrive } from "./open-drive";

/** One thing to solve at a time: the drives stay in sight. */
const SHOWN_FINDINGS = 1;

/** The day of a drive, with its route when both drives are from one day. */
function driveName(
  drive: LogbookFindingView["trip"],
  { trip, other }: LogbookFindingView,
  locale: CountryLanguage,
): string {
  const day = formatDocDate(drive.tripDate, locale);
  if (drive.isReading) {
    const { t } = scopedTranslation.scopedT(locale);
    return `${day} (${t("logbook.firstReading")})`;
  }
  return trip.tripDate === other.tripDate ? `${day} (${drive.route})` : day;
}

/** Says which km are missing, claimed twice or on the wrong day. */
function findingText(
  finding: LogbookFindingView,
  locale: CountryLanguage,
): string {
  const { kind, fromKm, toKm, trip, other } = finding;
  const { t } = scopedTranslation.scopedT(locale);
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  const gapFromStart = kind === LogbookIssue.GAP && other.isReading;
  const words = {
    from: number.format(fromKm),
    to: number.format(toKm),
    km: number.format(toKm - fromKm),
    first: gapFromStart
      ? formatDocDate(other.tripDate, locale)
      : driveName(other, finding, locale),
    second: driveName(trip, finding, locale),
  };
  return gapFromStart
    ? t("logbook.gapFirst", words)
    : kind === LogbookIssue.GAP
      ? t("logbook.gapText", words)
      : kind === LogbookIssue.OVERLAP
        ? t("logbook.overlapText", words)
        : t("logbook.orderText", words);
}

/** What to check in the book, each with the drives it is about. */
export function LogbookFindings({
  findings,
  car,
  openedTripId,
}: {
  findings: readonly LogbookFindingView[];
  car: { companyId: string | undefined; vehicleId: string | undefined };
  /** The drive whose page this is: it needs no button. */
  openedTripId?: string;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  const openDrive = useOpenDrive();
  const openCar = useOpenCar();
  if (findings.length === 0) {
    return null;
  }
  const enterMissing = (finding: LogbookFindingView): void => {
    void import("../add/definition").then(({ default: def }) =>
      push(def.POST, {
        data: {
          ...car,
          tripDate: new Date(finding.other.tripDate),
          odometerStart: finding.fromKm,
          odometerEnd: finding.toKm,
        },
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const line = (finding: LogbookFindingView): JSX.Element => (
    <Div
      key={`${finding.kind}${finding.trip.id}`}
      className="flex min-w-0 flex-col gap-2 text-sm"
    >
      <Div>{findingText(finding, locale)}</Div>
      {interactive && (
        <Div className="flex flex-wrap gap-2">
          {finding.kind === LogbookIssue.GAP && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => enterMissing(finding)}
            >
              {t("logbook.enterMissing")}
            </Button>
          )}
          {[finding.other, finding.trip].map((drive) =>
            drive.id === openedTripId ? null : (
              <Button
                key={drive.id}
                type="button"
                size="sm"
                variant="outline"
                className="h-auto min-h-8 whitespace-normal"
                onClick={() =>
                  drive.isReading ? openCar(car) : openDrive(drive.id)
                }
              >
                {drive.isReading
                  ? t("trip.openCar")
                  : t("drive.openOn", {
                      date: driveName(drive, finding, locale),
                    })}
              </Button>
            ),
          )}
        </Div>
      )}
    </Div>
  );
  return (
    <ResultBanner variant="warning" title={t("logbook.check")}>
      <Div className="flex min-w-0 flex-col gap-3">
        {findings.slice(0, SHOWN_FINDINGS).map(line)}
        {findings.length > SHOWN_FINDINGS ? (
          <Details>
            <Summary className="cursor-pointer text-sm">
              {t("logbook.showMore", {
                count: findings.length - SHOWN_FINDINGS,
              })}
            </Summary>
            <Div className="mt-3 flex min-w-0 flex-col gap-3">
              {findings.slice(SHOWN_FINDINGS).map(line)}
            </Div>
          </Details>
        ) : null}
      </Div>
    </ResultBanner>
  );
}
