"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  RecordChatter,
  type RecordChatterEvent,
} from "next-vibe/unified-ui/templates/record/chatter";
import {
  RecordFieldGroup,
  RecordFieldGroups,
  RecordFormView,
  RecordSheet,
  RecordSheetTitle,
} from "next-vibe/unified-ui/templates/record/form-view";
import { useRecordPage } from "next-vibe/unified-ui/templates/record/page-context";
import type { JSX } from "react";

import {
  TripChangeKind,
  type TripField,
  TripPurpose,
  TripPurposeDB,
} from "../../../enum";
import { money } from "../../../shared/format";
import { LogbookFindings } from "../../shared/findings";
import type definition from "./definition";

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

/** One drive: what is in the book, what does not fit, and every change. */
export function VehicleTripGetWidget(): JSX.Element | null {
  const drive = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push, canGoBack, pop } = useWidgetNavigation();
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const interactive = isInteractive && !responseOnly;
  const recordPage = useRecordPage();
  if (!drive?.id) {
    return null;
  }

  const number = new Intl.NumberFormat(toIntlLocale(locale));
  const next = {
    urlPathParams: { tripId: drive.id },
    popNavigationOnSuccess: 1,
  };
  const change = (): void => {
    void import("../update/definition").then(({ default: def }) =>
      push(def.POST, next),
    );
  };
  const cancel = (): void => {
    void import("../cancel/definition").then(({ default: def }) =>
      push(def.POST, next),
    );
  };
  const openOrder = (orderId: string): void => {
    void import("../../../orders/[orderId]/get/definition").then(
      ({ default: def }) => push(def.GET, { urlPathParams: { orderId } }),
    );
  };
  const openBook = (): void => {
    void import("../../list/definition").then(({ default: def }) =>
      push(def.GET, {
        data: {
          companyId: drive.companyId,
          vehicleAssetId: drive.vehicleAssetId,
        },
      }),
    );
  };

  /** A stored value as the page shows it. */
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
  const by = (name: string | null): string => name ?? t("drive.unknownPerson");
  const events: RecordChatterEvent[] = [
    {
      id: "entered",
      date: new Date(drive.enteredAt),
      label: t("drive.enteredEvent", { name: by(drive.enteredByName) }),
    },
    ...drive.history.map(
      ({ id, kind, at, byName, reason, changes }): RecordChatterEvent => ({
        id,
        date: new Date(at),
        label: t(
          kind === TripChangeKind.CANCELLED
            ? "drive.cancelledEvent"
            : "drive.correctedEvent",
          { name: by(byName) },
        ),
        tone: kind === TripChangeKind.CANCELLED ? "danger" : "warning",
        content: (
          <Div className="flex min-w-0 flex-col gap-0.5 text-xs text-muted-foreground">
            <Div>{t("drive.because", { reason })}</Div>
            {changes.map(({ field, from, to }) => (
              <Div key={field}>
                {`${t(FIELD_LABELS[field])}: ${shown(field, from)} → ${shown(field, to)}`}
              </Div>
            ))}
          </Div>
        ),
      }),
    ),
  ];

  const buttons =
    interactive && drive.canChange ? (
      <>
        <Button type="button" size="sm" onClick={change}>
          {t("driveUpdate.titleShort")}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={cancel}>
          {t("driveCancel.titleShort")}
        </Button>
      </>
    ) : null;
  const order = drive.travelOrder;
  const link = (text: string, onClick: () => void): JSX.Element | string =>
    interactive ? (
      <Button
        type="button"
        variant="link"
        className="h-auto justify-start p-0 text-left whitespace-normal"
        onClick={onClick}
      >
        {text}
      </Button>
    ) : (
      text
    );
  const km = drive.odometerEnd - drive.odometerStart;
  const sheet = (
    <RecordSheet>
      <RecordSheetTitle
        title={drive.route}
        subtitle={[
          formatDocDate(drive.tripDate, locale),
          `${number.format(km)} km`,
          t(drive.purpose),
        ].join(" · ")}
      />
      {drive.cancelled ? (
        <ResultBanner
          variant="warning"
          title={t("drive.cancelledTitle")}
          message={t("drive.cancelledHelp")}
        />
      ) : (
        <LogbookFindings
          findings={drive.findings}
          car={{
            companyId: drive.companyId,
            vehicleAssetId: drive.vehicleAssetId,
          }}
          openedTripId={drive.id}
        />
      )}
      <RecordFieldGroups>
        <RecordFieldGroup
          title={t("drive.titleShort")}
          fields={[
            {
              id: "occasion",
              label: t("fields.occasion"),
              value: drive.occasion ?? t("drive.nothing"),
            },
            {
              id: "driver",
              label: t("fields.driverEmployeeId"),
              value: drive.driverName ?? t("logbook.noDriver"),
            },
            ...(drive.purpose === TripPurpose.BUSINESS
              ? [
                  {
                    id: "travelOrder",
                    label: t("fields.travelOrderId"),
                    value: order
                      ? link(
                          `${order.destination} (${order.orderNumber})`,
                          () => openOrder(order.id),
                        )
                      : t("trip.noOrder"),
                  },
                ]
              : []),
          ]}
        />
        <RecordFieldGroup
          title={t("fields.vehicleAssetId")}
          fields={[
            {
              id: "vehicleName",
              label: t("fields.vehicleName"),
              value: link(drive.vehicleName, openBook),
            },
            {
              id: "odometer",
              label: t("fields.odometer"),
              value: `${number.format(drive.odometerStart)} → ${number.format(drive.odometerEnd)}`,
            },
            ...(drive.fuelLitres > 0 || drive.fuelCost > 0
              ? [
                  {
                    id: "fuel",
                    label: t("trip.fuel"),
                    value: `${number.format(drive.fuelLitres)} l · ${money(
                      Math.round(drive.fuelCost * 100),
                      drive.currency,
                      toIntlLocale(locale),
                    )}`,
                  },
                ]
              : []),
          ]}
        />
      </RecordFieldGroups>
    </RecordSheet>
  );
  const history = (
    <RecordChatter locale={locale} title={t("drive.history")} events={events} />
  );

  if (recordPage) {
    return (
      <RecordFormView
        locale={locale}
        title={drive.route}
        buttons={buttons}
        chatter={history}
      >
        {sheet}
      </RecordFormView>
    );
  }
  return (
    <WidgetShell layout="page" className="mx-auto w-full max-w-5xl gap-3">
      {interactive && canGoBack && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="self-start"
          onClick={() => pop()}
        >
          {t("get.back")}
        </Button>
      )}
      {buttons && <Div className="flex flex-wrap gap-1.5">{buttons}</Div>}
      {sheet}
      {history}
    </WidgetShell>
  );
}
