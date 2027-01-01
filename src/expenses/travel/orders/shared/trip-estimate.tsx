"use client";

import { Div } from "next-vibe/ui/components/div";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import type { JSX } from "react";

import companyDefinition from "@/companies/[companyId]/get/definition";

import { TravelTransport } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { getTravelProfile } from "../../shared/country-rules";
import type update from "../[orderId]/update/definition";
import {
  calculateOrder,
  paybackOf,
  type TripReceipt,
  wholeDistance,
} from "./price";
import { TripPaybackView } from "./trip-payback";

/** The country whose rules pay the trip: the one of the company. */
export function useHomeCountry(
  companyId: string | undefined,
): string | undefined {
  const interactive = useWidgetIsInteractive();
  return (
    useApiQuery({
      endpoint: companyDefinition.GET,
      urlPathParams: { companyId: companyId ?? "" },
      options: { enabled: interactive && Boolean(companyId) },
      logger: useWidgetLogger(),
      user: useWidgetUser(),
    }).data?.country ?? undefined
  );
}

/** A number box can be empty or half typed. */
function typedNumber(value: number | null | undefined): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : undefined;
}

/**
 * What the trip pays back with the values in the form right now. What the
 * form does not ask comes from the saved trip.
 */
export function TripEstimate({
  companyId,
  saved,
  person,
}: {
  companyId: string | undefined;
  saved?: {
    destinationCountry: string;
    departAt: string;
    transport: (typeof TravelTransport)[keyof typeof TravelTransport];
    foreignDailyRateCents: number | null;
    advanceCents: number;
    receipts: TripReceipt[];
    receiptFiles: number;
  };
  person?: { you: true } | { name: string };
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const form = useWidgetForm<typeof update.POST>();
  const values = form.watch();
  const homeCountry = useHomeCountry(companyId);
  const departAt =
    values.departAt ?? (saved ? new Date(saved.departAt) : undefined);
  const { returnAt } = values;
  // Nothing chosen yet counts like a trip at home without an own car.
  const transport =
    values.transport ?? saved?.transport ?? TravelTransport.OTHER;
  const country =
    values.destinationCountry ?? saved?.destinationCountry ?? homeCountry;
  if (!homeCountry) {
    return null;
  }
  const profile = getTravelProfile(homeCountry);
  if (!profile) {
    return (
      <Div className="text-sm text-muted-foreground">
        {t("errors.notConfigured", { country: homeCountry })}
      </Div>
    );
  }
  if (!departAt || !returnAt || !country) {
    return (
      <Div className="rounded-lg border px-4 py-3 text-sm text-muted-foreground">
        {t("payback.waiting")}
      </Div>
    );
  }
  const rate = typedNumber(values.foreignDailyRate);
  const advance = typedNumber(values.advance);
  const byOwnCar = transport === TravelTransport.PRIVATE_CAR;
  const distanceKm = byOwnCar
    ? wholeDistance(typedNumber(values.distanceKm), values.distanceWay)
    : 0;
  const calculation = calculateOrder(
    { country: homeCountry, profile },
    {
      destinationCountry: country,
      departAt: new Date(departAt),
      returnAt: new Date(returnAt),
      transport,
      distanceKm,
      breakfasts: typedNumber(values.breakfasts) ?? 0,
      lunches: typedNumber(values.lunches) ?? 0,
      dinners: typedNumber(values.dinners) ?? 0,
      foreignDailyRateCents:
        rate === undefined
          ? (saved?.foreignDailyRateCents ?? null)
          : Math.round(rate * 100),
    },
  );
  if (!calculation.ok) {
    return (
      <Div className="rounded-lg border px-4 py-3 text-sm text-muted-foreground">
        {t(calculation.key, calculation.params)}
      </Div>
    );
  }
  return (
    <TripPaybackView
      payback={paybackOf({
        days: calculation.perDiem.days,
        perDiemCents: calculation.perDiem.totalCents,
        distanceKm,
        mileageCents: calculation.mileageCents,
        receipts: saved?.receipts ?? [],
        receiptFiles: saved?.receiptFiles ?? 0,
        advanceCents:
          advance === undefined
            ? (saved?.advanceCents ?? 0)
            : Math.round(advance * 100),
      })}
      currency={profile.currency}
      person={person}
      companyCar={transport === TravelTransport.COMPANY_VEHICLE}
    >
      {byOwnCar && distanceKm === 0 ? (
        <Div className="text-sm">{t("payback.distanceMissing")}</Div>
      ) : null}
      {saved?.receipts.length ? null : (
        <Div className="text-xs text-muted-foreground">
          {t("payback.receiptsLater")}
        </Div>
      )}
    </TripPaybackView>
  );
}
