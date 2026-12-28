"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  getLanguageFromLocale,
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

import {
  useToolCompanyId,
  useWorkspaceCompany,
} from "@/companies/_shared/workspace-company-context";

import { scopedTranslation } from "./i18n";
import type { TravelOrdersListResponse } from "./orders/list/definition";
import ordersList from "./orders/list/definition";
import { money, wallClock } from "./widget-parts";

type TravelOrder = TravelOrdersListResponse["orders"][number];

/** The trip a form is about, so the form can name it and start from it. */
export function useTravelOrder(orderId: string | undefined): {
  order: TravelOrder | undefined;
} {
  const workspaceId = useWorkspaceCompany()?.active?.id;
  const companyId = useToolCompanyId() ?? workspaceId;
  const interactive = useWidgetIsInteractive();
  const orders = useApiQuery({
    endpoint: ordersList.GET,
    requestData: { companyId: companyId ?? "" },
    options: { enabled: interactive && Boolean(companyId && orderId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data?.orders;
  return { order: orders?.find(({ id }) => id === orderId) };
}

/** "DE" as "Germany" in the reader's language. */
export function countryName(code: string, locale: CountryLanguage): string {
  return (
    new Intl.DisplayNames([getLanguageFromLocale(locale)], {
      type: "region",
      fallback: "code",
    }).of(code) ?? code
  );
}

/** Who travels, where, when and what it costs. */
export function TravelOrderSummary({
  order,
}: {
  order: TravelOrder;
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
