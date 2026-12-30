"use client";

import {
  countryName,
  toIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  RecordFieldGroup,
  RecordFieldGroups,
  RecordFormView,
  RecordSheet,
  RecordSheetTitle,
} from "next-vibe/unified-ui/templates/record/form-view";
import { useRecordPage } from "next-vibe/unified-ui/templates/record/page-context";
import { RecordStatusbar } from "next-vibe/unified-ui/templates/record/statusbar";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import type { JSX } from "react";

import { TravelOrderStatus, TravelTransport, TripPurpose } from "../../../enum";
import { money, wallClock } from "../../../shared/format";
import type definition from "./definition";

const STAGES = [
  TravelOrderStatus.REQUESTED,
  TravelOrderStatus.APPROVED,
  TravelOrderStatus.SETTLED,
] as const;
const REJECTED_STAGES = [
  TravelOrderStatus.REQUESTED,
  TravelOrderStatus.REJECTED,
] as const;

/** One business trip: who, where, what it costs and what happens next. */
export function TravelOrderGetWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const trip = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push, canGoBack, pop } = useWidgetNavigation();
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const interactive = isInteractive && !responseOnly;
  const recordPage = useRecordPage();

  if (!trip?.id) {
    return (
      <Div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-8 pb-6">
        <EntityPickerFieldWidget
          fieldName="orderId"
          field={field.children.orderId}
        />
      </Div>
    );
  }

  const amount = (cents: number): string =>
    money(cents, trip.currency, toIntlLocale(locale));
  const next = {
    urlPathParams: { orderId: trip.id },
    popNavigationOnSuccess: 1,
  };
  const decide = (): void => {
    void import("../decide/definition").then((def) =>
      push(def.default.POST, next),
    );
  };
  const settle = (): void => {
    void import("../settle/definition").then((def) =>
      push(def.default.POST, { urlPathParams: next.urlPathParams }),
    );
  };
  const openReport = (reportId: string): void => {
    void import("@/expenses/report/[reportId]/get/definition").then((def) =>
      push(def.default.GET, { urlPathParams: { reportId } }),
    );
  };
  const openEmployee = (): void => {
    void import("@/hr/employee/[employeeId]/get/definition").then((def) =>
      push(def.default.GET, { urlPathParams: { employeeId: trip.employeeId } }),
    );
  };

  const companyCar = trip.transport === TravelTransport.COMPANY_VEHICLE;
  const openLogEntry = (): void => {
    void import("../../../logbook/add/definition").then(({ default: def }) =>
      push(def.POST, {
        data: {
          companyId: trip.companyId,
          travelOrderId: trip.id,
          vehicleAssetId: trip.vehicleAssetId ?? undefined,
          tripDate: new Date(trip.departAt.slice(0, 10)),
          purpose: TripPurpose.BUSINESS,
          route: trip.destination,
        },
      }),
    );
  };
  const reportId = trip.expenseReportId;
  const buttons = interactive ? (
    <>
      {companyCar &&
        trip.vehicleAssetId &&
        trip.status !== TravelOrderStatus.REJECTED && (
          <Button type="button" size="sm" onClick={openLogEntry}>
            {t("trip.titleShort")}
          </Button>
        )}
      {trip.canDecide && (
        <Button type="button" size="sm" onClick={decide}>
          {t("decide.titleShort")}
        </Button>
      )}
      {trip.canSettle && (
        <Button type="button" size="sm" onClick={settle}>
          {t("settle.titleShort")}
        </Button>
      )}
      {reportId && (
        <Button type="button" size="sm" onClick={() => openReport(reportId)}>
          {t("settle.openReport")}
        </Button>
      )}
    </>
  ) : null;
  const stages =
    trip.status === TravelOrderStatus.REJECTED ? REJECTED_STAGES : STAGES;
  const statusbar = (
    <RecordStatusbar
      locale={locale}
      options={stages.map((value) => ({ value, label: t(value) }))}
      value={trip.status}
    />
  );

  const sheet = (
    <RecordSheet>
      <RecordSheetTitle
        title={`${trip.destination}, ${countryName(trip.destinationCountry, locale)}`}
        subtitle={`${trip.orderNumber} · ${trip.employeeName}`}
      />
      {trip.decisionNote ? (
        <ResultBanner
          variant={
            trip.status === TravelOrderStatus.REJECTED ? "warning" : "info"
          }
          title={t("fields.note")}
          message={trip.decisionNote}
        />
      ) : null}
      <RecordFieldGroups>
        <RecordFieldGroup
          title={t("get.trip")}
          fields={[
            ...(companyCar
              ? [
                  {
                    id: "loggedDistanceKm",
                    label: t("get.loggedDistance"),
                    value:
                      typeof trip.loggedDistanceKm !== "number"
                        ? t("get.noLoggedDistance")
                        : `${new Intl.NumberFormat(toIntlLocale(locale)).format(trip.loggedDistanceKm)} km`,
                  },
                ]
              : []),
            {
              id: "purpose",
              label: t("fields.purpose"),
              value: trip.purpose,
            },
            {
              id: "departAt",
              label: t("fields.departAt"),
              value: wallClock(trip.departAt, locale),
            },
            {
              id: "returnAt",
              label: t("fields.returnAt"),
              value: wallClock(trip.returnAt, locale),
            },
            {
              id: "transport",
              label: t("fields.transport"),
              value:
                !companyCar && trip.distanceKm > 0
                  ? `${t(trip.transport)}, ${trip.distanceKm} km`
                  : t(trip.transport),
            },
          ]}
        />
        <RecordFieldGroup
          title={t("get.money")}
          fields={[
            {
              id: "perDiem",
              label: t("fields.perDiem"),
              value: amount(trip.perDiemCents),
            },
            {
              id: "mileage",
              label: t("fields.mileage"),
              value: amount(trip.mileageCents),
            },
            {
              id: "total",
              label: t("fields.total"),
              value: amount(trip.perDiemCents + trip.mileageCents),
            },
            ...(trip.advanceCents > 0
              ? [
                  {
                    id: "advance",
                    label: t("fields.advance"),
                    value: amount(trip.advanceCents),
                  },
                ]
              : []),
          ]}
        />
      </RecordFieldGroups>
      {companyCar && (
        <ResultBanner variant="info" title={t("get.companyCarHelp")} />
      )}
      {interactive ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={openEmployee}
        >
          {t("get.openTraveller")}
        </Button>
      ) : null}
    </RecordSheet>
  );

  if (recordPage) {
    return (
      <RecordFormView
        locale={locale}
        title={trip.orderNumber}
        buttons={buttons}
        statusbar={statusbar}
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
      <Div className="flex flex-col gap-2 @2xl:flex-row @2xl:items-center">
        {buttons && <Div className="flex flex-wrap gap-1.5">{buttons}</Div>}
        {statusbar}
      </Div>
      {sheet}
    </WidgetShell>
  );
}
