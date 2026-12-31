"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import type definition from "./definition";

export function LifecycleControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  return (
    <CollectionButtons
      allowed={data?.canWrite}
      summary={data?.view && <SenseDashboardWidget inline />}
      main={{
        label: t("list.postAction"),
        onClick: () => {
          void import("../post/definition").then(({ default: endpoint }) =>
            push(endpoint.POST, {
              data: { companyId: form.getValues("companyId") },
            }),
          );
        },
      }}
      more={[
        {
          label: t("list.taxPlanAction"),
          everybody: true,
          onClick: () => {
            void import("../../tax-plan/list/definition").then(
              ({ default: endpoint }) =>
                push(endpoint.GET, {
                  data: { companyId: form.getValues("companyId") },
                }),
            );
          },
        },
      ]}
    >
      {children}
    </CollectionButtons>
  );
}

/** The asset bookings in a chat; the app shows the shared list. */
export function AssetLifecycleListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const rows = useWidgetValue<typeof definition.GET>()?.events ?? [];
  return (
    <CollectionResult
      title={t("list.title")}
      description={t("list.description")}
      empty={t("list.emptyTitle")}
      emptyHint={t("list.emptyDescription")}
      rows={rows.map((row) => ({
        id: row.id,
        title: row.assetName,
        facts: [
          formatDocDate(row.eventDate, locale),
          t(`eventType.${row.eventType}`),
          row.journalEntryNumber,
        ],
        meta: formatMoney(row.amount, row.currency, locale),
      }))}
    />
  );
}
