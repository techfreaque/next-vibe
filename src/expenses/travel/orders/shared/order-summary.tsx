"use client";

import {
  countryName,
  toIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import type { JSX } from "react";

import { scopedTranslation } from "../../i18n";
import { money, wallClock } from "../../shared/format";
import travelOrderGet, {
  type TravelOrderGetResponse,
} from "../[orderId]/get/definition";
import type { TravelOrderView } from "./order-fields";

/** The trip a form is about, so the form can name it and start from it. */
export function useTravelOrder(orderId: string | undefined): {
  order: TravelOrderGetResponse | undefined;
  /** Why the trip cannot be shown. */
  problem: string | undefined;
} {
  const interactive = useWidgetIsInteractive();
  const { data: order, error } = useApiQuery({
    endpoint: travelOrderGet.GET,
    urlPathParams: { orderId: orderId ?? "" },
    options: { enabled: interactive && Boolean(orderId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });
  return { order, problem: error?.message };
}

/** Who travels, where, when and what it costs. */
export function TravelOrderSummary({
  order,
}: {
  order: TravelOrderView;
}): JSX.Element {
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <DetailGrid columns={2}>
      <DetailField label={t("fields.employeeId")} value={order.employeeName} />
      <DetailField
        label={t("fields.destination")}
        value={`${order.destination}, ${countryName(order.destinationCountry, locale)}`}
      />
      <DetailField label={t("fields.purpose")} value={order.purpose} />
      <DetailField
        label={t("fields.transport")}
        value={
          order.distanceKm > 0
            ? `${t(order.transport)}, ${order.distanceKm} km`
            : t(order.transport)
        }
      />
      <DetailField
        label={t("fields.departAt")}
        value={wallClock(order.departAt, locale)}
      />
      <DetailField
        label={t("fields.returnAt")}
        value={wallClock(order.returnAt, locale)}
      />
      <DetailField
        label={t("fields.perDiem")}
        value={money(order.perDiemCents, order.currency, intlLocale)}
      />
      <DetailField
        label={t("fields.mileage")}
        value={money(order.mileageCents, order.currency, intlLocale)}
      />
      {order.advanceCents > 0 ? (
        <DetailField
          label={t("fields.advance")}
          value={money(order.advanceCents, order.currency, intlLocale)}
        />
      ) : null}
    </DetailGrid>
  );
}
