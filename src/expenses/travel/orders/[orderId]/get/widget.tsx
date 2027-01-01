"use client";

import {
  countryName,
  toIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";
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

import { currentAccountingDay } from "@/chart-of-accounts/shared/calendar-date";
import { ExpenseReportStatus } from "@/expenses/enum";

import { TravelOrderStatus, TravelTransport, TripPurpose } from "../../../enum";
import { wallClock } from "../../../shared/format";
import { TripPaybackView } from "../../shared/trip-payback";
import type definition from "./definition";
import type { TravelOrderGetResponse } from "./definition";

/** There and back on one day; otherwise the way there first, then the way home. */
function driveRoute(trip: TravelOrderGetResponse): string {
  const { companyCity, destination } = trip;
  if (!companyCity) {
    return destination;
  }
  if (trip.departAt.slice(0, 10) === trip.returnAt.slice(0, 10)) {
    return [companyCity, destination, companyCity].join(" - ");
  }
  return trip.loggedDistanceKm === null
    ? [companyCity, destination].join(" - ")
    : [destination, companyCity].join(" - ");
}

/** A receipt is from the trip: its last day, or today while it still runs. */
function receiptDay(returnAt: string): Date {
  const today = currentAccountingDay();
  const lastDay = new Date(returnAt.slice(0, 10));
  return lastDay < today ? lastDay : today;
}

const STAGES = [
  TravelOrderStatus.REQUESTED,
  TravelOrderStatus.APPROVED,
  TravelOrderStatus.SETTLED,
] as const;
const REJECTED_STAGES = [
  TravelOrderStatus.REQUESTED,
  TravelOrderStatus.REJECTED,
] as const;

const WITHDRAWN_STAGES = [
  TravelOrderStatus.REQUESTED,
  TravelOrderStatus.WITHDRAWN,
] as const;

/** How far the money is, by the status of the expense report. */
const REPORT_STEPS: Record<
  NonNullable<TravelOrderGetResponse["reportStatus"]>,
  "draft" | "submitted" | "approved" | "paid" | undefined
> = {
  [ExpenseReportStatus.DRAFT]: "draft",
  [ExpenseReportStatus.REFUSED]: "draft",
  [ExpenseReportStatus.SUBMITTED]: "submitted",
  [ExpenseReportStatus.APPROVED]: "approved",
  [ExpenseReportStatus.POSTED]: "approved",
  [ExpenseReportStatus.PAID]: "paid",
  [ExpenseReportStatus.CANCELLED]: undefined,
};

/** One business trip: what comes back, who, where, what it costs and what happens next. */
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
      push(def.default.POST, next),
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
  const change = (): void => {
    void import("../update/definition").then((def) =>
      push(def.default.POST, next),
    );
  };
  const withdraw = (): void => {
    void import("../withdraw/definition").then((def) =>
      push(def.default.POST, next),
    );
  };
  const addReceipt = (): void => {
    void import("@/expenses/report/create/definition").then((def) =>
      push(def.default.POST, {
        data: {
          companyId: trip.companyId,
          travelOrderId: trip.id,
          expenseDate: receiptDay(trip.returnAt),
        },
      }),
    );
  };
  const openLogbook = (): void => {
    void import("../../../logbook/list/definition").then(({ default: def }) =>
      push(def.GET, {
        data: {
          companyId: trip.companyId,
          vehicleId: trip.vehicleId ?? undefined,
          from: new Date(trip.departAt.slice(0, 10)),
          to: new Date(trip.returnAt.slice(0, 10)),
        },
      }),
    );
  };
  // With the way there in the book, the next drive is the way home on the last day.
  const wayHome =
    trip.loggedDistanceKm !== null &&
    trip.departAt.slice(0, 10) !== trip.returnAt.slice(0, 10);
  const openLogEntry = (): void => {
    void import("../../../logbook/add/definition").then(({ default: def }) =>
      push(def.POST, {
        data: {
          companyId: trip.companyId,
          travelOrderId: trip.id,
          vehicleId: trip.vehicleId ?? undefined,
          tripDate: new Date(
            (wayHome ? trip.returnAt : trip.departAt).slice(0, 10),
          ),
          purpose: TripPurpose.BUSINESS,
          occasion: trip.purpose,
          route: driveRoute(trip),
        },
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const reportId = trip.expenseReportId;
  const cancelled =
    trip.status === TravelOrderStatus.REJECTED ||
    trip.status === TravelOrderStatus.WITHDRAWN;
  const settled = trip.status === TravelOrderStatus.SETTLED;
  // The one step that comes next is the filled button, the rest is outlined.
  const mainStep = trip.canDecide
    ? "decide"
    : trip.canSettle
      ? "settle"
      : undefined;
  const buttons = interactive ? (
    <>
      {trip.canDecide && (
        <Button type="button" size="sm" onClick={decide}>
          {t("decide.titleShort")}
        </Button>
      )}
      {trip.canSettle && (
        <Button
          type="button"
          size="sm"
          variant={mainStep === "settle" ? "default" : "outline"}
          onClick={settle}
        >
          {t("settle.titleShort")}
        </Button>
      )}
      {trip.vehicleId && !cancelled && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={openLogEntry}
        >
          {t(wayHome ? "get.driveHome" : "trip.titleShort")}
        </Button>
      )}
      {trip.canChange && (
        <Button type="button" size="sm" variant="outline" onClick={change}>
          {t("update.titleShort")}
        </Button>
      )}
      {trip.canWithdraw && (
        <Button type="button" size="sm" variant="outline" onClick={withdraw}>
          {t("withdraw.titleShort")}
        </Button>
      )}
    </>
  ) : null;
  const stages =
    trip.status === TravelOrderStatus.REJECTED
      ? REJECTED_STAGES
      : trip.status === TravelOrderStatus.WITHDRAWN
        ? WITHDRAWN_STAGES
        : STAGES;
  const statusbar = (
    <RecordStatusbar
      locale={locale}
      options={stages.map((value) => ({ value, label: t(value) }))}
      value={trip.status}
    />
  );

  const decided =
    trip.decidedByName && trip.decidedAt
      ? t(
          trip.status === TravelOrderStatus.REJECTED
            ? "get.rejectedBy"
            : "get.approvedBy",
          {
            name: trip.decidedByName,
            date: formatDocDate(trip.decidedAt, locale),
          },
        )
      : undefined;
  const loggedKm = new Intl.NumberFormat(toIntlLocale(locale)).format(
    trip.loggedDistanceKm ?? 0,
  );
  const logged = trip.loggedDistanceKm === null ? undefined : `${loggedKm} km`;
  const link = (text: string, open: () => void): JSX.Element | string =>
    interactive ? (
      <Button
        type="button"
        variant="link"
        className="h-auto justify-start p-0 text-left whitespace-normal"
        onClick={open}
      >
        {text}
      </Button>
    ) : (
      text
    );
  const { meals } = trip;
  const title = `${trip.destination}, ${countryName(trip.destinationCountry, locale)}`;
  const reportStep = trip.reportStatus && REPORT_STEPS[trip.reportStatus];
  const reportButton =
    interactive && reportId ? (
      <Button
        type="button"
        size="sm"
        variant={reportStep === "draft" ? "default" : "outline"}
        onClick={() => openReport(reportId)}
      >
        {t("settle.openReport")}
      </Button>
    ) : null;

  const sheet = (
    <RecordSheet>
      <RecordSheetTitle
        title={title}
        subtitle={`${trip.employeeName} · ${trip.orderNumber}`}
      />
      {logged && !cancelled ? (
        <ResultBanner
          variant="success"
          title={t("get.driveRecorded", { km: loggedKm })}
          message={trip.vehicleName ?? undefined}
        >
          {interactive ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={openLogbook}
            >
              {t("logbook.show")}
            </Button>
          ) : null}
        </ResultBanner>
      ) : null}
      <TripPaybackView
        payback={trip.payback}
        currency={trip.currency}
        person={trip.isOwn ? { you: true } : { name: trip.employeeName }}
        cancelled={cancelled}
        companyCar={companyCar}
        onOpenReceipts={
          interactive && reportId ? (): void => openReport(reportId) : undefined
        }
      >
        {interactive && trip.canAddReceipt ? (
          <Div className="flex flex-col items-start gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={addReceipt}
            >
              {t("get.addReceipt")}
            </Button>
            {trip.payback.receipts.length === 0 && (
              <Div className="text-xs text-muted-foreground">
                {t("payback.receiptHint")}
              </Div>
            )}
          </Div>
        ) : null}
      </TripPaybackView>
      {settled && reportStep ? (
        <ResultBanner
          variant={reportStep === "paid" ? "success" : "info"}
          title={t(
            reportStep === "draft" ? "next.draftTitle" : `next.${reportStep}`,
          )}
          message={reportStep === "draft" ? t("next.draftHelp") : undefined}
        >
          {reportButton}
        </ResultBanner>
      ) : trip.status === TravelOrderStatus.REQUESTED ? (
        <ResultBanner
          variant={trip.approverNames.length > 0 ? "info" : "warning"}
          title={
            trip.approverNames.length > 0
              ? t("get.waitsFor", {
                  names: new Intl.ListFormat(toIntlLocale(locale), {
                    type: "disjunction",
                  }).format(trip.approverNames),
                })
              : t("get.noApprover")
          }
          message={t("get.howPaidLater")}
        />
      ) : decided ? (
        <ResultBanner
          variant={
            trip.status === TravelOrderStatus.REJECTED ? "warning" : "info"
          }
          title={decided}
          message={trip.canSettle ? t("get.howPaid") : undefined}
        />
      ) : null}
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
              id: "employeeName",
              label: t("fields.employeeId"),
              value: link(trip.employeeName, openEmployee),
            },
          ]}
        />
        <RecordFieldGroup
          title={t("get.onTheWay")}
          fields={[
            {
              id: "transport",
              label: t("fields.transport"),
              value:
                !companyCar && trip.distanceKm > 0
                  ? `${t(trip.transport)}, ${trip.distanceKm} km`
                  : t(trip.transport),
            },
            ...(companyCar || trip.vehicleId
              ? [
                  {
                    id: "vehicleName",
                    label: t("fields.vehicleName"),
                    value: trip.vehicleId
                      ? link(trip.vehicleName ?? "-", openLogbook)
                      : "-",
                  },
                  {
                    id: "loggedDistanceKm",
                    label: t("get.loggedDistance"),
                    value: logged
                      ? link(logged, openLogbook)
                      : t("get.noLoggedDistance"),
                  },
                ]
              : []),
            ...(meals.breakfasts + meals.lunches + meals.dinners > 0
              ? [
                  {
                    id: "meals",
                    label: t("get.meals"),
                    value: t("get.mealCounts", meals),
                  },
                ]
              : []),
          ]}
        />
      </RecordFieldGroups>
      <Div className="text-xs text-muted-foreground">
        {t("payback.basis", { basis: trip.legalBasis })}
      </Div>
    </RecordSheet>
  );

  if (recordPage) {
    return (
      <RecordFormView
        locale={locale}
        title={title}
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
