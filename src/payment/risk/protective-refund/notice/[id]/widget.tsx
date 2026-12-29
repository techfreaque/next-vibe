"use client";

import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import endpoints from "../definition";
import type definition from "./definition";

export function RefundNoticeRecordWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  if (!data) {
    return (
      <AdminRecordDetail
        title={t("settle.caseId")}
        state={{ kind: "loading", label: t("settle.caseId") }}
      />
    );
  }
  return (
    <AdminRecordDetail
      title={t(data.reason)}
      subtitle={formatDocDate(data.since, locale)}
      technicalDetails={[
        { key: "case", label: t("settle.caseId"), value: data.caseId },
      ]}
      primaryAction={
        interactive
          ? {
              key: "settle",
              label: t("settle.title"),
              onClick: () =>
                push(endpoints.POST, { data: { caseId: data.caseId } }),
            }
          : undefined
      }
    />
  );
}
