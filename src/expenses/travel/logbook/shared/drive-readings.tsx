"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { ChoiceCards } from "next-vibe/ui/components/choice-cards";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import type { JSX } from "react";

import { scopedTranslation } from "../../i18n";
import type update from "../[tripId]/update/definition";
import { LONGEST_DRIVE_KM } from "./book";
import type { driveRequestFields } from "./drive-fields";
import type { DriveEntryState, PlaceOption } from "./use-drive-entry";

type PlaceCard = { value: string; title: string; hint?: string };

/** More places than this are a list to open, not a wall of cards. */
const MOST_CARDS = 4;

/** Where the drive goes: cards, or one box on a day with many drives. */
function PlaceChoice({
  label,
  value,
  cards,
  onChange,
}: {
  label: string;
  value: string | undefined;
  cards: PlaceCard[];
  onChange: (key: string) => void;
}): JSX.Element {
  if (cards.length <= MOST_CARDS) {
    return (
      <ChoiceCards
        id="drive-place"
        label={label}
        value={value}
        options={cards}
        onChange={onChange}
      />
    );
  }
  return (
    <Div className="flex min-w-0 flex-col gap-1.5">
      <Label className="flex min-h-6 items-center">{label}</Label>
      <Select value={value ?? ""} onValueChange={onChange}>
        <SelectTrigger
          aria-label={label}
          className="h-10 min-w-0 [&>span]:truncate [&>svg]:shrink-0"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {cards.map((card) => (
            <SelectItem key={card.value} value={card.value}>
              {[card.title, card.hint].filter(Boolean).join(" · ")}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Div>
  );
}

function SmallButton({
  text,
  onClick,
}: {
  text: string;
  onClick: () => void;
}): JSX.Element {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="h-auto min-h-9 self-start whitespace-normal text-start"
      onClick={onClick}
    >
      {text}
    </Button>
  );
}

/** When the drive was and how far it went: its place in the book. */
export function DriveReadings({
  fields: c,
  state,
}: {
  fields: typeof driveRequestFields;
  state: DriveEntryState;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const form = useWidgetForm<typeof update.POST>();
  const format = new Intl.NumberFormat(toIntlLocale(locale));
  const number = (value: number): string => format.format(value);
  const day = (drive: { tripDate: string }): string =>
    formatDocDate(drive.tripDate, locale);
  const { shape, lastReading, readBy, openedGap, entry, gapsBeside } = state;
  const noGap = !state.places.some(({ place }) => place?.kind === "GAP");
  const onlyInside = state.places.every(
    ({ place }) => place?.kind === "INSIDE",
  );

  const card = ({ key, place }: PlaceOption): PlaceCard => {
    if (!place) {
      return {
        value: key,
        title: t("entry.placeManual"),
        hint: t("entry.placeManualHint"),
      };
    }
    switch (place.kind) {
      case "END":
        return {
          value: key,
          title: t("entry.placeEnd"),
          hint: t("entry.placeEndHint"),
        };
      case "BEFORE":
        return {
          value: key,
          title: t("entry.placeBefore"),
          hint: t("entry.placeBeforeHint", { km: number(place.toKm) }),
        };
      case "GAP":
        return {
          value: key,
          title: t("entry.placeGap", {
            km: number(place.gap.toKm - place.gap.fromKm),
          }),
          hint: t("entry.kmRange", {
            from: number(place.gap.fromKm),
            to: number(place.gap.toKm),
          }),
        };
      case "INSIDE":
        break;
    }
    const { host } = place;
    return {
      value: key,
      title: t("entry.placeInside", { date: day(host) }),
      hint: [
        host.route || t("drive.privateRoute"),
        `${number(host.odometerEnd - host.odometerStart)} km`,
      ].join(" · "),
    };
  };

  const notes: string[] = [];
  const km = entry?.ok ? entry.odometerEnd - entry.odometerStart : 0;
  const doubt =
    km > LONGEST_DRIVE_KM ? t("entry.long", { km: number(km) }) : undefined;
  if (entry?.ok) {
    if (!doubt) {
      notes.push(
        t("entry.yours", {
          km: number(km),
          from: number(entry.odometerStart),
          to: number(entry.odometerEnd),
        }),
      );
    }
    if (entry.other) {
      const { drive, odometerStart, odometerEnd } = entry.other;
      notes.push(
        t("entry.otherDrive", {
          date: day(drive),
          before: number(drive.odometerEnd - drive.odometerStart),
          after: number(odometerEnd - odometerStart),
        }),
      );
    }
    if (
      shape === "end" &&
      lastReading !== undefined &&
      entry.odometerStart > lastReading
    ) {
      notes.push(
        t("entry.newGap", { km: number(entry.odometerStart - lastReading) }),
      );
    }
  }
  const start =
    shape === "end" && !state.startShown && lastReading !== undefined
      ? readBy
        ? t("entry.startsAfter", {
            km: number(lastReading),
            date: day(readBy),
          })
        : t("entry.startsAt", { km: number(lastReading) })
      : undefined;
  return (
    <Div className="flex min-w-0 flex-col gap-4">
      {openedGap ? (
        <ResultBanner
          variant="info"
          title={t("entry.placeGap", {
            km: number(openedGap.toKm - openedGap.fromKm),
          })}
          message={[
            t("entry.kmRange", {
              from: number(openedGap.fromKm),
              to: number(openedGap.toKm),
            }),
            openedGap.before && openedGap.after
              ? t("entry.between", {
                  first: day(openedGap.before),
                  second: day(openedGap.after),
                })
              : openedGap.after
                ? t("entry.until", { date: day(openedGap.after) })
                : "",
          ]
            .filter(Boolean)
            .join(" · ")}
        />
      ) : null}
      <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2">
        <DateFieldWidget
          fieldName="tripDate"
          utcCalendarDay
          field={{ ...c.tripDate, placeholder: "trip.chooseDate" }}
        />
        {state.places.length > 0 ? (
          <Div className="flex min-w-0 flex-col gap-2 @lg:col-span-2">
            <PlaceChoice
              label={t(onlyInside ? "entry.where" : "entry.whereTo")}
              value={state.place?.key}
              cards={state.places.map(card)}
              onChange={state.choosePlace}
            />
            {noGap && state.place?.place?.kind === "INSIDE" ? (
              <Div className="text-sm text-muted-foreground">
                {t("entry.whyInside")}
              </Div>
            ) : null}
          </Div>
        ) : null}
        {shape === "km" ? (
          <IntFieldWidget
            fieldName="km"
            field={withValue(c.km, undefined, null)}
          />
        ) : null}
        {shape === "both" || (shape === "end" && state.startShown) ? (
          <IntFieldWidget
            fieldName="odometerStart"
            field={withValue(c.odometerStart, undefined, null)}
          />
        ) : null}
        {shape === "km" ? null : (
          <IntFieldWidget
            fieldName="odometerEnd"
            field={withValue(c.odometerEnd, undefined, null)}
          />
        )}
      </Div>
      {start || doubt || notes.length > 0 ? (
        <Div
          aria-live="polite"
          className="flex min-w-0 flex-col gap-1 text-sm text-muted-foreground"
        >
          {start ? <Div>{start}</Div> : null}
          {doubt ? <Div className="text-warning">{doubt}</Div> : null}
          {notes.map((note) => (
            <Div key={note}>{note}</Div>
          ))}
        </Div>
      ) : null}
      {start || state.sayEarlier ? (
        <Div className="flex min-w-0 flex-row flex-wrap gap-2">
          {start ? (
            <SmallButton
              text={t("entry.otherStart")}
              onClick={state.showStart}
            />
          ) : null}
          {state.sayEarlier ? (
            <SmallButton text={t("entry.earlier")} onClick={state.sayEarlier} />
          ) : null}
        </Div>
      ) : null}
      {gapsBeside.before || gapsBeside.after ? (
        <Div className="flex min-w-0 flex-row flex-wrap gap-2">
          {gapsBeside.before ? (
            <SmallButton
              text={t("entry.takeBefore", {
                km: number(gapsBeside.before.toKm - gapsBeside.before.fromKm),
              })}
              onClick={() =>
                form.setValue("odometerStart", gapsBeside.before?.fromKm, {
                  shouldDirty: true,
                })
              }
            />
          ) : null}
          {gapsBeside.after ? (
            <SmallButton
              text={t("entry.takeAfter", {
                km: number(gapsBeside.after.toKm - gapsBeside.after.fromKm),
              })}
              onClick={() =>
                form.setValue("odometerEnd", gapsBeside.after?.toKm, {
                  shouldDirty: true,
                })
              }
            />
          ) : null}
        </Div>
      ) : null}
    </Div>
  );
}
