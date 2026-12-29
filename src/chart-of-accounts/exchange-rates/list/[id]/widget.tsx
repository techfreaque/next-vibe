"use client";

import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { formatExchangeRate } from "../shared/schema";
import type definition from "./definition";

export function ExchangeRateRecordWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  if (!data) {
    return (
      <AdminRecordDetail
        title={t("list.title")}
        state={
          response?.success === false
            ? { kind: "error", title: response.message }
            : { kind: "loading", label: t("list.title") }
        }
      />
    );
  }
  return (
    <AdminRecordDetail
      title={`${data.baseCurrency} / ${data.quoteCurrency}`}
      subtitle={formatDocDate(data.rateDate, locale)}
      status={{
        status: data.source,
        variant: data.source === "MANUAL" ? "info" : "muted",
        label: t(
          data.source === "MANUAL" ? "list.sourceManual" : "list.sourceEcb",
        ),
      }}
      facts={[
        {
          key: "base",
          label: t("fields.baseCurrency"),
          value: data.baseCurrency,
        },
        {
          key: "quote",
          label: t("fields.quoteCurrency"),
          value: data.quoteCurrency,
        },
        {
          key: "rate",
          label: t("fields.rate"),
          value: formatExchangeRate(data.rate, locale),
        },
      ]}
    />
  );
}
