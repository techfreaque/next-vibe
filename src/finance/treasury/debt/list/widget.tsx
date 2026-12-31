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

export function DebtListControls({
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
        label: t("list.createAction"),
        onClick: () => {
          void import("../create/definition").then(({ default: endpoint }) =>
            push(endpoint.POST, {
              data: { companyId: form.getValues("companyId") },
            }),
          );
        },
      }}
    >
      {children}
    </CollectionButtons>
  );
}

/** The contracts in a chat; the app shows the shared list. */
export function DebtListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  const rows = data?.facilities ?? [];
  return (
    <>
      {data?.view && <SenseDashboardWidget inline />}
      <CollectionResult
        title={t("list.title")}
        description={t("list.description")}
        empty={t("list.empty")}
        emptyHint={t("list.description")}
        rows={rows.map((row) => ({
          id: row.id,
          title: row.name,
          facts: [
            row.facilityNumber,
            row.lenderName,
            t("list.progress", {
              posted: String(row.postedCount),
              total: String(row.postedCount + row.scheduledCount),
            }),
            row.nextDueDate
              ? `${t("list.nextDue")}: ${formatDocDate(row.nextDueDate, locale)}`
              : t(`facilityStatus.${row.status}`),
          ],
          meta: formatMoney(row.remainingPrincipal, row.currency, locale),
        }))}
      />
    </>
  );
}
